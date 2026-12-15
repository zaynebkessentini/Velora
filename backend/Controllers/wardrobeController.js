// CRUD for the signed-in user's wardrobe. The owner always comes from the token.
const WardrobeItem = require('../Models/WardrobeItem');
const User = require('../Models/User');

const { CATEGORIES } = WardrobeItem;
const EDITABLE = ['name', 'category', 'color', 'image', 'season'];

// Returns an error message, or null when the fields are valid.
// With `partial` set, only the fields that were sent are checked.
const validateItem = (item, partial = false) => {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return 'item must be an object';
  const has = (key) => !partial || item[key] !== undefined;
  const text = (value) => typeof value === 'string' && value.trim().length > 0;
  if (
    !partial &&
    !Number.isSafeInteger(item.id) &&
    !(typeof item.id === 'string' && /^[\w-]{1,128}$/.test(item.id))
  )
    return 'Invalid item id';
  if (has('name') && (!text(item.name) || item.name.trim().length > 80))
    return 'Name must contain between 1 and 80 characters';
  if (has('category') && !CATEGORIES.includes(item.category)) return 'Choose a valid category';
  if (has('image') && (!text(item.image) || item.image.length > 11_000_000))
    return 'A photo under 8 MB is required';
  if (item.color !== undefined && (typeof item.color !== 'string' || item.color.length > 40))
    return 'Colour must be 40 characters or fewer';
  if (
    item.season !== undefined &&
    (!Array.isArray(item.season) || item.season.some((s) => typeof s !== 'string' || s.length > 64))
  )
    return 'Season must be a list';
  return null;
};

const findOwned = (req) => WardrobeItem.findOne({ owner: req.auth.id, itemId: req.params.itemId });
const notFound = (res) =>
  res.status(404).json({ msg: 'Wardrobe item not found', message: 'Wardrobe item not found' });
const invalid = (res, message) => res.status(400).json({ msg: message, message });

// This is the controller that returns one page of the signed-in user's wardrobe.
// GET /api/wardrobe?page=1&limit=12
const getItems = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const filter = { owner: req.auth.id };
    const [rows, total] = await Promise.all([
      WardrobeItem.find(filter)
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      WardrobeItem.countDocuments(filter),
    ]);
    res
      .status(200)
      .json({ items: rows.map((row) => row.data), page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    next(error);
  }
};

// This is the controller that returns one wardrobe item (item details page).
// GET /api/wardrobe/items/:itemId
const getOneItem = async (req, res, next) => {
  try {
    const row = await findOwned(req);
    if (!row) return notFound(res);
    res.status(200).json({ item: row.data });
  } catch (error) {
    next(error);
  }
};

// This is the controller for adding a clothing item to the wardrobe.
// POST /api/wardrobe/items
const postItem = async (req, res, next) => {
  try {
    const item = req.body?.item;
    const problem = validateItem(item) || (String(item.id ?? '').trim() ? null : 'Item id is required');
    if (problem) return invalid(res, problem);
    const itemId = String(item.id);
    if (await WardrobeItem.exists({ owner: req.auth.id, itemId }))
      return res.status(409).json({ msg: 'Item already exists', message: 'Item already exists' });
    const row = await WardrobeItem.create({ owner: req.auth.id, itemId, data: item });
    await User.findByIdAndUpdate(req.auth.id, { wardrobeInitialized: true });
    res.status(201).json({ item: row.data });
  } catch (error) {
    next(error);
  }
};

// This is the controller for editing a clothing item. Only the fields that changed are sent.
// PUT /api/wardrobe/items/:itemId (send only the fields that changed)
const putItem = async (req, res, next) => {
  try {
    const changes = req.body?.item;
    const problem = validateItem(changes, true);
    if (problem) return invalid(res, problem);
    const row = await findOwned(req);
    if (!row) return notFound(res);
    EDITABLE.filter((key) => changes[key] !== undefined).forEach((key) => {
      row.data[key] = changes[key];
    });
    row.data.updated_at = new Date().toISOString();
    await row.save();
    res.status(200).json({ item: row.data });
  } catch (error) {
    next(error);
  }
};

// This is the controller for deleting a clothing item.
// DELETE /api/wardrobe/items/:itemId
const deleteItem = async (req, res, next) => {
  try {
    const row = await WardrobeItem.findOneAndDelete({ owner: req.auth.id, itemId: req.params.itemId });
    if (!row) return notFound(res);
    res.status(200).json({ msg: 'delete done', id: req.params.itemId });
  } catch (error) {
    next(error);
  }
};

module.exports = { getItems, getOneItem, postItem, putItem, deleteItem };
