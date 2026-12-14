const router = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const gaps = require('../Controllers/gapController');

router.get('/', isAuth, gaps.list);
router.post('/', isAuth, gaps.create);
router.delete('/:id', isAuth, gaps.remove);

module.exports = router;
