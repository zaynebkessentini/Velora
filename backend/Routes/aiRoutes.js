const aiRoute = require('express').Router(),
  auth = require('../Middleware/isAuth'),
  c = require('../Controllers/aiController');
// Route for the AI provider status.
aiRoute.get('/status', c.status);
// Route for the number of Fit Checks left today (signed-in users).
const quota = require('../Middleware/aiQuota');
const outfitQuota = quota('aiUsage', Number(process.env.AI_DAILY_FREE_LIMIT || 1));
aiRoute.use(auth, require('../Middleware/isAutho')(['user']));
aiRoute.get('/style-check/status', c.styleCheckStatus);
// Route for AI outfit generation (signed-in users).
aiRoute.post('/generate', outfitQuota(c.generate));
// Route for the AI wardrobe gap analysis (signed-in users).
aiRoute.post('/gaps', outfitQuota(c.gaps));
// Route for Fit Check: outfit photo in, score and advice out (signed-in users).
aiRoute.post(
  '/style-check',
  quota('styleCheckUsage', Number(process.env.STYLE_CHECK_FREE_DAILY_LIMIT || 3))(c.styleCheck),
);
module.exports = aiRoute;
