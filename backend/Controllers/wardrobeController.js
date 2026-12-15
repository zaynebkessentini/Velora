const WardrobeItem = require('../Models/WardrobeItem'),
  User = require('../Models/User');
const { item: itemSchema } = require('../validation');
const cleanItem = (item) => itemSchema.safeParse(item).data;
exports.list = async (req, res, next) => {
  try {
    const rows = await WardrobeItem.find({ owner: req.auth.id })
      .sort({ createdAt: 1 })
      .select('data')
      .lean();
    const u = req.auth;
    res.json({ items: rows.map((x) => x.data), initialized: !!u?.wardrobeInitialized });
  } catch (e) {
    next(e);
  }
};
exports.getOne = async (req, res, next) => {
  try {
    const row = await WardrobeItem.findOne({ owner: req.auth.id, itemId: req.params.itemId });
    if (!row) return res.status(404).json({ message: 'Wardrobe item not found' });
    res.json({ item: row.data });
  } catch (e) {
    next(e);
  }
};
exports.create = async (req, res, next) => {
  try {
    const item = cleanItem(req.body?.item);
    if (!item) return res.status(400).json({ message: 'A wardrobe item with an id is required' });
    const row = await WardrobeItem.create({
      owner: req.auth.id,
      itemId: String(item.id),
      data: item,
    });
    await User.findByIdAndUpdate(req.auth.id, { wardrobeInitialized: true });
    res.status(201).json({ item: row.data });
  } catch (e) {
    next(e);
  }
};
exports.update = async (req, res, next) => {
  try {
    const patch = req.body?.item;
    if (!patch || typeof patch !== 'object' || Array.isArray(patch))
      return res.status(400).json({ message: 'item must be an object' });
    const row = await WardrobeItem.findOne({ owner: req.auth.id, itemId: req.params.itemId });
    if (!row) return res.status(404).json({ message: 'Wardrobe item not found' });
    const updated = cleanItem({ ...row.data, ...patch, id: row.data.id });
    if (!updated) return res.status(400).json({ message: 'Invalid wardrobe item' });
    row.data = updated;
    await row.save();
    res.json({ item: updated });
  } catch (e) {
    next(e);
  }
};
exports.remove = async (req, res, next) => {
  try {
    const row = await WardrobeItem.findOneAndDelete({
      owner: req.auth.id,
      itemId: req.params.itemId,
    });
    if (!row) return res.status(404).json({ message: 'Wardrobe item not found' });
    res.json({ deleted: true, id: req.params.itemId });
  } catch (e) {
    next(e);
  }
};
exports.replace = async (req, res, next) => {
  try {
    if (!Array.isArray(req.body?.items))
      return res.status(400).json({ message: 'items must be an array' });
    const items = req.body.items.map(cleanItem);
    if (items.length > 5000 || items.some((x) => !x))
      return res.status(400).json({ message: 'Invalid wardrobe item or too many items' });
    const ids = items.map((x) => String(x?.id ?? ''));
    if (ids.some((x) => !x) || new Set(ids).size !== ids.length)
      return res.status(400).json({ message: 'Every item must have a unique id' });
    const owner = req.auth.id;
    // Write replacements before pruning stale items so validation failures cannot empty a wardrobe.
    if (items.length)
      await WardrobeItem.bulkWrite(
        items.map((data) => ({
          updateOne: {
            filter: { owner, itemId: String(data.id) },
            update: { $set: { data } },
            upsert: true,
          },
        })),
      );
    await WardrobeItem.deleteMany({ owner, itemId: { $nin: ids } });
    await User.findByIdAndUpdate(owner, { wardrobeInitialized: true });
    res.json({ items, initialized: true });
  } catch (e) {
    next(e);
  }
};
