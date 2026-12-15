const PartnerProduct = require('../Models/PartnerProduct');
const { product } = require('../validation');
function present(row) {
  return { ...row.data, id: String(row._id), status: row.status, ownerId: String(row.owner) };
}
const list = (filter) => async (req, res, next) => {
  try {
    const rows = await PartnerProduct.find(filter(req))
      .select('data owner status')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ products: rows.map(present) });
  } catch (e) {
    next(e);
  }
};
exports.mine = list((req) => ({ owner: req.auth.id }));
exports.shop = list(() => ({ status: 'approved' }));
exports.adminList = list(() => ({}));
exports.submit = async (req, res, next) => {
  try {
    const parsed = product.safeParse({ ...req.body, brand: req.auth.brand || req.auth.name });
    if (!parsed.success)
      return res
        .status(400)
        .json({ message: 'Check the product details, website and photo (up to 8 MB).' });
    const row = await PartnerProduct.create({ owner: req.auth.id, data: parsed.data });
    res.status(201).json({ product: present(row) });
  } catch (e) {
    next(e);
  }
};
exports.review = async (req, res, next) => {
  try {
    const { status } = req.body || {};
    if (!['approved', 'rejected'].includes(status))
      return res.status(400).json({ message: 'Invalid review status' });
    const row = await PartnerProduct.findByIdAndUpdate(
      req.params.id,
      { status, reviewedAt: new Date() },
      { new: true, runValidators: true },
    ).lean();
    if (!row) return res.status(404).json({ message: 'Product not found' });
    res.json({ product: present(row) });
  } catch (e) {
    next(e);
  }
};
