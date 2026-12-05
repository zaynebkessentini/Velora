const jwt = require('jsonwebtoken');
const User = require('../Models/User');

module.exports = async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({message: 'Authentication required.'});
  let claims;
  try {
    claims = jwt.verify(header.slice(7), process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({message: 'Invalid or expired session.'});
  }
  try {
    if (!claims.id || !/^[0-9a-f]{24}$/i.test(claims.id)) return res.status(401).json({message: 'Invalid session.'});
    const user = await User.findById(claims.id);
    if (!user) return res.status(401).json({message: 'Account not found.'});
    req.auth = { id: String(user._id) };
    req.currentUser = user;
    next();
  } catch (error) { next(error); }
};
