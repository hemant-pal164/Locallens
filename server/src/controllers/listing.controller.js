const prisma = require('../config/prisma');
const { haversineDistance, isOpenNow } = require('../utils/geo.utils');
const { cloudinary } = require('../config/cloudinary');

// ─── Helpers ──────────────────────────────────────────────────────────────────
const LISTING_SELECT = {
  id: true, name: true, description: true, address: true, city: true, state: true,
  latitude: true, longitude: true, phone: true, website: true, openingHours: true,
  ratingAverage: true, reviewCount: true, priceLevel: true, createdAt: true, updatedAt: true,
  category: { select: { id: true, name: true, icon: true } },
  images: { orderBy: { displayOrder: 'asc' } },
};

const buildWhereClause = (query) => {
  const where = {};
  if (query.categoryId) where.categoryId = query.categoryId;
  if (query.city) where.city = { contains: query.city, mode: 'insensitive' };
  if (query.state) where.state = { contains: query.state, mode: 'insensitive' };
  if (query.minRating) where.ratingAverage = { gte: parseFloat(query.minRating) };
  if (query.priceLevel) where.priceLevel = parseInt(query.priceLevel);
  return where;
};

const applyDistanceFilter = (listings, lat, lng, maxKm) => {
  if (!lat || !lng) return listings;
  return listings
    .map((l) => ({
      ...l,
      distanceKm: haversineDistance(parseFloat(lat), parseFloat(lng), l.latitude, l.longitude),
    }))
    .filter((l) => l.distanceKm <= parseFloat(maxKm || 50))
    .sort((a, b) => a.distanceKm - b.distanceKm);
};

// ─── Get all listings ─────────────────────────────────────────────────────────
const getListings = async (req, res, next) => {
  try {
    const { lat, lng, radius = 50, openNow, sort = 'rating', page = 1, limit = 12 } = req.query;
    const where = buildWhereClause(req.query);

    let listings = await prisma.listing.findMany({
      where,
      select: LISTING_SELECT,
    });

    // Distance filter
    if (lat && lng) {
      listings = applyDistanceFilter(listings, lat, lng, radius);
    }

    // Open now filter
    if (openNow === 'true') {
      listings = listings.filter((l) => isOpenNow(l.openingHours) === true);
    }

    // Sort
    if (sort === 'rating') listings.sort((a, b) => b.ratingAverage - a.ratingAverage);
    else if (sort === 'reviews') listings.sort((a, b) => b.reviewCount - a.reviewCount);
    else if (sort === 'price_asc') listings.sort((a, b) => a.priceLevel - b.priceLevel);
    else if (sort === 'price_desc') listings.sort((a, b) => b.priceLevel - a.priceLevel);

    const total = listings.length;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginated = listings.slice(skip, skip + parseInt(limit));

    // Attach isOpen flag
    const result = paginated.map((l) => ({
      ...l,
      isOpen: isOpenNow(l.openingHours),
    }));

    res.json({
      listings: result,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ─── Get single listing ───────────────────────────────────────────────────────
const getListing = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { lat, lng } = req.query;

    const listing = await prisma.listing.findUnique({
      where: { id },
      select: {
        ...LISTING_SELECT,
        reviews: {
          include: { user: { select: { id: true, name: true, profileImage: true } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!listing) return res.status(404).json({ error: 'Listing not found.' });

    // Track view interaction if user is authenticated (handled in route with optional auth)
    if (req.user) {
      await prisma.userInteraction.create({
        data: { userId: req.user.id, listingId: id, actionType: 'VIEW' },
      }).catch(() => {}); // ignore duplicate/errors
    }

    const result = {
      ...listing,
      isOpen: isOpenNow(listing.openingHours),
      distanceKm: lat && lng
        ? haversineDistance(parseFloat(lat), parseFloat(lng), listing.latitude, listing.longitude)
        : null,
    };

    res.json({ listing: result });
  } catch (err) {
    next(err);
  }
};

// ─── Create listing (admin) ───────────────────────────────────────────────────
const createListing = async (req, res, next) => {
  try {
    const { categoryId, name, description, address, city, state, latitude, longitude,
            phone, website, openingHours, priceLevel } = req.body;

    const listing = await prisma.listing.create({
      data: {
        categoryId, name, description, address, city, state,
        latitude: parseFloat(latitude), longitude: parseFloat(longitude),
        phone, website,
        openingHours: openingHours ? JSON.parse(openingHours) : null,
        priceLevel: priceLevel ? parseInt(priceLevel) : 2,
      },
      select: LISTING_SELECT,
    });

    res.status(201).json({ listing });
  } catch (err) {
    next(err);
  }
};

// ─── Update listing (admin) ───────────────────────────────────────────────────
const updateListing = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { categoryId, name, description, address, city, state, latitude, longitude,
            phone, website, openingHours, priceLevel } = req.body;

    const data = {
      ...(categoryId && { categoryId }),
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(address && { address }),
      ...(city && { city }),
      ...(state && { state }),
      ...(latitude && { latitude: parseFloat(latitude) }),
      ...(longitude && { longitude: parseFloat(longitude) }),
      ...(phone !== undefined && { phone }),
      ...(website !== undefined && { website }),
      ...(openingHours !== undefined && { openingHours: openingHours ? JSON.parse(openingHours) : null }),
      ...(priceLevel && { priceLevel: parseInt(priceLevel) }),
    };

    const listing = await prisma.listing.update({ where: { id }, data, select: LISTING_SELECT });
    res.json({ listing });
  } catch (err) {
    next(err);
  }
};

// ─── Delete listing (admin) ───────────────────────────────────────────────────
const deleteListing = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.listing.delete({ where: { id } });
    res.json({ message: 'Listing deleted.' });
  } catch (err) {
    next(err);
  }
};

// ─── Upload listing image (admin) ─────────────────────────────────────────────
const uploadImage = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!req.file) return res.status(400).json({ error: 'No image uploaded.' });

    const image = await prisma.listingImage.create({
      data: {
        listingId: id,
        imageUrl: req.file.path,
        publicId: req.file.filename,
        displayOrder: parseInt(req.body.displayOrder) || 0,
      },
    });

    res.status(201).json({ image });
  } catch (err) {
    next(err);
  }
};

// ─── Delete listing image (admin) ─────────────────────────────────────────────
const deleteImage = async (req, res, next) => {
  try {
    const { imageId } = req.params;
    const image = await prisma.listingImage.findUnique({ where: { id: imageId } });
    if (!image) return res.status(404).json({ error: 'Image not found.' });

    if (image.publicId) {
      await cloudinary.uploader.destroy(image.publicId).catch(() => {});
    }

    await prisma.listingImage.delete({ where: { id: imageId } });
    res.json({ message: 'Image deleted.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getListings, getListing, createListing, updateListing, deleteListing, uploadImage, deleteImage };
