const adminRoute = require('express').Router();
const isAuth = require('../Middleware/isAuth');
const isAutho = require('../Middleware/isAutho');
const { getUsers, postUser, putUser, deleteUser } = require('../Controllers/adminController');

// Every admin route needs a valid token and the admin role.
adminRoute.use(isAuth, isAutho(['admin']));

// Route for listing accounts (users and shops).
adminRoute.get('/users', getUsers);
// Route for creating an account.
adminRoute.post('/users', postUser);
// Route for editing an account.
adminRoute.put('/users/:id', putUser);
// Route for deleting an account and everything it owns.
adminRoute.delete('/users/:id', deleteUser);

module.exports = adminRoute;
