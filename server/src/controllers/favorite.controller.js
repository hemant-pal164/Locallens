const prisma = require('../config/prisma');

// ─── Toggle favorite ──────────────────────────────────────────────────────────
const toggleFavorite = async (req, res, next) => {
  try {
    const { listingId } = req.body;
    if (!listingId) return res.status(400).json({ error: 'listingId is required.' });

    const listing = await prisma.listing.findUnique({ where: { id: listingId } });
    if (!listing) return res.status(404).json({ error: 'Listing not found.' });

    const existing = await prisma.favorite.findUnique({
      where: { userId_listingId: { userId: req.user.id, listingId } },
    });

    if (existing) {
      await prisma.favorite.delete({ where: { id: existing.id } });
      return res.json({ saved: false, message: 'Removed from favorites.' });
    }

    const favorite = await prisma.favorite.create({
      data: { userId: req.user.id, listingId },
    });

    // Track interaction
    await prisma.userInteraction.create({
      data: { userId: req.user.id, listingId, actionType: 'SAVE' },
    }).catch(() => {});

    res.status(201).json({ saved: true, favorite, message: 'Added to favorites.' });
  } catch (err) {
    next(err);
  }
};

// ─── Check if listing is favorited ───────────────────────────────────────────
const checkFavorite = async (req, res, next) => {
  try {
    const { listingId } = req.params;
    const favorite = await prisma.favorite.findUnique({
      where: { userId_listingId: { userId: req.user.id, listingId } },
    });
    res.json({ saved: !!favorite });
  } catch (err) {
    next(err);
  }
};

module.exports = { toggleFavorite, checkFavorite };
