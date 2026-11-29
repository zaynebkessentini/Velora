const router = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const outfits = require('../Controllers/outfitController');

router.get('/', isAuth, outfits.list);
router.post('/', isAuth, outfits.create);

module.exports = router;
