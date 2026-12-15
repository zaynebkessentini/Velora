module.exports =
  (...roles) =>
  (req, res, next) =>
    roles.includes(req.auth.accountType)
      ? next()
      : res.status(403).json({ message: 'You are not allowed to perform this action' });
