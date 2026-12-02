const PartnerProduct = require('../Models/PartnerProduct');
const categories = new Set(['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories']);

exports.mine = async (req, res, next) => {
  try { res.json({ products: await PartnerProduct.find({ owner: req.auth.id }).sort({ createdAt: -1 }).limit(100) }); }
  catch (error) { next(error); }
};

exports.submit = async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const category = req.body?.category;
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (name.length < 2 || name.length > 120 || !categories.has(category))
      return res.status(400).json({ message: 'Enter a product name and category.' });
    if (url && (url.length > 2048 || !/^https?:\/\//i.test(url)))
      return res.status(400).json({ message: 'Product URL must use HTTP or HTTPS.' });
    if (await PartnerProduct.countDocuments({ owner: req.auth.id }) >= 100)
      return res.status(400).json({ message: 'Product submission limit reached.' });
    const product = await PartnerProduct.create({ owner: req.auth.id, name, category, brand: req.currentUser.brand, url, status: 'pending' });
    res.status(201).json({ product });
  } catch (error) { next(error); }
};
