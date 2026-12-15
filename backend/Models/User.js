const mongoose = require('mongoose');
const schema = new mongoose.Schema(
  {
    name: { type: String, maxlength: 80, required: true, trim: true },
    email: { type: String, maxlength: 254, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    accountType: { type: String, enum: ['user', 'partner', 'admin'], default: 'user' },
    gender: { type: String, enum: ['male', 'female'], default: 'male' },
    brand: { type: String, default: '' },
    premiumSince: Date,
    plan: { type: String, enum: ['free', 'premium'], default: 'free' },
    aiUsage: {
      day: { type: String, default: '' },
      count: { type: Number, min: 0, validate: Number.isSafeInteger, default: 0 },
    },
    styleCheckUsage: {
      day: { type: String, default: '' },
      count: { type: Number, min: 0, validate: Number.isSafeInteger, default: 0 },
    },
    sponsorTier: { type: Number, default: 0, min: 0, max: 3 },
    wardrobeInitialized: { type: Boolean, default: false },
  },
  { timestamps: true },
);
module.exports = mongoose.model('User', schema);
