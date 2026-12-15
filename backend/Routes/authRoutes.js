const router = require('express').Router(),
  controller = require('../Controllers/authController'),
  auth = require('../Middleware/isAuth');
router.use(require('express').json({ limit: '16kb' }));
router.post('/signup', controller.signup);
router.post('/login', controller.login);
router.get('/me', auth, controller.me);
module.exports = router;
