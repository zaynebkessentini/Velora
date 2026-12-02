const User = require('../Models/User');

module.exports = (...roles) => async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.id);
    if (!user) return res.status(401).json({ message: 'Account not found.' });
    if (!roles.includes(user.role)) return res.status(403).json({ message: 'This account cannot perform that action.' });
    req.currentUser = user;
    next();
  } catch (error) { next(error); }
};
