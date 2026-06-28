const { Router } = require('express');
const {
  getListings, getListing, createListing, updateListing, deleteListing, uploadImage, deleteImage,
} = require('../controllers/listing.controller');
const { getReviews, createReview } = require('../controllers/review.controller');
const { authenticate, authenticateAdmin, optionalAuthenticate } = require('../middleware/auth.middleware');
const { uploadListingImage } = require('../config/cloudinary');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate.middleware');

const router = Router();

router.get('/', getListings);
router.get('/:id', optionalAuthenticate, getListing);

// Listing reviews (nested)
router.get('/:id/reviews', getReviews);
router.post(
  '/:id/reviews',
  authenticate,
  [body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5.')],
  validate,
  createReview
);

// Admin-only mutations
router.post('/', authenticateAdmin, createListing);
router.put('/:id', authenticateAdmin, updateListing);
router.delete('/:id', authenticateAdmin, deleteListing);
router.post('/:id/images', authenticateAdmin, uploadListingImage.single('image'), uploadImage);
router.delete('/:id/images/:imageId', authenticateAdmin, deleteImage);

module.exports = router;

