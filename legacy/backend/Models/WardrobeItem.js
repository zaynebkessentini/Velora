const mongoose = require('mongoose');

const wardrobeItemSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    immutable: true,
    index: true
  },
  itemId: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
    immutable: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
    validate: {
      validator(value) {
        return value && !Array.isArray(value) && typeof value === 'object' &&
          String(value.id ?? '') === this.itemId;
      },
      message: 'Wardrobe item data must be an object with the matching id.'
    }
  }
}, { timestamps: true });

// The same client item id may exist in different accounts, but only once per owner.
wardrobeItemSchema.index({ owner: 1, itemId: 1 }, { unique: true });

module.exports = mongoose.model('WardrobeItem', wardrobeItemSchema);
