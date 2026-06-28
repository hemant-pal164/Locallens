const { Router } = require('express');
const { body } = require('express-validator');
const { getReviews, createReview, updateReview, deleteReview } = require('../controllers/review.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = Router();

// GET /api/listings/:id/reviews — mounted in listing routes indirectly via server
// Here we expose /api/reviews/:id endpoints for edit/delete
// The GET and POST for a listing's reviews are in listing.routes re-export

// Standalone review operations
router.put(
  '/:id',
  authenticate,
  [
    body('rating').optional().isInt({ min: 1, max: 5 }),
    body('comment').optional().isString().trim(),
  ],
  validate,
  updateReview
);

router.delete('/:id', authenticate, deleteReview);

module.exports = router;
