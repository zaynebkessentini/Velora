const User = require('../Models/User'),
  WardrobeItem = require('../Models/WardrobeItem'),
  { generate, analyzeImage, providerOrder } = require('../Services/aiService');
const day = () => new Date().toISOString().slice(0, 10);
function weatherFit(item, season) {
  if (!season || season === 'Any season') return 1;
  const seasons = (item.season || []).map((x) => String(x).toLowerCase());
  const map = {
    Outerwear: { Spring: 1, Summer: -2, Autumn: 2, Winter: 2 },
    Knitwear: { Spring: 0, Summer: -2, Autumn: 1, Winter: 2 },
    Tops: { Spring: 1, Summer: 2, Autumn: 1, Winter: -1 },
    Bottoms: { Spring: 1, Summer: 1, Autumn: 1, Winter: 0 },
    Shoes: { Spring: 1, Summer: 1, Autumn: 1, Winter: 0 },
    Accessories: { Spring: 1, Summer: 1, Autumn: 1, Winter: 1 },
  };
  const base = map[item.category]?.[season] ?? 0;
  if (
    seasons.length &&
    !seasons.includes('all season') &&
    !seasons.includes('all-season') &&
    !seasons.includes(season.toLowerCase())
  )
    return -2;
  return base;
}
function pairScore(a, b) {
  let n = 0;
  const ac = String(a.color || '').toLowerCase(),
    bc = String(b.color || '').toLowerCase();
  if (ac && ac === bc) n += 1;
  else if (
    ['white', 'ivory', 'sand', 'ecru', 'charcoal', 'navy', 'black', 'grey', 'brown'].includes(ac) ||
    ['white', 'ivory', 'sand', 'ecru', 'charcoal', 'navy', 'black', 'grey', 'brown'].includes(bc)
  )
    n += 2;
  else n += 3;
  if (a.formality != null && b.formality != null) n += Math.max(0, 3 - Math.abs(a.formality - b.formality));
  if (a.style?.some((tag) => b.style?.includes(tag))) n += 3;
  return n;
}
function parseJSON(text) {
  const clean = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  return JSON.parse(clean);
}
// This is the controller that tells the frontend which AI providers are configured and the free daily limit.
exports.status = (req, res) =>
  res.json({
    configured: { gemini: !!process.env.GEMINI_API_KEY, grok: !!process.env.GROK_API_KEY },
    order: providerOrder(),
    freeDailyLimit: Number(process.env.AI_DAILY_FREE_LIMIT || 1),
  });
// This is the controller for AI outfit generation. Free users get a daily limit, premium users are unlimited. The AI may only pick items from the user's own wardrobe.
exports.generate = async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.id);
    if (!user) return res.status(404).json({ message: 'Account not found' });
    const rows = await WardrobeItem.find({ owner: user._id }).select('-data.image');
    const items = rows.map((x) => x.toObject().data);
    if (!items.length)
      return res
        .status(400)
        .json({ message: 'Your wardrobe is empty. Add clothing before generating an AI outfit.' });
    const reqText = String(req.body?.request || 'Create a versatile outfit for today').slice(0, 1200);
    const season = reqText.match(/Season:\s*(Spring|Summer|Autumn|Winter)/i)?.[1] || 'Any season';
    const scoredItems = items.map((i) => ({ ...i, weatherFitScore: weatherFit(i, season) }));
    const prompt = `You are VELORA's expert fashion stylist. Use ONLY the provided wardrobe items. Never invent item IDs. Prioritise garments with better weatherFitScore for the requested season, then maximise colour harmony, shared style and similar formality. Avoid negative weather scores unless the user pins that garment. Create a complete but sensible outfit matching the request. Slot categories: top=Tops or Knitwear; bottom=Bottoms; outerwear=Outerwear; shoes=Shoes; bag=an Accessories item whose name indicates a bag; accessory=other Accessories. Return JSON only in this exact shape: {"slots":{"top":"item id or empty","bottom":"item id or empty","outerwear":"item id or empty","shoes":"item id or empty","bag":"item id or empty","accessory":"item id or empty"},"analysis":"2-4 concise sentences explaining colour harmony, silhouette, occasion suitability and weather suitability."}. Request: ${reqText}. Wardrobe items: ${JSON.stringify(scoredItems.map((i) => ({ id: String(i.id), name: i.name, category: i.category, color: i.color, style: i.style, season: i.season, formality: i.formality, weatherFitScore: i.weatherFitScore })))}`;
    const result = await generate(prompt);
    const parsed = parseJSON(result.text);
    const validIds = new Set(items.map((i) => String(i.id)));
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
      slots[k] = validIds.has(id) && categoryOK ? id : '';
    }
    const selected = Object.values(slots)
      .filter(Boolean)
      .map((id) => byId.get(id))
      .filter(Boolean);
    let pairTotal = 0,
      pairCount = 0;
    for (let i = 0; i < selected.length; i++)
      for (let j = i + 1; j < selected.length; j++) {
        pairTotal += pairScore(selected[i], selected[j]);
        pairCount++;
      }
    const weatherAverage = selected.length
      ? selected.reduce((sum, item) => sum + weatherFit(item, season), 0) / selected.length
      : 0;
    const compatibilityScore = pairCount ? Math.min(100, Math.round((pairTotal / pairCount / 10) * 100)) : 70;
    const weatherScore = Math.max(0, Math.min(100, Math.round(((weatherAverage + 2) / 4) * 100)));
    if (!selected.length) throw Error('Invalid AI outfit');
    const outfitScore = Math.round(compatibilityScore * 0.65 + weatherScore * 0.35);

    res.json({
      provider: result.provider,
      slots,
      analysis: String(parsed.analysis || 'A balanced look built from your wardrobe.'),
      outfitScore,
      compatibilityScore,
      weatherScore,
      weatherFitScores: Object.fromEntries(
        selected.map((item) => [String(item.id), weatherFit(item, season)]),
      ),
      remaining: req.remaining ?? null,
      plan: user.plan,
    });
  } catch (e) {
    next(Object.assign(e, { status: 502 }));
  }
};
// This is the controller for the wardrobe gap analysis: the AI reviews the wardrobe and lists missing pieces for Shop the gaps.
exports.gaps = async (req, res, next) => {
  try {
    const rows = await WardrobeItem.find({ owner: req.auth.id }).select('-data.image');
    const items = rows.map((x) => x.toObject().data);
    const prompt = `You are a wardrobe analyst. Review this wardrobe and return JSON only: {"analysis":"short analysis","gaps":["specific missing versatile item","..."]}. Do not claim products are in stock or invent brands. Wardrobe: ${JSON.stringify(items.map((i) => ({ name: i.name, category: i.category, color: i.color, style: i.style })))}`;
    const result = await generate(prompt);
    const { analysis, gaps } = parseJSON(result.text);
    if (typeof analysis !== 'string' || !Array.isArray(gaps) || !gaps.every((x) => typeof x === 'string'))
      throw Error('Invalid gap analysis');
    res.json({ analysis, gaps, remaining: req.remaining ?? null, provider: result.provider });
  } catch (e) {
    next(Object.assign(e, { status: 502 }));
  }
};

// This is the controller for Fit Check: the user sends an outfit photo and the AI returns a score, strengths and improvements. Free users get 3 per day, premium users are unlimited.
exports.styleCheck = async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.id);
    if (!user) return res.status(404).json({ message: 'Account not found' });
    if (user.accountType !== 'user')
      return res.status(403).json({ message: 'Style Check is available on personal accounts.' });

    const mimeType = String(req.body?.mimeType || '');
    const imageBase64 = String(req.body?.imageBase64 || '').replace(
      /^data:image\/(?:jpeg|png|webp);base64,/i,
      '',
    );
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
      return res.status(400).json({ message: 'Please upload a JPG, PNG or WebP photo.' });
    }
    if (!imageBase64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(imageBase64)) {
      return res.status(400).json({ message: 'A valid outfit photo is required.' });
    }
    if (Buffer.byteLength(imageBase64, 'base64') > 5 * 1024 * 1024) {
      return res.status(413).json({ message: 'Please use an image smaller than 5 MB.' });
    }

    const context = String(req.body?.context || '').slice(0, 500);
    const prompt = `You are VELORA's constructive personal fashion stylist. Analyse the uploaded outfit photograph. Be specific, kind, practical and honest. Do not infer protected traits, body size, health, identity or age. Evaluate only visible styling: colour harmony, fit/proportions as visually apparent, balance/layering, occasion versatility and weather suitability. Do not claim certainty where the image is unclear. ${context ? `User context: ${context}` : ''}\nReturn JSON only with this exact shape: {"score": number from 0 to 100, "summary": "2 concise sentences", "strengths": ["specific positive observation"], "improvements": ["specific issue or opportunity"], "suggestions": ["actionable change"], "categories": {"colour": number 0-100, "proportions": number 0-100, "coordination": number 0-100, "occasion": number 0-100, "weather": number 0-100}}. Give a balanced score, not an automatic high score. Include 2-4 points in each list where possible.`;

    const result = await analyzeImage({ prompt, imageBase64, mimeType });
    const parsed = parseJSON(result.text);
    if (!Number.isFinite(parsed.score)) throw Error('Invalid Fit Check');
    const clamp = (value) => Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
    const cleanList = (value) =>
      Array.isArray(value) ? value.slice(0, 5).map((x) => String(x).slice(0, 240)) : [];

    res.json({
      provider: result.provider,
      score: clamp(parsed.score),
      summary: String(parsed.summary || 'A considered look with a few opportunities to refine it.').slice(
        0,
        500,
      ),
      strengths: cleanList(parsed.strengths),
      improvements: cleanList(parsed.improvements),
      suggestions: cleanList(parsed.suggestions),
      categories: Object.fromEntries(
        ['colour', 'proportions', 'coordination', 'occasion', 'weather'].map((key) => [
          key,
          clamp(parsed.categories?.[key]),
        ]),
      ),
      remaining: req.remaining ?? null,
      plan: user.plan,
    });
  } catch (error) {
    next(Object.assign(error, { status: 502 }));
  }
};

// This is the controller that returns how many Fit Checks the user has left today.
exports.styleCheckStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.id);
    if (!user) return res.status(404).json({ message: 'Account not found' });
    const limit = Number(process.env.STYLE_CHECK_FREE_DAILY_LIMIT || 3);
    const used = user.styleCheckUsage?.day === day() ? user.styleCheckUsage.count || 0 : 0;
    res.json({
      plan: user.plan,
      limit: user.plan === 'premium' ? null : limit,
      remaining: user.plan === 'premium' ? null : Math.max(0, limit - used),
    });
  } catch (e) {
    next(e);
  }
};
