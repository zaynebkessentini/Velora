// Sign up, sign in and the current account. Passwords are hashed with bcrypt.
const bcrypt = require('bcryptjs'),
  { tokenFor } = require('../Middleware/isAuth'),
  User = require('../Models/User');
const publicUser = require('../Services/publicUser');
const { checkName, checkEmail, checkPassword, checkBrand } = require('../Services/validate');
// This is the controller for creating a new account (personal or shop). It checks the form, hashes the password and returns a JWT. New accounts always start on the free plan.
exports.signUp = async (req, res, next) => {
  try {
    const { name, email, password, accountType = 'user', gender = 'male', brand = '' } = req.body || {};
    const problem =
      checkName(name) ||
      checkEmail(email) ||
      checkPassword(password) ||
      (['user', 'partner'].includes(accountType) ? null : 'Invalid account type') ||
      (accountType === 'partner' ? checkBrand(brand) : null);
    if (problem) return res.status(400).json({ message: problem });
    const normalized = email.trim().toLowerCase();
    if (await User.findOne({ email: normalized }))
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
// This is the controller for signing in. It compares the password with the saved hash and returns a JWT.
exports.signIn = async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const u = await User.findOne({ email }).select('+passwordHash');
    if (!u || !(await bcrypt.compare(password, u.passwordHash)))
      return res.status(401).json({ message: 'Email or password is incorrect' });
    res.json({ token: tokenFor(u), user: publicUser(u) });
  } catch (e) {
    next(e);
  }
};
// This is the controller that returns the signed-in account (used to restore the session when the page reloads).
exports.getMe = async (req, res, next) => {
  try {
    const u = await User.findById(req.auth.id);
    if (!u) return res.status(404).json({ message: 'Account not found' });
    res.json({ user: publicUser(u) });
  } catch (e) {
    next(e);
  }
};
