// Admin tools to manage personal accounts and shop (partner) accounts.
// Admin accounts themselves can never be listed, edited or deleted here.
const bcrypt = require('bcryptjs');
const User = require('../Models/User');
const WardrobeItem = require('../Models/WardrobeItem');
const UserData = require('../Models/UserData');
const PartnerProduct = require('../Models/PartnerProduct');
const publicUser = require('../Services/publicUser');
const { checkName, checkEmail, checkPassword, checkBrand } = require('../Services/validate');

const MANAGED = ['user', 'partner'];
const fail = (res, status, message) => res.status(status).json({ message });

// Checks the fields of a new or edited account. `partial` skips the fields that were not sent.
const checkFields = (body, accountType, partial) => {
  const has = (key) => !partial || body[key] !== undefined;
  if (has('name') && checkName(body.name)) return checkName(body.name);
  if (has('email') && checkEmail(body.email)) return checkEmail(body.email);
  if (body.password !== undefined && body.password !== '' && checkPassword(body.password))
    return checkPassword(body.password);
  if (!partial && checkPassword(body.password)) return checkPassword(body.password);
  if (body.plan !== undefined && !['free', 'premium'].includes(body.plan))
    return 'Plan must be free or premium';
  if (body.gender !== undefined && !['male', 'female'].includes(body.gender))
    return 'Gender must be male or female';
  if (accountType === 'partner' && has('brand') && checkBrand(body.brand)) return checkBrand(body.brand);
  if (body.sponsorTier !== undefined && ![0, 1, 2, 3].includes(Number(body.sponsorTier)))
    return 'Sponsor tier must be between 0 and 3';
  return null;
};

// Copies only the allowed fields, so an admin cannot create another admin by accident.
const pick = (body, accountType) => {
  const data = {};
  if (body.name !== undefined) data.name = body.name.trim();
  if (body.email !== undefined) data.email = body.email.trim().toLowerCase();
  if (body.gender !== undefined) data.gender = body.gender;
  if (accountType === 'user' && body.plan !== undefined) data.plan = body.plan;
  if (accountType === 'partner') {
    if (body.brand !== undefined) data.brand = body.brand.trim();
    if (body.sponsorTier !== undefined) data.sponsorTier = Number(body.sponsorTier);
  }
  return data;
};

// This is the code for listing accounts in the admin table, with search, role filter and pages.
// GET /api/admin/users?role=user|partner&search=&page=1&limit=10
exports.getUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const filter = { accountType: MANAGED.includes(req.query.role) ? req.query.role : { $in: MANAGED } };
    const search = String(req.query.search || '')
      .trim()
      .slice(0, 60);
    if (search) {
      const pattern = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: pattern }, { email: pattern }, { brand: pattern }];
    }
    const [rows, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(filter),
    ]);
    res.json({ users: rows.map(publicUser), page, pages: Math.ceil(total / limit), total });
  } catch (error) {
    next(error);
  }
};

// This is the code for an admin creating a personal account or a shop account.
// POST /api/admin/users
exports.postUser = async (req, res, next) => {
  try {
    const body = req.body || {};
    if (!MANAGED.includes(body.accountType)) return fail(res, 400, 'Account type must be user or partner');
    const problem = checkFields(body, body.accountType, false);
    if (problem) return fail(res, 400, problem);
    const data = pick(body, body.accountType);
    if (await User.exists({ email: data.email })) return fail(res, 409, 'Email already registered');
    const user = await User.create({
      ...data,
      accountType: body.accountType,
      passwordHash: await bcrypt.hash(body.password, 12),
      premiumSince: data.plan === 'premium' ? new Date() : undefined,
    });
    res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
};

// This is the code for an admin editing an account: name, email, plan, brand, sponsor tier or password.
// PUT /api/admin/users/:id
exports.putUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || !MANAGED.includes(user.accountType)) return fail(res, 404, 'Account not found');
    const body = req.body || {};
    const problem = checkFields(body, user.accountType, true);
    if (problem) return fail(res, 400, problem);
    const data = pick(body, user.accountType);
    if (data.email && data.email !== user.email && (await User.exists({ email: data.email })))
      return fail(res, 409, 'Email already registered');
    if (data.plan === 'premium' && user.plan !== 'premium') data.premiumSince = new Date();
    if (data.plan === 'free') data.premiumSince = null;
    Object.assign(user, data);
    if (body.password) user.passwordHash = await bcrypt.hash(body.password, 12);
    await user.save();
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
};

// This is the code for an admin deleting an account together with its wardrobe, saved data and products.
// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || !MANAGED.includes(user.accountType)) return fail(res, 404, 'Account not found');
    await Promise.all([
      WardrobeItem.deleteMany({ owner: user._id }),
      UserData.deleteMany({ owner: user._id }),
      PartnerProduct.deleteMany({ owner: user._id }),
    ]);
    await user.deleteOne();
    res.json({ msg: 'delete done', id: req.params.id });
  } catch (error) {
    next(error);
  }
};
