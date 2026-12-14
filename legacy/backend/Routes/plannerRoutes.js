const router = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const planner = require('../Controllers/plannerController');

router.get('/', isAuth, planner.list);
router.put('/', isAuth, planner.upsert);
router.delete('/:day', isAuth, planner.remove);

module.exports = router;
