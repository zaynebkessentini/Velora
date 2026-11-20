const bcrypt = require('bcryptjs');
const User = require('../Models/User');

const publicUser = user => ({id: String(user._id), name: user.name, email: user.email});

exports.signup = async (req, res, next) => {
  try {
    const {name, email, password} = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80)
      return res.status(400).json({message: 'Name must be 2–80 characters.'});
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      return res.status(400).json({message: 'Enter a valid email address.'});
    if (typeof password !== 'string' || password.length < 8 || password.length > 128)
      return res.status(400).json({message: 'Password must be 8–128 characters.'});

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({email: normalizedEmail}))
      return res.status(409).json({message: 'Email already registered.'});

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12)
    });
    return res.status(201).json({user: publicUser(user)});
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({message: 'Email already registered.'});
    next(error);
  }
};

exports.publicUser = publicUser;
