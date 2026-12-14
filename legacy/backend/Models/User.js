const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {type: String, required: true, trim: true, minlength: 2, maxlength: 80},
  email: {type: String, required: true, unique: true, lowercase: true, trim: true},
  passwordHash: {type: String, required: true, select: false},
  role: {type: String, enum: ['user', 'partner', 'admin'], default: 'user'},
  brand: {type: String, trim: true, maxlength: 100, default: ''}
}, {timestamps: true});

module.exports = mongoose.model('User', userSchema);
