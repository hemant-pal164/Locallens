const prisma = require('../config/prisma');

// ─── Helper: recalculate listing rating ───────────────────────────────────────
const recalcRating = async (listingId) => {
  const result = await prisma.review.aggregate({
    where: { listingId },
    _avg: { rating: true },
    _count: { rating: true },
  });
  await prisma.listing.update({
    where: { id: listingId },
    data: {
      ratingAverage: result._avg.rating || 0,
      reviewCount: result._count.rating,
    },
  });
};

// ─── Get reviews for a listing ────────────────────────────────────────────────
const getReviews = async (req, res, next) => {
  try {
    const { id: listingId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { listingId },
        include: { user: { select: { id: true, name: true, profileImage: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.review.count({ where: { listingId } }),
    ]);

    res.json({ reviews, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
};

// ─── Create review ────────────────────────────────────────────────────────────
const createReview = async (req, res, next) => {
  try {
    const { id: listingId } = req.params;
    const { rating, comment } = req.body;

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return res.status(404).json({ error: 'Listing not found.' });

    const existing = await prisma.review.findUnique({
      where: { userId_listingId: { userId: req.user.id, listingId } },
    });
    if (existing) return res.status(409).json({ error: 'You have already reviewed this listing.' });

    const review = await prisma.review.create({
      data: { userId: req.user.id, listingId, rating: parseInt(rating), comment },
      include: { user: { select: { id: true, name: true, profileImage: true } } },
    });

    await recalcRating(listingId);

    // Track interaction
    await prisma.userInteraction.create({
      data: { userId: req.user.id, listingId, actionType: 'REVIEW' },
    }).catch(() => {});

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
};

// ─── Update review ────────────────────────────────────────────────────────────
const updateReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) return res.status(404).json({ error: 'Review not found.' });
    if (review.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized.' });

    const updated = await prisma.review.update({
      where: { id },
      data: {
        ...(rating && { rating: parseInt(rating) }),
        ...(comment !== undefined && { comment }),
      },
      include: { user: { select: { id: true, name: true, profileImage: true } } },
    });

    await recalcRating(review.listingId);
    res.json({ review: updated });
  } catch (err) {
    next(err);
  }
};

// ─── Delete review ────────────────────────────────────────────────────────────
const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;

    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) return res.status(404).json({ error: 'Review not found.' });
    if (review.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized.' });

    await prisma.review.delete({ where: { id } });
    await recalcRating(review.listingId);

    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getReviews, createReview, updateReview, deleteReview };
