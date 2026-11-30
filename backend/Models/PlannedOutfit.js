const mongoose = require('mongoose');

const plannedOutfitSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, immutable: true, index: true },
  outfit: { type: mongoose.Schema.Types.ObjectId, ref: 'SavedOutfit', required: true },
  plannedFor: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }
}, { timestamps: true });

plannedOutfitSchema.index({ owner: 1, plannedFor: 1 }, { unique: true });

module.exports = mongoose.model('PlannedOutfit', plannedOutfitSchema);
