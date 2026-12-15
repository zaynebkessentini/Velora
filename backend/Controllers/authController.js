const bcrypt = require('bcryptjs'),
  User = require('../Models/User');
const publicUser = (u) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  accountType: u.accountType,
  gender: u.gender,
  brand: u.brand,
  plan: u.plan,
  wardrobeInitialized: u.wardrobeInitialized,
});
const { tokenFor } = require('../Middleware/isAuth');
exports.signup = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      accountType = 'user',
      gender = 'male',
      brand = '',
    } = req.body || {};
    if (!['male', 'female'].includes(gender) || typeof brand !== 'string' || brand.length > 100)
      return res.status(400).json({ message: 'Invalid profile' });
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80)
      return res.status(400).json({ message: 'Name must contain between 2 and 80 characters' });
    if (
      typeof email !== 'string' ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    )
      return res.status(400).json({ message: 'A valid email address is required' });
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72)
      return res
        .status(400)
        .json({ message: 'Password must contain at least 8 characters and at most 72 bytes' });
    if (!['user', 'partner'].includes(accountType))
      return res.status(400).json({ message: 'Invalid account type' });
    if (accountType === 'partner' && !String(brand || '').trim())
      return res.status(400).json({ message: 'Brand name is required for partner accounts' });
    if (accountType === 'partner' && String(brand).trim().length > 100)
      return res.status(400).json({ message: 'Brand name is too long' });
    const normalized = email.trim().toLowerCase();
    if (await User.exists({ email: normalized }))
      return res.status(409).json({ message: 'Email already registered' });
    const u = await User.create({
      name: name.trim(),
      email: normalized,
      passwordHash: await bcrypt.hash(password, 12),
      accountType,
      gender: gender === 'female' ? 'female' : 'male',
      brand: accountType === 'partner' ? String(brand || '').trim() : '',
    });
    res.status(201).json({ token: tokenFor(u), user: publicUser(u) });
  } catch (e) {
    next(e);
  }
};
exports.login = async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || email.length > 254 || !password || password.length > 128)
      return res.status(400).json({ message: 'Email and password are required' });
    const u = await User.findOne({ email }).select('+passwordHash');
    if (!u || !(await bcrypt.compare(password, u.passwordHash)))
      return res.status(401).json({ message: 'Email or password is incorrect' });
    res.json({ token: tokenFor(u), user: publicUser(u) });
  } catch (e) {
    next(e);
  }
};
exports.me = (req, res) => res.json({ user: publicUser(req.auth) });
