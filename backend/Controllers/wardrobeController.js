const WardrobeItem = require('../Models/WardrobeItem');

const categories = new Set(['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories']);

function cleanItem(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const id = typeof value.id === 'string' ? value.id.trim() : '';
  const name = typeof value.name === 'string' ? value.name.trim() : '';
  if (!id || id.length > 100 || !name || name.length > 100 ||
      !categories.has(value.category) ||
      typeof value.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value.color)) return null;
  return { id, name, category: value.category, color: value.color };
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
    if (!item) return res.status(400).json({ message: 'Enter a valid item id, name, category and colour.' });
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
