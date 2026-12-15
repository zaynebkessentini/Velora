require('dotenv').config();
const express = require('express'),
  cors = require('cors'),
  rateLimit = require('express-rate-limit'),
  connectDB = require('./Configuration/connectDB');
const authRoutes = require('./Routes/authRoutes'),
  wardrobeRoutes = require('./Routes/wardrobeRoutes'),
  dataRoutes = require('./Routes/dataRoutes'),
  aiRoutes = require('./Routes/aiRoutes'),
  partnerRoutes = require('./Routes/partnerRoutes');
const { notFound, errorHandler } = require('./Middleware/errorHandler');
const app = express();
const origins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((x) => x.trim())
  .filter(Boolean);
if (process.env.RENDER === 'true') app.set('trust proxy', 1);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origins.includes(origin)) return callback(null, true);
      return callback(Object.assign(new Error('Origin not allowed by CORS'), { status: 403 }));
    },
    credentials: true,
  }),
);
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.disable('x-powered-by');
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Please try again later.' },
});
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many AI requests. Please wait before trying again.' },
});
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Velora API' }));
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/wardrobe', wardrobeRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api/partner/products', partnerRoutes);
app.use(notFound);
app.use(errorHandler);
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.trim().length < 32 ||
    process.env.JWT_SECRET.startsWith('replace_')
  ) {
    console.error(
      'Startup failed: JWT_SECRET must be a private random value of at least 32 characters.',
    );
    process.exit(1);
  }
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`Velora API listening at http://localhost:${PORT}`));
    })
    .catch((e) => {
      console.error('Startup failed:', e.name);
      process.exit(1);
    });
}
module.exports = app;
