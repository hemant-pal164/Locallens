const { Router } = require('express');
const { search, recommendations } = require('../controllers/search.controller');
const { optionalAuthenticate } = require('../middleware/auth.middleware');

const router = Router();

router.get('/', optionalAuthenticate, search);
router.get('/recommendations', optionalAuthenticate, recommendations);

module.exports = router;
