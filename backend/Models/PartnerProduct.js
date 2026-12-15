const mongoose = require('mongoose');
const schema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    reviewedAt: Date,
  },
  { timestamps: true },
);
schema.index({owner:1,createdAt:-1});
schema.index({status:1,createdAt:-1});
schema.index({createdAt:-1});
module.exports = mongoose.model('PartnerProduct', schema);
