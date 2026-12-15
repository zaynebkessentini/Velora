require('dotenv').config();
const express = require('express'),
  cors = require('cors'),
  rateLimit = require('express-rate-limit'),
  connectDB = require('./Configuration/connectDB'),
  User = require('./Models/User'),
  bcrypt = require('bcryptjs');
const authRoutes = require('./Routes/authRoutes'),
  wardrobeRoutes = require('./Routes/wardrobeRoutes'),
  dataRoutes = require('./Routes/dataRoutes'),
  aiRoutes = require('./Routes/aiRoutes'),
  partnerRoutes = require('./Routes/partnerRoutes'),
  adminRoutes = require('./Routes/adminRoutes'),
  subscriptionRoutes = require('./Routes/subscriptionRoutes');
const { notFound, errorHandler } = require('./Middleware/errorHandler');
const app = express();
const origins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((x) => x.trim())
  .filter(Boolean);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origins.includes(origin)) return callback(null, true);
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true,
  }),
);
if (process.env.RENDER === 'true') app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});
app.use('/api/auth', express.json({ limit: '16kb' }));
app.use(express.json({ limit: '12mb' }));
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
  skip: (req) => req.method === 'GET',
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many AI requests. Please wait before trying again.' },
});
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'VELORA API' }));
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/wardrobe', wardrobeRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api/partner/products', partnerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/subscription', authLimiter, subscriptionRoutes);
app.use(notFound);
app.use(errorHandler);
async function seedDemo() {
  if (process.env.NODE_ENV === 'production' || process.env.SEED_DEMO_ACCOUNTS !== 'true') return;
  if (!process.env.DEMO_ACCOUNT_PASSWORD) throw Error('Demo password required');
  const demos = [
    { name: 'H', email: 'h@gmail.com', accountType: 'user', gender: 'male' },
    { name: 'F', email: 'f@gmail.com', accountType: 'user', gender: 'female' },
    { name: 'B', email: 'partner@gmail.com', accountType: 'partner', brand: 'B' },
    { name: 'A', email: 'admin@gmail.com', accountType: 'admin' },
  ];
  for (const d of demos) {
    const found = await User.findOne({ email: d.email });
    if (!found)
      await User.create({
        ...d,
        passwordHash: await bcrypt.hash(process.env.DEMO_ACCOUNT_PASSWORD, 12),
      });
  }
}
if (require.main === module) {
  const PORT = process.env.PORT || 5000;
  if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32 ||
    process.env.JWT_SECRET.startsWith('replace_')
  ) {
    console.error('Startup failed: JWT_SECRET must be a private random value of at least 32 characters.');
    process.exit(1);
  }
  connectDB()
    .then(async () => {
      await seedDemo();
      app.listen(PORT, () => console.log(`VELORA API listening at http://localhost:${PORT}`));
    })
    .catch((e) => {
      console.error('Startup failed:', e.name);
      process.exit(1);
    });
}
module.exports = app;
