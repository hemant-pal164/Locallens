const prisma = require('../config/prisma');
const { haversineDistance, isOpenNow } = require('../utils/geo.utils');

/**
 * Score a listing for a given user context.
 *
 * score = 0.40 × ratingScore
 *       + 0.20 × popularityScore
 *       + 0.20 × preferenceScore
 *       + 0.10 × proximityScore
 *       + 0.10 × trendingScore
 *
 * All sub-scores are 0–1.
 */
const MAX_REVIEW_COUNT = 500; // cap for normalization

/**
 * Compute a preference match score (0–1) for a listing against user prefs.
 */
const preferenceScore = (listing, preference) => {
  if (!preference) return 0.5; // neutral for unauthenticated / no prefs

  let score = 0;
  let checks = 0;

  // Cuisine match (check listing description/name keywords vs preferred cuisines)
  if (preference.preferredCuisines?.length > 0) {
    const text = `${listing.name} ${listing.description || ''}`.toLowerCase();
    const match = preference.preferredCuisines.some((c) => text.includes(c.toLowerCase()));
    score += match ? 1 : 0;
    checks++;
  }

  // Budget match
  if (preference.budgetRange) {
    const budgetMap = { low: [1, 2], medium: [2, 3], high: [3, 4] };
    const range = budgetMap[preference.budgetRange] || [1, 4];
    const match = listing.priceLevel >= range[0] && listing.priceLevel <= range[1];
    score += match ? 1 : 0;
    checks++;
  }

  // Dietary/medical match (keyword match in description)
  const allPrefs = [
    ...(preference.dietaryPreferences || []),
    ...(preference.medicalPreferences || []),
  ];
  if (allPrefs.length > 0) {
    const text = `${listing.name} ${listing.description || ''} ${listing.category?.name || ''}`.toLowerCase();
    const match = allPrefs.some((p) => text.includes(p.toLowerCase()));
    score += match ? 1 : 0;
    checks++;
  }

  return checks === 0 ? 0.5 : score / checks;
};

/**
 * Compute trending score based on interactions in last 7 days.
 */
const buildTrendingMap = (interactions) => {
  const map = {};
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  for (const ia of interactions) {
    if (ia.createdAt >= sevenDaysAgo) {
      map[ia.listingId] = (map[ia.listingId] || 0) + 1;
    }
  }
  return map;
};

/**
 * Explain why a listing was recommended.
 */
const getRecommendationLabel = (scores) => {
  const labels = [];
  if (scores.ratingScore >= 0.85) labels.push('Top Rated');
  if (scores.trendingScore >= 0.7) labels.push('Trending');
  if (scores.preferenceScore >= 0.8) labels.push('Matches Your Taste');
  if (scores.proximityScore >= 0.8) labels.push('Nearby');
  if (scores.popularityScore >= 0.7) labels.push('Popular');
  return labels.length > 0 ? labels : ['Recommended'];
};

/**
 * Main recommendation function.
 * @param {object} options
 * @param {number} options.lat
 * @param {number} options.lng
 * @param {string|null} options.userId
 * @param {number} options.limit
 * @param {number} options.radiusKm
 * @returns {Promise<Array>}
 */
const getRecommendations = async ({ lat, lng, userId = null, limit = 20, radiusKm = 10 }) => {
  // Fetch user preferences if authenticated
  let preference = null;
  if (userId) {
    preference = await prisma.userPreference.findUnique({ where: { userId } });
  }

  // Fetch all listings with category + images
  const listings = await prisma.listing.findMany({
    include: {
      category: { select: { id: true, name: true, icon: true } },
      images: { orderBy: { displayOrder: 'asc' }, take: 1 },
    },
  });

  // Fetch recent interactions for trending
  const recentInteractions = await prisma.userInteraction.findMany({
    where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
    select: { listingId: true, createdAt: true },
  });
  const trendingMap = buildTrendingMap(recentInteractions);
  const maxTrending = Math.max(...Object.values(trendingMap), 1);

  // Compute distances
  const withDistance = listings.map((l) => ({
    ...l,
    distanceKm: lat && lng
      ? haversineDistance(parseFloat(lat), parseFloat(lng), l.latitude, l.longitude)
      : null,
  }));

  // Filter by radius
  const inRadius = lat && lng
    ? withDistance.filter((l) => l.distanceKm <= radiusKm)
    : withDistance;

  const maxDistance = Math.max(...inRadius.map((l) => l.distanceKm || 0), 1);

  // Score each listing
  const scored = inRadius.map((listing) => {
    const ratingScore = listing.ratingAverage / 5;
    const popularityScore = Math.min(listing.reviewCount / MAX_REVIEW_COUNT, 1);
    const prefScore = preferenceScore(listing, preference);
    const proximityScore = listing.distanceKm !== null
      ? Math.max(0, 1 - listing.distanceKm / maxDistance)
      : 0.5;
    const trending = trendingMap[listing.id] || 0;
    const trendingScore = trending / maxTrending;

    const totalScore =
      0.4 * ratingScore +
      0.2 * popularityScore +
      0.2 * prefScore +
      0.1 * proximityScore +
      0.1 * trendingScore;

    const scores = { ratingScore, popularityScore, preferenceScore: prefScore, proximityScore, trendingScore };

    return {
      ...listing,
      isOpen: isOpenNow(listing.openingHours),
      _score: totalScore,
      _scores: scores,
      recommendationLabels: getRecommendationLabel(scores),
    };
  });

  // Sort by score descending
  scored.sort((a, b) => b._score - a._score);

  return scored.slice(0, limit);
};

module.exports = { getRecommendations };
