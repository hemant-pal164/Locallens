const { Router } = require('express');
const { toggleFavorite, checkFavorite } = require('../controllers/favorite.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = Router();

router.use(authenticate);

router.post('/', toggleFavorite);
router.get('/check/:listingId', checkFavorite);

module.exports = router;
