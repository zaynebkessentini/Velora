const mongoose = require('mongoose');
const schema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    data: {
      type: mongoose.Schema.Types.Mixed,
      validate: (v) => require('../validation').product.safeParse(v).success,
      required: true,
    },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    reviewedAt: Date,
  },
  { timestamps: true },
);
for (const index of [{ owner: 1, createdAt: -1 }, { status: 1, createdAt: -1 }, { createdAt: -1 }])
  schema.index(index);
module.exports = mongoose.model('PartnerProduct', schema);
