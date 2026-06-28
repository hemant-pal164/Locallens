const prisma = require('../config/prisma');

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
const getStats = async (req, res, next) => {
  try {
    const [users, listings, reviews, categories, interactions] = await Promise.all([
      prisma.user.count(),
      prisma.listing.count(),
      prisma.review.count(),
      prisma.category.count(),
      prisma.userInteraction.count({ where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } }),
    ]);

    const recentUsers = await prisma.user.findMany({
      select: { id: true, name: true, email: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    const recentReviews = await prisma.review.findMany({
      include: {
        user: { select: { name: true } },
        listing: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    res.json({ stats: { users, listings, reviews, categories, weeklyInteractions: interactions }, recentUsers, recentReviews });
  } catch (err) {
    next(err);
  }
};

// ─── Users Management ─────────────────────────────────────────────────────────
const getUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const q = req.query.q || '';

    const where = q
      ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }] }
      : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: { id: true, name: true, email: true, profileImage: true, createdAt: true, _count: { select: { reviews: true, favorites: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    res.json({ users, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ message: 'User deleted.' });
  } catch (err) {
    next(err);
  }
};

// ─── Listings Management ──────────────────────────────────────────────────────
const getAdminListings = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const q = req.query.q || '';

    const where = q ? { name: { contains: q, mode: 'insensitive' } } : {};

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: { category: { select: { name: true } }, images: { take: 1 } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.listing.count({ where }),
    ]);

    res.json({ listings, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
};

// ─── Reviews Management ───────────────────────────────────────────────────────
const getAdminReviews = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        include: {
          user: { select: { id: true, name: true, email: true } },
          listing: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.review.count(),
    ]);

    res.json({ reviews, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
};

const adminDeleteReview = async (req, res, next) => {
  try {
    const review = await prisma.review.findUnique({ where: { id: req.params.id } });
    if (!review) return res.status(404).json({ error: 'Review not found.' });

    await prisma.review.delete({ where: { id: req.params.id } });

    // Recalc rating
    const result = await prisma.review.aggregate({
      where: { listingId: review.listingId },
      _avg: { rating: true },
      _count: { rating: true },
    });
    await prisma.listing.update({
      where: { id: review.listingId },
      data: { ratingAverage: result._avg.rating || 0, reviewCount: result._count.rating },
    });

    res.json({ message: 'Review deleted.' });
  } catch (err) {
    next(err);
  }
};

// ─── Categories Management ────────────────────────────────────────────────────
const getCategories = async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { listings: true } } },
      orderBy: { name: 'asc' },
    });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, description, icon } = req.body;
    const category = await prisma.category.create({ data: { name, description, icon } });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { name, description, icon } = req.body;
    const category = await prisma.category.update({
      where: { id: req.params.id },
      data: { ...(name && { name }), ...(description !== undefined && { description }), ...(icon !== undefined && { icon }) },
    });
    res.json({ category });
  } catch (err) {
    next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    await prisma.category.delete({ where: { id: req.params.id } });
    res.json({ message: 'Category deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getStats,
  getUsers, deleteUser,
  getAdminListings,
  getAdminReviews, adminDeleteReview,
  getCategories, createCategory, updateCategory, deleteCategory,
};
