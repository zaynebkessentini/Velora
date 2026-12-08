const WardrobeItem = require('../Models/WardrobeItem');
const { generateOutfits } = require('../Services/outfitAI');

exports.outfits = async (req, res, next) => {
  try {
    const occasion = typeof req.body?.occasion === 'string' ? req.body.occasion.trim() : 'everyday';
    if (!occasion || occasion.length > 60) return res.status(400).json({ message: 'Occasion must be 1–60 characters.' });
    const rows = await WardrobeItem.find({ owner: req.auth.id }).sort({ createdAt: 1 }).limit(100);
    const items = rows.map(row => row.data);
    const result = await generateOutfits({ items, occasion });
    res.json(result);
  } catch (error) { next(error); }
};
