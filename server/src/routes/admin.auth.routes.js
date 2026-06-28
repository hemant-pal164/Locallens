const { Router } = require('express');
const { body } = require('express-validator');
const { adminLogin, getAdminProfile } = require('../controllers/admin.auth.controller');
const { authenticateAdmin } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

const router = Router();

router.post(
  '/login',
  [body('email').isEmail().normalizeEmail(), body('password').notEmpty()],
  validate,
  adminLogin
);

router.get('/me', authenticateAdmin, getAdminProfile);

module.exports = router;
