const router = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const wardrobe = require('../Controllers/wardrobeController');

router.get('/', isAuth, wardrobe.list);
router.post('/', isAuth, wardrobe.create);
router.get('/:itemId', isAuth, wardrobe.getOne);
router.patch('/:itemId', isAuth, wardrobe.update);
router.delete('/:itemId', isAuth, wardrobe.remove);

module.exports = router;
