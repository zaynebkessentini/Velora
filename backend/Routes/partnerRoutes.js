const partnerRoute = require('express').Router(),
  auth = require('../Middleware/isAuth'),
  isAutho = require('../Middleware/isAutho'),
  c = require('../Controllers/partnerController');
// Route for a shop to see its own products (partner only).
partnerRoute.get('/mine', auth, isAutho(['partner']), c.getMyProducts);
// Route for a shop to submit a product (partner only).
partnerRoute.post('/', auth, isAutho(['partner']), c.postProduct);
// Route for the public shop list: approved products, top sponsors first.
partnerRoute.get('/shop', c.getShopProducts);
// Route for the admin to see all products (admin only).
partnerRoute.get('/admin', auth, isAutho(['admin']), c.getAllProducts);
// Route for the admin to approve or reject a product (admin only).
partnerRoute.patch('/admin/:id', auth, isAutho(['admin']), c.putProductStatus);
module.exports = partnerRoute;
