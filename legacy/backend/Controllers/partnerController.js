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

exports.shop = async (_req, res, next) => {
  try { res.json({ products: await PartnerProduct.find({ status: 'approved' }).sort({ reviewedAt: -1 }).limit(100) }); }
  catch (error) { next(error); }
};

exports.adminList = async (_req, res, next) => {
  try { res.json({ products: await PartnerProduct.find().sort({ createdAt: -1 }).limit(100) }); }
  catch (error) { next(error); }
};

exports.review = async (req, res, next) => {
  try {
    if (!/^[0-9a-f]{24}$/i.test(req.params.id)) return res.status(400).json({ message: 'Invalid product.' });
    if (!['approved', 'rejected'].includes(req.body?.status))
      return res.status(400).json({ message: 'Choose approve or reject.' });
    const product = await PartnerProduct.findOneAndUpdate(
      { _id: req.params.id, status: 'pending' },
      { $set: { status: req.body.status, reviewedAt: new Date() } },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ message: 'Pending product not found.' });
    res.json({ product });
  } catch (error) { next(error); }
};
