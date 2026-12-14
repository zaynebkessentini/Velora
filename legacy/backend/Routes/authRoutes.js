const router = require('express').Router();
const auth = require('../Controllers/authController');
const isAuth = require('../Middleware/isAuth');

router.post('/signup', auth.signup);
router.post('/login', auth.login);
router.get('/me', isAuth, auth.me);

module.exports = router;
