const User = require('../Models/User'),
  WardrobeItem = require('../Models/WardrobeItem'),
  { generate } = require('../Services/aiService');
const day = () => new Date().toISOString().slice(0, 10);
function parseJSON(text) {
  const clean = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  return JSON.parse(clean);
}

const limit = Number(process.env.AI_DAILY_FREE_LIMIT || 1);
if (!Number.isSafeInteger(limit) || limit < 1) throw Error('Invalid AI_DAILY_FREE_LIMIT');
exports.status = (req, res) =>
  res.json({
    configured: { gemini: !!process.env.GEMINI_API_KEY, grok: !!process.env.GROK_API_KEY },
    primary: 'Gemini',
    fallback: 'Grok',
    freeDailyLimit: limit,
  });

// The day transition and increment share a single conditional document write.
async function reserve(id, today) {
  return User.findOneAndUpdate(
    {
      _id: id,
      plan: 'free',
      $or: [{ 'aiUsage.day': { $ne: today } }, { 'aiUsage.count': { $lt: limit } }],
    },
    [
      {
        $set: {
          aiUsage: {
            day: today,
            count: {
              $cond: [{ $eq: ['$aiUsage.day', today] }, { $add: ['$aiUsage.count', 1] }, 1],
            },
          },
        },
      },
    ],
    { new: true },
  )
    .select('aiUsage')
    .lean();
}
const run = (operation) => async (req, res, next) => {
  const user = req.auth,
    today = day();
  let ticket;
  try {
    const request = req.body?.request ?? 'Create a versatile outfit for today';
    if (typeof request !== 'string' || request.length > 1200)
      return res.status(400).json({ message: 'Enter up to 1200 characters.' });
    const rows = await WardrobeItem.find({ owner: user.id })
      .select(
        'data.id data.name data.category data.color data.style data.season data.formality -_id',
      )
      .lean();
    if (!rows.length)
      return res.status(400).json({ message: 'Add clothing before using the stylist.' });
    if (user.plan !== 'premium') {
      ticket = await reserve(user.id, today);
      if (!ticket)
        return res
          .status(429)
          .json({
            message: 'Daily AI limit reached. Premium is unlimited.',
            upgradeRequired: true,
            remaining: 0,
          });
    }
    const result = await operation(
      rows.map((x) => x.data),
      request,
    );
    res.json({
      ...result,
      remaining: ticket ? limit - ticket.aiUsage.count : null,
      plan: user.plan,
    });
  } catch (error) {
    if (ticket) {
      try {
        await User.updateOne(
          { _id: user.id, 'aiUsage.day': today, 'aiUsage.count': { $gt: 0 } },
          { $inc: { 'aiUsage.count': -1 } },
        );
      } catch (dbError) {
        return next(dbError);
      }
    }
    if (error.name.startsWith('Mongo')) return next(error);
    res.status(502).json({ message: 'Stylist unavailable. Please try again later.' });
  }
};
exports.generate = run(async (items, reqText) => {
  const prompt = `You are Velora's expert fashion stylist. Use ONLY the provided wardrobe items. Never invent item IDs. Create a complete but sensible outfit matching the request. Slot categories: top=Tops or Knitwear; bottom=Bottoms; outerwear=Outerwear; shoes=Shoes; bag=an Accessories item whose name indicates a bag; accessory=other Accessories. Return JSON only in this exact shape: {"slots":{"top":"item id or empty","bottom":"item id or empty","outerwear":"item id or empty","shoes":"item id or empty","bag":"item id or empty","accessory":"item id or empty"},"analysis":"2-4 concise sentences explaining colour harmony, silhouette, occasion suitability and any compromise."}. Request: ${reqText}. Wardrobe items: ${JSON.stringify(items.map((i) => ({ id: String(i.id), name: i.name, category: i.category, color: i.color, style: i.style, season: i.season, formality: i.formality })))}`;
  const result = await generate(prompt);
  const parsed = parseJSON(result.text);
  const slots = {};
  const byId = new Map(items.map((i) => [String(i.id), i]));
  const allowed = {
    top: ['Tops', 'Knitwear'],
    bottom: ['Bottoms'],
    outerwear: ['Outerwear'],
    shoes: ['Shoes'],
    bag: ['Accessories'],
    accessory: ['Accessories'],
  };
  for (const k of Object.keys(allowed)) {
    const id = String(parsed.slots?.[k] || '');
    const item = byId.get(id);
    const name = String(item?.name || '').toLowerCase();
    const categoryOK =
      item &&
      allowed[k].includes(item.category) &&
      (k !== 'bag' || /bag|tote|backpack|purse/i.test(name)) &&
      (k !== 'accessory' || !/bag|tote|backpack|purse/i.test(name));
    slots[k] = categoryOK ? id : '';
  }

  if (
    !Object.values(slots).some(Boolean) ||
    typeof parsed.analysis !== 'string' ||
    !parsed.analysis.trim()
  )
    throw Error('Invalid outfit');
  return { provider: result.provider, slots, analysis: parsed.analysis };
});
exports.gaps = run(async (items) => {
  const prompt = `You are a wardrobe analyst. Review this wardrobe and return JSON only: {"analysis":"short analysis","gaps":["specific missing versatile item","..."]}. Do not claim products are in stock or invent brands. Wardrobe: ${JSON.stringify(items.map((i) => ({ name: i.name, category: i.category, color: i.color, style: i.style })))}`;
  const result = await generate(prompt);
  const { analysis, gaps } = parseJSON(result.text);
  if (
    typeof analysis !== 'string' ||
    !Array.isArray(gaps) ||
    !gaps.every((x) => typeof x === 'string')
  )
    throw Error('Invalid gaps');
  return { analysis, gaps, provider: result.provider };
});
