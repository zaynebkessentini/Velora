// Role check. Use after isAuth.
const isAutho = (allowedRoles) => (req, res, next) => {
  if (req.auth && allowedRoles.includes(req.auth.accountType)) return next();
  res.status(403).json({ msg: 'Access forbidden', message: 'You are not allowed to perform this action' });
};

module.exports = isAutho;
