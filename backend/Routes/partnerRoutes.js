const router = require('express').Router(),
  auth = require('../Middleware/isAuth'),
  roles = require('../Middleware/roles'),
  controller = require('../Controllers/partnerController');
router.get('/mine', auth, roles('partner'), controller.mine);
router.post(
  '/',
  auth,
  roles('partner'),
  require('express').json({ limit: '12mb' }),
  controller.submit,
);
router.get('/shop', controller.shop);
router.get('/admin', auth, roles('admin'), controller.adminList);
router.patch(
  '/admin/:id',
  auth,
  roles('admin'),
  require('express').json({ limit: '4kb' }),
  controller.review,
);
module.exports = router;
