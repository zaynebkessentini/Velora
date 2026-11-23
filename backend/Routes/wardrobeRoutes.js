const router = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const wardrobe = require('../Controllers/wardrobeController');

router.get('/', isAuth, wardrobe.list);
router.post('/', isAuth, wardrobe.create);

module.exports = router;
