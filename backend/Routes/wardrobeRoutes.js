const express = require('express');
const isAuth = require('../Middleware/isAuth');
const isAutho = require('../Middleware/isAutho');
const { getItems, getOneItem, postItem, putItem, deleteItem } = require('../Controllers/wardrobeController');

const wardrobeRoute = express.Router();
// Every wardrobe route needs a signed-in personal account.
wardrobeRoute.use(isAuth, isAutho(['user']));

// Route for one page of the wardrobe.
wardrobeRoute.get('/', getItems);
// Route for adding an item.
wardrobeRoute.post('/items', postItem);
// Route for reading one item.
wardrobeRoute.get('/items/:itemId', getOneItem);
// Route for editing one item.
wardrobeRoute.put('/items/:itemId', putItem);
// Route for deleting one item.
wardrobeRoute.delete('/items/:itemId', deleteItem);

module.exports = wardrobeRoute;
