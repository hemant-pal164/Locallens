const prisma = require('../config/prisma');
const { cloudinary } = require('../config/cloudinary');

// ─── Get my profile ───────────────────────────────────────────────────────────
const getMyProfile = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true, name: true, email: true, profileImage: true, createdAt: true,
        preference: true,
        _count: { select: { favorites: true, reviews: true } },
      },
    });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// ─── Update my profile ────────────────────────────────────────────────────────
const updateMyProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    const data = {};
    if (name) data.name = name;

    // If profile image uploaded via Cloudinary multer
    if (req.file) {
      data.profileImage = req.file.path; // Cloudinary URL
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data,
      select: { id: true, name: true, email: true, profileImage: true, updatedAt: true },
    });

    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// ─── Upsert preferences ───────────────────────────────────────────────────────
const upsertPreferences = async (req, res, next) => {
  try {
    const { preferredCuisines, budgetRange, maxDistanceKm, dietaryPreferences, medicalPreferences } = req.body;

    const preference = await prisma.userPreference.upsert({
      where: { userId: req.user.id },
      update: {
        ...(preferredCuisines !== undefined && { preferredCuisines }),
        ...(budgetRange !== undefined && { budgetRange }),
        ...(maxDistanceKm !== undefined && { maxDistanceKm: parseFloat(maxDistanceKm) }),
        ...(dietaryPreferences !== undefined && { dietaryPreferences }),
        ...(medicalPreferences !== undefined && { medicalPreferences }),
      },
      create: {
        userId: req.user.id,
        preferredCuisines: preferredCuisines || [],
        budgetRange: budgetRange || null,
        maxDistanceKm: maxDistanceKm ? parseFloat(maxDistanceKm) : 5,
        dietaryPreferences: dietaryPreferences || [],
        medicalPreferences: medicalPreferences || [],
      },
    });

    res.json({ preference });
  } catch (err) {
    next(err);
  }
};

// ─── Get preferences ─────────────────────────────────────────────────────────
const getPreferences = async (req, res, next) => {
  try {
    const preference = await prisma.userPreference.findUnique({
      where: { userId: req.user.id },
    });
    res.json({ preference });
  } catch (err) {
    next(err);
  }
};

// ─── Get my favorites ─────────────────────────────────────────────────────────
const getMyFavorites = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const [favorites, total] = await Promise.all([
      prisma.favorite.findMany({
        where: { userId: req.user.id },
        include: {
          listing: {
            include: {
              category: { select: { name: true, icon: true } },
              images: { orderBy: { displayOrder: 'asc' }, take: 1 },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.favorite.count({ where: { userId: req.user.id } }),
    ]);

    res.json({
      favorites: favorites.map((f) => f.listing),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Get my interactions ──────────────────────────────────────────────────────
const getMyInteractions = async (req, res, next) => {
  try {
    const interactions = await prisma.userInteraction.findMany({
      where: { userId: req.user.id },
      include: {
        listing: {
          select: { id: true, name: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json({ interactions });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  upsertPreferences,
  getPreferences,
  getMyFavorites,
  getMyInteractions,
};
