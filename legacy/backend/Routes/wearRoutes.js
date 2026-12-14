const router = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const wear = require('../Controllers/wearController');

router.get('/', isAuth, wear.list);
router.post('/', isAuth, wear.create);

module.exports = router;
