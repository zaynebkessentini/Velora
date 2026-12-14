const mongoose = require('mongoose');

const partnerProductSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, required: true, enum: ['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'] },
  brand: { type: String, required: true, trim: true, maxlength: 100 },
  url: { type: String, trim: true, maxlength: 2048, default: '' },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  reviewedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('PartnerProduct', partnerProductSchema);
