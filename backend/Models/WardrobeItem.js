// One clothing item, owned by one user.
const mongoose = require('mongoose');

const CATEGORIES = ['Tops', 'Bottoms', 'Knitwear', 'Outerwear', 'Shoes', 'Accessories'];

// The garment itself. It stays under `data` so items saved earlier still load.
const garmentSchema = new mongoose.Schema(
  {
    id: { type: mongoose.Schema.Types.Mixed, required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, required: true, enum: CATEGORIES },
    color: { type: String, default: '', maxlength: 40 },
    image: { type: String, required: true },
    season: { type: [String], default: [] },
    formality: { type: Number, default: 3, min: 1, max: 5 },
    style: { type: [String], default: [] },
    price: Number,
    owner: String,
    created_at: String,
    updated_at: String,
  },
  { _id: false },
);

const itemSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    itemId: { type: String, required: true },
    data: { type: garmentSchema, required: true },
  },
  { timestamps: true },
);
itemSchema.index({ owner: 1, itemId: 1 }, { unique: true });
itemSchema.index({ owner: 1, createdAt: -1 });

module.exports = mongoose.model('WardrobeItem', itemSchema);
module.exports.CATEGORIES = CATEGORIES;
