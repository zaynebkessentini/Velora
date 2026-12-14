function createRateLimit({ max = 120, windowMs = 60_000, now = Date.now } = {}) {
  const visits = new Map();
  return (req, res, next) => {
    const time = now();
    if (visits.size > 5000) for (const [key, value] of visits) if (value.resetAt <= time) visits.delete(key);
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    let visit = visits.get(key);
    if (!visit || visit.resetAt <= time) {
      visit = { count: 0, resetAt: time + windowMs };
      visits.set(key, visit);
    }
    visit.count += 1;
    if (visit.count > max) {
      res.set('Retry-After', String(Math.max(1, Math.ceil((visit.resetAt - time) / 1000))));
      return res.status(429).json({ message: 'Too many requests. Please try again shortly.' });
    }
    next();
  };
}

module.exports = { createRateLimit };
