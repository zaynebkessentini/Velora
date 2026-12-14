const ShoppingGap = require('../Models/ShoppingGap');
const categories = new Set(['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories']);

exports.list = async (req, res, next) => {
  try { res.json({ gaps: await ShoppingGap.find({ owner: req.auth.id }).sort({ createdAt: -1 }).limit(100) }); }
  catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const category = req.body?.category;
    if (!name || name.length > 80 || !categories.has(category))
      return res.status(400).json({ message: 'Enter a name and category.' });
    if (await ShoppingGap.countDocuments({ owner: req.auth.id }) >= 100)
      return res.status(400).json({ message: 'Shopping list is full.' });
    res.status(201).json({ gap: await ShoppingGap.create({ owner: req.auth.id, name, category }) });
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    if (!/^[0-9a-f]{24}$/i.test(req.params.id)) return res.status(400).json({ message: 'Invalid item.' });
    const result = await ShoppingGap.deleteOne({ _id: req.params.id, owner: req.auth.id });
    if (!result.deletedCount) return res.status(404).json({ message: 'Item not found.' });
    res.status(204).end();
  } catch (error) { next(error); }
};
