const subscriptionRoute = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const isAutho = require('../Middleware/isAutho');
const { getSubscription, purchasePremium } = require('../Controllers/subscriptionController');

// Only personal accounts have a subscription.
subscriptionRoute.use(isAuth, isAutho(['user']));

// Route for reading the plan and today's AI usage (profile page).
subscriptionRoute.get('/', getSubscription);
// Route for buying Premium with the demo checkout form.
subscriptionRoute.post('/purchase', purchasePremium);

module.exports = subscriptionRoute;
