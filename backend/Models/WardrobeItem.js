const mongoose = require('mongoose');
const schema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    itemId: { type: String, required: true },
    data: {
      type: mongoose.Schema.Types.Mixed,
      validate: (v) => require('../validation').item.safeParse(v).success,
      required: true,
    },
  },
  { timestamps: true },
);
schema.index({ owner: 1, itemId: 1 }, { unique: true });
schema.index({ owner: 1, createdAt: 1 });
module.exports = mongoose.model('WardrobeItem', schema);
