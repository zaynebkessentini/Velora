const mongoose = require('mongoose');
const schema = new mongoose.Schema(
  {
    name: { minlength: 2, maxlength: 80, type: String, required: true, trim: true },
    email: {
      maxlength: 254,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    accountType: {
      required: true,
      type: String,
      enum: ['user', 'partner', 'admin'],
      default: 'user',
    },
    gender: { type: String, enum: ['male', 'female'], default: 'male' },
    brand: { maxlength: 100, type: String, default: '' },
    plan: { type: String, enum: ['free', 'premium'], default: 'free' },
    aiUsage: {
      day: { type: String, default: '' },
      count: { min: 0, validate: Number.isSafeInteger, type: Number, default: 0 },
    },
    wardrobeInitialized: { type: Boolean, default: false },
  },
  { timestamps: true },
);
module.exports = mongoose.model('User', schema);
