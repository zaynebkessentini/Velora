const WardrobeItem = require('../Models/WardrobeItem');

const categories = new Set(['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories']);

function cleanImageUrl(value) {
  if (value === undefined || value === '') return '';
  if (typeof value !== 'string' || value.length > 2048) return null;
  const url = value.trim();
  if (/^\/products\/[a-zA-Z0-9_./-]+$/.test(url) && !url.split('/').includes('..')) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.href : null;
  } catch { return null; }
}

function cleanItem(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const id = typeof value.id === 'string' ? value.id.trim() : '';
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  const imageUrl = cleanImageUrl(value.imageUrl);
  const favorite = value.favorite === undefined ? false : value.favorite;
  if (!id || id.length > 100 || !name || name.length > 100 ||
      !categories.has(value.category) ||
      typeof value.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value.color) || imageUrl === null ||
      typeof favorite !== 'boolean') return null;
  return { id, name, category: value.category, color: value.color, imageUrl, favorite };
}

exports.list = async (req, res, next) => {
  try {
    const rows = await WardrobeItem.find({ owner: req.auth.id }).sort({ createdAt: 1 });
    return res.json({ items: rows.map(row => row.data) });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const item = cleanItem(req.body?.item);
    if (!item) return res.status(400).json({ message: 'Enter a valid item id, name, category, colour and image URL.' });
    const owner = req.auth.id;
    if (await WardrobeItem.exists({ owner, itemId: item.id }))
      return res.status(409).json({ message: 'This item already exists in your wardrobe.' });
    const row = await WardrobeItem.create({ owner, itemId: item.id, data: item });
    return res.status(201).json({ item: row.data });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'This item already exists in your wardrobe.' });
    next(error);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const row = await WardrobeItem.findOne({ owner: req.auth.id, itemId: req.params.itemId });
    if (!row) return res.status(404).json({ message: 'Wardrobe item not found.' });
    return res.json({ item: row.data });
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const patch = req.body?.item;
    if (!patch || typeof patch !== 'object' || Array.isArray(patch) ||
        (patch.id !== undefined && patch.id !== req.params.itemId))
      return res.status(400).json({ message: 'Enter valid item changes without changing its id.' });

    const row = await WardrobeItem.findOne({ owner: req.auth.id, itemId: req.params.itemId });
    if (!row) return res.status(404).json({ message: 'Wardrobe item not found.' });
    const item = cleanItem({ ...row.data, ...patch, id: row.itemId });
    if (!item) return res.status(400).json({ message: 'Enter a valid name, category, colour and image URL.' });
    row.data = item;
    await row.save();
    return res.json({ item: row.data });
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const row = await WardrobeItem.findOneAndDelete({ owner: req.auth.id, itemId: req.params.itemId });
    if (!row) return res.status(404).json({ message: 'Wardrobe item not found.' });
    return res.json({ deleted: true, id: row.itemId });
  } catch (error) { next(error); }
};
