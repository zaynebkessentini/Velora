const router = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const ai = require('../Controllers/aiController');

router.post('/outfits', isAuth, ai.outfits);
router.get('/gaps', isAuth, ai.gaps);

module.exports = router;
