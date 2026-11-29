const SavedOutfit = require('../Models/SavedOutfit');
const WardrobeItem = require('../Models/WardrobeItem');

exports.list = async (req, res, next) => {
  try {
    const outfits = await SavedOutfit.find({ owner: req.auth.id }).sort({ createdAt: -1 }).limit(50);
    return res.json({ outfits });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const itemIds = req.body?.itemIds;
    if (!name || name.length > 80 || !Array.isArray(itemIds) || itemIds.length < 3 || itemIds.length > 4 ||
        itemIds.some(id => typeof id !== 'string' || !id || id.length > 100) || new Set(itemIds).size !== itemIds.length)
      return res.status(400).json({ message: 'Choose a name and three or four distinct wardrobe pieces.' });
    const owned = await WardrobeItem.find({ owner: req.auth.id, itemId: { $in: itemIds } });
    if (owned.length !== itemIds.length)
      return res.status(400).json({ message: 'Every outfit piece must belong to your wardrobe.' });
    const categories = new Set(owned.map(row => row.data.category));
    if (!['Tops', 'Bottoms', 'Shoes'].every(category => categories.has(category)) ||
        (itemIds.length === 4 && !categories.has('Outerwear')))
      return res.status(400).json({ message: 'A look needs a top, bottom, shoes and optional outerwear.' });
    const outfit = await SavedOutfit.create({ owner: req.auth.id, name, itemIds });
    return res.status(201).json({ outfit });
  } catch (error) { next(error); }
};
