const prisma = require('../config/prisma');
const { haversineDistance, isOpenNow } = require('../utils/geo.utils');
const { getRecommendations } = require('../services/recommendation.service');

const LISTING_SELECT = {
  id: true, name: true, description: true, address: true, city: true, state: true,
  latitude: true, longitude: true, ratingAverage: true, reviewCount: true,
  priceLevel: true, openingHours: true,
  category: { select: { id: true, name: true, icon: true } },
  images: { orderBy: { displayOrder: 'asc' }, take: 1 },
};

// ─── Search ───────────────────────────────────────────────────────────────────
const search = async (req, res, next) => {
  try {
    const { q = '', category, categoryId, lat, lng, minRating, priceLevel, openNow, page = 1, limit = 12 } = req.query;

    // If category name is passed, resolve it to a categoryId
    let resolvedCategoryId = categoryId || null;
    if (!resolvedCategoryId && category) {
      const cat = await prisma.category.findFirst({
        where: { name: { contains: category, mode: 'insensitive' } },
        select: { id: true },
      });
      if (cat) resolvedCategoryId = cat.id;
    }

    const where = {
      ...(q && {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { city: { contains: q, mode: 'insensitive' } },
          { category: { name: { contains: q, mode: 'insensitive' } } },
        ],
      }),
      ...(resolvedCategoryId && { categoryId: resolvedCategoryId }),
      ...(minRating && { ratingAverage: { gte: parseFloat(minRating) } }),
      ...(priceLevel && { priceLevel: parseInt(priceLevel) }),
    };

    let listings = await prisma.listing.findMany({ where, select: LISTING_SELECT });

    // Attach isOpen to every listing
    listings = listings.map((l) => ({ ...l, isOpen: isOpenNow(l.openingHours) }));

    // Filter open now
    if (openNow === 'true') {
      listings = listings.filter((l) => l.isOpen === true);
    }

    // Distance enrichment + sort
    if (lat && lng) {
      listings = listings.map((l) => ({
        ...l,
        distanceKm: haversineDistance(parseFloat(lat), parseFloat(lng), l.latitude, l.longitude),
      }));
      listings.sort((a, b) => a.distanceKm - b.distanceKm);
    }

    const total = listings.length;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginated = listings.slice(skip, skip + parseInt(limit));

    res.json({
      listings: paginated,
      query: q,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Recommendations ──────────────────────────────────────────────────────────
const recommendations = async (req, res, next) => {
  try {
    const { lat, lng, radius = 10, limit = 20 } = req.query;
    const userId = req.user?.id || null;

    const results = await getRecommendations({
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      userId,
      limit: parseInt(limit),
      radiusKm: parseFloat(radius),
    });

    res.json({ listings: results });
  } catch (err) {
    next(err);
  }
};

module.exports = { search, recommendations };
