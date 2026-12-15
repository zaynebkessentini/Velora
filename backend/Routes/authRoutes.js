const authRoute = require('express').Router(),
  c = require('../Controllers/authController'),
  auth = require('../Middleware/isAuth');
// Route for creating an account.
authRoute.post('/signup', c.signUp);
// Route for signing in.
authRoute.post('/login', c.signIn);
// Route for reading the signed-in account.
authRoute.get('/me', auth, c.getMe);
module.exports = authRoute;
