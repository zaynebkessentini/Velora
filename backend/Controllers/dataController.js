const UserData = require('../Models/UserData');
const { kinds } = require('../validation');
const allowedKinds = new Set(Object.keys(kinds));
exports.validateKind = (req, res, next) =>
  allowedKinds.has(req.params.kind)
    ? next()
    : res.status(400).json({ message: 'Unsupported user-data resource' });
exports.get = async (req, res, next) => {
  try {
    const row = await UserData.findOne({ owner: req.auth.id, kind: req.params.kind }).lean();
    res.json({ data: row?.data ?? null });
  } catch (e) {
    next(e);
  }
};
exports.put = async (req, res, next) => {
  try {
    const parsed = kinds[req.params.kind].safeParse(req.body?.data);
    if (!parsed.success) return res.status(400).json({ message: 'Invalid data for this resource' });
    const row = await UserData.findOneAndUpdate(
      { owner: req.auth.id, kind: req.params.kind },
      { owner: req.auth.id, kind: req.params.kind, data: parsed.data },
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true },
    ).lean();
    res.json({ data: row.data });
  } catch (e) {
    next(e);
  }
};

exports.tools = async (req, res, next) => {
  try {
    const rows = await UserData.find({
      owner: req.auth.id,
      kind: { $in: ['wearlog', 'outfits', 'planner', 'wishlist'] },
    })
      .select('kind data -_id')
      .lean();
    res.json(Object.fromEntries(rows.map((row) => [row.kind, row.data])));
  } catch (e) {
    next(e);
  }
};
