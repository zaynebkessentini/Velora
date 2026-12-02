const mongoose = require('mongoose');

const shoppingGapSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, required: true, enum: ['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'] }
}, { timestamps: true });

module.exports = mongoose.model('ShoppingGap', shoppingGapSchema);
