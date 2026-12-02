const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../Models/User');

const publicUser = user => ({id: String(user._id), name: user.name, email: user.email, role: user.role, brand: user.brand || ''});

exports.signup = async (req, res, next) => {
  try {
    const {name, email, password, accountType = 'user', brand = ''} = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80)
      return res.status(400).json({message: 'Name must be 2–80 characters.'});
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return res.status(400).json({message: 'Enter a valid email address.'});
    if (typeof password !== 'string' || password.length < 8 || password.length > 128)
      return res.status(400).json({message: 'Password must be 8–128 characters.'});
    if (!['user', 'partner'].includes(accountType))
      return res.status(400).json({message: 'Invalid account type.'});
    if (accountType === 'partner' && (typeof brand !== 'string' || !brand.trim() || brand.trim().length > 100))
      return res.status(400).json({message: 'Enter a brand name (up to 100 characters).'});

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({email: normalizedEmail}))
      return res.status(409).json({message: 'Email already registered.'});

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12),
      role: accountType,
      brand: accountType === 'partner' ? brand.trim() : ''
    });
    return res.status(201).json({user: publicUser(user)});
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({message: 'Email already registered.'});
    next(error);
  }
};

exports.publicUser = publicUser;

exports.login = async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !password) return res.status(400).json({message: 'Email and password are required.'});
    const user = await User.findOne({email}).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return res.status(401).json({message: 'Email or password is incorrect.'});
    const token = jwt.sign({id: String(user._id)}, process.env.JWT_SECRET, {expiresIn: '2h'});
    return res.json({token, user: publicUser(user)});
  } catch (error) { next(error); }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.id);
    if (!user) return res.status(401).json({message: 'Account not found.'});
    return res.json({user: publicUser(user)});
  } catch (error) { next(error); }
};
