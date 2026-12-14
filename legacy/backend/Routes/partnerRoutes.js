const router = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const requireRole = require('../Middleware/requireRole');
const partner = require('../Controllers/partnerController');

router.get('/mine', isAuth, requireRole('partner'), partner.mine);
router.post('/', isAuth, requireRole('partner'), partner.submit);
router.get('/shop', partner.shop);
router.get('/admin', isAuth, requireRole('admin'), partner.adminList);
router.patch('/admin/:id', isAuth, requireRole('admin'), partner.review);

module.exports = router;
