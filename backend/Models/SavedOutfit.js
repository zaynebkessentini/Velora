const mongoose = require('mongoose');

const savedOutfitSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  itemIds: { type: [String], required: true, validate: value => value.length >= 3 && value.length <= 4 }
}, { timestamps: true });

module.exports = mongoose.model('SavedOutfit', savedOutfitSchema);
