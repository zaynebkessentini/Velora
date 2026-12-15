// Brand partner submissions and admin moderation.
const PartnerProduct = require('../Models/PartnerProduct');
// Shape sent to the client for every partner product.
const User = require('../Models/User');
const toProduct = (r) => ({ ...r.data, id: String(r._id), status: r.status, ownerId: String(r.owner) });
// This is the controller that lists the products a shop submitted, with their review status.
exports.getMyProducts = async (req, res, next) => {
  try {
    const rows = await PartnerProduct.find({ owner: req.auth.id }).sort({ createdAt: -1 }).lean();
    res.json({ products: rows.map(toProduct) });
  } catch (e) {
    next(e);
  }
};
// This is the controller for the public Shop the gaps page. It returns approved products only, with the highest sponsor package first.
exports.getShopProducts = async (req, res, next) => {
  try {
    const rows = await PartnerProduct.find({ status: 'approved' }).sort({ createdAt: -1 }).lean();
    // Higher sponsor packages are listed first.
    const sponsors = await User.find({ sponsorTier: { $gt: 0 } }).select('sponsorTier');
    const tiers = new Map(sponsors.map((u) => [String(u._id), u.sponsorTier]));
    const products = rows.map((r) => ({ ...toProduct(r), sponsorTier: tiers.get(String(r.owner)) || 0 }));
    res.json({ products: products.sort((a, b) => b.sponsorTier - a.sponsorTier) });
  } catch (e) {
    next(e);
  }
};
// This is the controller for a shop submitting a new product. It starts as pending until an admin reviews it.
exports.postProduct = async (req, res, next) => {
  try {
    const data = { ...req.body, brand: req.auth.brand || req.auth.name };
    delete data.status;
    if (typeof data.name !== 'string' || data.name.trim().length < 2 || data.name.trim().length > 120)
      return res.status(400).json({ message: 'Product name must contain between 2 and 120 characters' });
    if (typeof data.brand !== 'string' || !data.brand.trim() || data.brand.length > 100)
      return res.status(400).json({ message: 'A valid brand name is required' });
    if (
      typeof data.image !== 'string' ||
      !data.image.startsWith('data:image/') ||
      data.image.length > 11_000_000
    )
      return res.status(400).json({ message: 'A valid product image under 8 MB is required' });
    if (data.url && (!/^https?:\/\//i.test(data.url) || data.url.length > 2048))
      return res.status(400).json({ message: 'Product URL must be a valid HTTP or HTTPS URL' });
    const row = await PartnerProduct.create({ owner: req.auth.id, data, status: 'pending' });
    res.status(201).json({ product: toProduct(row) });
  } catch (e) {
    next(e);
  }
};
// This is the controller that gives the admin every submitted product for the review desk.
exports.getAllProducts = async (req, res, next) => {
  try {
    const rows = await PartnerProduct.find().sort({ createdAt: -1 }).lean();
    res.json({ products: rows.map(toProduct) });
  } catch (e) {
    next(e);
  }
};
// This is the controller for the admin approving or rejecting a product.
exports.putProductStatus = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['approved', 'rejected'].includes(status))
      return res.status(400).json({ message: 'Invalid review status' });
    const row = await PartnerProduct.findByIdAndUpdate(
      req.params.id,
      { status, reviewedAt: new Date() },
      { new: true },
    );
    if (!row) return res.status(404).json({ message: 'Product not found' });
    res.json({ product: toProduct(row) });
  } catch (e) {
    next(e);
  }
};
