function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request body is too large.' });
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error)
    return res.status(400).json({ message: 'Request body must be valid JSON.' });
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status >= 500) console.error('Request failed:', error.message);
  return res.status(status).json({ message: status >= 500 ? 'An unexpected server error occurred.' : error.message });
}

module.exports = { errorHandler };
