const roles = require('../Middleware/roles');
const router = require('express').Router(),
  auth = require('../Middleware/isAuth'),
  controller = require('../Controllers/wardrobeController');
router.use(auth, roles('user'));
router.use(require('express').json({ limit: '12mb' }));
router.get('/', controller.list);
router.post('/items', controller.create);
router.get('/items/:itemId', controller.getOne);
router.patch('/items/:itemId', controller.update);
router.delete('/items/:itemId', controller.remove);
router.put('/', controller.replace);
module.exports = router;
