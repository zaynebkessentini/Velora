const roles = require('../Middleware/roles');
const router = require('express').Router(),
  auth = require('../Middleware/isAuth'),
  controller = require('../Controllers/aiController');
router.get('/status', controller.status);
router.use(auth, roles('user'));
router.use(require('express').json({ limit: '16kb' }));
router.post('/generate', controller.generate);
router.post('/gaps', controller.gaps);
module.exports = router;
