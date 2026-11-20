const router = require('express').Router();
const auth = require('../Controllers/authController');

router.post('/signup', auth.signup);

module.exports = router;
