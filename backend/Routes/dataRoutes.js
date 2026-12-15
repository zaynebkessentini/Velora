const roles = require('../Middleware/roles');
const router = require('express').Router(),
  auth = require('../Middleware/isAuth'),
  controller = require('../Controllers/dataController');
router.use(auth, roles('user'));
router.get('/', controller.tools);
router.get('/:kind', controller.validateKind, controller.get);
router.use(require('express').json({ limit: '12mb' }));
router.put('/:kind', controller.validateKind, controller.put);
module.exports = router;
