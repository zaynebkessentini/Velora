const WardrobeItem = require('../Models/WardrobeItem');
const { generateOutfits } = require('../Services/outfitAI');
const { analyzeWardrobe } = require('../Services/wardrobeGaps');
const { reserveRemoteRequest } = require('../Services/aiUsage');

exports.outfits = async (req, res, next) => {
  try {
    const occasion = typeof req.body?.occasion === 'string' ? req.body.occasion.trim() : 'everyday';
    if (!occasion || occasion.length > 60) return res.status(400).json({ message: 'Occasion must be 1–60 characters.' });
    const rows = await WardrobeItem.find({ owner: req.auth.id }).sort({ createdAt: 1 }).limit(100);
    const items = rows.map(row => row.data);
    const result = await generateOutfits({ items, occasion }, process.env, () => reserveRemoteRequest(req.auth.id));
    res.json(result);
  } catch (error) { next(error); }
};

exports.gaps = async (req, res, next) => {
  try {
    const rows = await WardrobeItem.find({ owner: req.auth.id }).limit(100);
    res.json(analyzeWardrobe(rows.map(row => row.data)));
  } catch (error) { next(error); }
};
