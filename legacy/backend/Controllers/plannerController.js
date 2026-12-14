const PlannedOutfit = require('../Models/PlannedOutfit');
const SavedOutfit = require('../Models/SavedOutfit');

function validDay(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === day;
}

exports.list = async (req, res, next) => {
  try {
    const plans = await PlannedOutfit.find({ owner: req.auth.id }).sort({ plannedFor: 1 }).limit(100);
    res.json({ plans });
  } catch (error) { next(error); }
};

exports.upsert = async (req, res, next) => {
  try {
    const { outfitId, plannedFor } = req.body || {};
    if (!validDay(plannedFor) || typeof outfitId !== 'string' || !/^[0-9a-f]{24}$/i.test(outfitId))
      return res.status(400).json({ message: 'Choose a saved look and valid date.' });
    if (!(await SavedOutfit.exists({ _id: outfitId, owner: req.auth.id })))
      return res.status(404).json({ message: 'Saved look not found.' });
    const plan = await PlannedOutfit.findOneAndUpdate(
      { owner: req.auth.id, plannedFor },
      { $set: { outfit: outfitId }, $setOnInsert: { owner: req.auth.id, plannedFor } },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ plan });
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    if (!validDay(req.params.day)) return res.status(400).json({ message: 'Invalid date.' });
    const result = await PlannedOutfit.deleteOne({ owner: req.auth.id, plannedFor: req.params.day });
    if (!result.deletedCount) return res.status(404).json({ message: 'Plan not found.' });
    res.status(204).end();
  } catch (error) { next(error); }
};
