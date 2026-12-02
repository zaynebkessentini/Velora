const router = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const requireRole = require('../Middleware/requireRole');
const partner = require('../Controllers/partnerController');

router.get('/mine', isAuth, requireRole('partner'), partner.mine);
router.post('/', isAuth, requireRole('partner'), partner.submit);

module.exports = router;
