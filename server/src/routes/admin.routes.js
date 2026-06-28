const { Router } = require('express');
const { body } = require('express-validator');
const {
  getStats,
  getUsers, deleteUser,
  getAdminListings,
  getAdminReviews, adminDeleteReview,
  getCategories, createCategory, updateCategory, deleteCategory,
} = require('../controllers/admin.controller');
const { authenticateAdmin } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
// Also re-export listing CRUD from listing controller for admin
const {
  createListing, updateListing, deleteListing, uploadImage, deleteImage,
} = require('../controllers/listing.controller');
const { uploadListingImage } = require('../config/cloudinary');
const { getReviews, createReview } = require('../controllers/review.controller');

const router = Router();

// All admin routes require admin auth
router.use(authenticateAdmin);

// Dashboard
router.get('/stats', getStats);

// Users
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);

// Listings
router.get('/listings', getAdminListings);
router.post('/listings', createListing);
router.put('/listings/:id', updateListing);
router.delete('/listings/:id', deleteListing);
router.post('/listings/:id/images', uploadListingImage.single('image'), uploadImage);
router.delete('/listings/:listingId/images/:imageId', deleteImage);

// Listing Reviews (admin view)
router.get('/listings/:id/reviews', getReviews);

// Reviews moderation
router.get('/reviews', getAdminReviews);
router.delete('/reviews/:id', adminDeleteReview);

// Categories
router.get('/categories', getCategories);
router.post('/categories', [body('name').trim().notEmpty()], validate, createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
