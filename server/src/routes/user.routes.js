const { Router } = require('express');
const { body } = require('express-validator');
const {
  getMyProfile,
  updateMyProfile,
  upsertPreferences,
  getPreferences,
  getMyFavorites,
  getMyInteractions,
} = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const { uploadProfileImage } = require('../config/cloudinary');

const router = Router();

// All user routes require authentication
router.use(authenticate);

router.get('/me', getMyProfile);
router.put('/me', uploadProfileImage.single('profileImage'), updateMyProfile);

router.get('/me/preferences', getPreferences);
router.put(
  '/me/preferences',
  [
    body('maxDistanceKm').optional().isFloat({ min: 0.5, max: 100 }),
    body('budgetRange').optional().isIn(['low', 'medium', 'high']),
  ],
  validate,
  upsertPreferences
);

router.get('/me/favorites', getMyFavorites);
router.get('/me/interactions', getMyInteractions);

module.exports = router;
