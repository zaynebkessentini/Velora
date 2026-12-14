const mongoose = require('mongoose');

const wearEntrySchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true, index: true },
  outfit: { type: mongoose.Schema.Types.ObjectId, ref: 'SavedOutfit', required: true, immutable: true },
  wornOn: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }
}, { timestamps: true });

wearEntrySchema.index({ owner: 1, outfit: 1, wornOn: 1 }, { unique: true });

module.exports = mongoose.model('WearEntry', wearEntrySchema);
