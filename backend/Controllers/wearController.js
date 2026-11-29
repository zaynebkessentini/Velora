const SavedOutfit = require('../Models/SavedOutfit');
const WearEntry = require('../Models/WearEntry');

exports.list = async (req, res, next) => {
  try {
    const entries = await WearEntry.find({ owner: req.auth.id }).sort({ wornOn: -1, createdAt: -1 }).limit(100);
    return res.json({ entries });
  } catch (error) { next(error); }
};

exports.create = async (req, res, next) => {
  try {
    const outfitId = typeof req.body?.outfitId === 'string' ? req.body.outfitId : '';
    const wornOn = typeof req.body?.wornOn === 'string' ? req.body.wornOn : '';
    const date = new Date(`${wornOn}T00:00:00Z`);
    if (!/^[0-9a-f]{24}$/i.test(outfitId) || !/^\d{4}-\d{2}-\d{2}$/.test(wornOn) ||
        Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== wornOn)
      return res.status(400).json({ message: 'Choose a saved look and a valid date.' });
    if (!(await SavedOutfit.exists({ _id: outfitId, owner: req.auth.id })))
      return res.status(404).json({ message: 'Saved look not found.' });
    const entry = await WearEntry.create({ owner: req.auth.id, outfit: outfitId, wornOn });
    return res.status(201).json({ entry });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'This look is already in your diary for that day.' });
    next(error);
  }
};
