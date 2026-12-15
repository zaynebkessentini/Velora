// Demo data for the presentation. Run with: npm run seed
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./Configuration/connectDB');
const User = require('./Models/User');
const WardrobeItem = require('./Models/WardrobeItem');
const PartnerProduct = require('./Models/PartnerProduct');

const PASSWORD = process.env.DEMO_ACCOUNT_PASSWORD;
if (!PASSWORD || process.env.NODE_ENV === 'production')
  throw Error('Only seed a development database with a private demo password');
const BRAND = '7weyji';
const ACCOUNTS = [
  { email: 'a@gmail.com', name: 'A', accountType: 'user', plan: 'premium' },
  { email: 'b@gmail.com', name: 'B', accountType: 'user', plan: 'free' },
  // sponsorTier 3 is the highest package (399 TND).
  { email: 'c@gmail.com', name: BRAND, accountType: 'partner', plan: 'free', brand: BRAND, sponsorTier: 3 },
];
const EDITIONS = [
  { label: 'Essential', extra: 0 },
  { label: 'Signature', extra: 30 },
  { label: 'Studio', extra: 55 },
  { label: 'Limited', extra: 90 },
];
const BASE_PRICE = { Tops: 59, Bottoms: 99, Knitwear: 119, Outerwear: 219, Shoes: 179, Accessories: 39 };

// 100 products built from the 30 photos in the frontend, so every photo matches its name.
const buildProducts = (items) =>
  Array.from({ length: 100 }, (_, i) => {
    const item = items[i % items.length];
    const edition = EDITIONS[Math.floor(i / items.length)];
    return {
      seeded: true,
      brand: BRAND,
      name: `${edition.label} ${item.name}`,
      category: item.category,
      color: item.color,
      image: item.image,
      price: `${BASE_PRICE[item.category] + edition.extra} TND`,
      description: `${BRAND} ${edition.label.toLowerCase()} edition in ${item.color}.`,
      url: '',
    };
  });

const seed = async () => {
  const { initialItems } = await import('../frontend/src/data/items.js');
  await connectDB();
  const passwordHash = await bcrypt.hash(PASSWORD, 12);

  for (const account of ACCOUNTS) {
    const user = await User.findOneAndUpdate(
      { email: account.email },
      {
        brand: '',
        sponsorTier: 0,
        gender: 'male',
        ...account,
        passwordHash,
        premiumSince: account.plan === 'premium' ? new Date() : null,
        aiUsage: { day: '', count: 0 },
        styleCheckUsage: { day: '', count: 0 },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );

    if (user.accountType === 'user') {
      // Adds the 30 starter pieces without overwriting anything already there.
      for (const item of initialItems) {
        await WardrobeItem.updateOne(
          { owner: user._id, itemId: String(item.id) },
          { $setOnInsert: { data: item } },
          { upsert: true },
        );
      }
    } else {
      await PartnerProduct.deleteMany({ owner: user._id, 'data.seeded': true });
      await PartnerProduct.insertMany(
        buildProducts(initialItems).map((data) => ({
          owner: user._id,
          data,
          status: 'approved',
          reviewedAt: new Date(),
        })),
      );
    }
    console.log('Ready:', account.email, account.accountType, account.plan);
  }
  console.log('Shop products:', await PartnerProduct.countDocuments({ status: 'approved' }));
  await mongoose.disconnect();
};

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
