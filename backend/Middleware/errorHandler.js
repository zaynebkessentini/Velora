exports.notFound = (req, res) =>
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
exports.errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.name === 'ValidationError') return res.status(400).json({ message: 'Validation failed' });
  if (err.code === 11000)
    return res.status(409).json({ message: 'A record with this value already exists' });
  if (err.name === 'CastError')
    return res.status(400).json({ message: 'Invalid resource identifier' });
  console.error(err.name, err.status || 500);
  res
    .status(err.status || 500)
    .json({
      message:
        process.env.NODE_ENV === 'production'
          ? 'An unexpected server error occurred'
          : err.message || 'Server error',
    });
};
