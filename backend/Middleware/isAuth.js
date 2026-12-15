const jwt = require('jsonwebtoken');
const User = require('../Models/User');
const options = { issuer: 'velora-api', audience: 'velora-web' };
module.exports = async function (req, res, next) {
  let claims;
  try {
    const token = /^Bearer (\S+)$/i.exec(req.headers.authorization || '')?.[1];
    claims = jwt.verify(token, process.env.JWT_SECRET, {
      ...options,
      algorithms: ['HS256'],
      maxAge: '1h',
    });
    if (!/^[a-f0-9]{24}$/.test(claims.sub) || !Number.isInteger(claims.exp)) throw Error();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
  try {
    const user = await User.findById(claims.sub)
      .select('name email accountType gender brand plan wardrobeInitialized')
      .lean();
    if (!user) return res.status(401).json({ message: 'Account unavailable' });
    req.auth = { ...user, id: claims.sub };
    next();
  } catch (e) {
    next(e);
  }
};
module.exports.tokenFor = (u) =>
  jwt.sign({accountType:u.accountType}, process.env.JWT_SECRET, {
    ...options,
    subject: String(u._id),
    algorithm: 'HS256',
    expiresIn: '1h',
  });
