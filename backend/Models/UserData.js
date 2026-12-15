const { kinds } = require('../validation');
const mongoose = require('mongoose');
const schema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    kind: { enum: Object.keys(kinds), type: String, required: true },
    data: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
      validate: function (value) {
        const kind = this.getQuery?.().kind || this.kind;
        return kinds[kind]?.safeParse(value).success === true;
      },
    },
  },
  { timestamps: true },
);
schema.index({ owner: 1, kind: 1 }, { unique: true });
module.exports = mongoose.model('UserData', schema);
