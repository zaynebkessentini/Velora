// Shared input checks. Each one returns an error message, or null when the value is valid.
exports.checkName = (name) =>
  typeof name === 'string' && name.trim().length >= 2 && name.trim().length <= 80
    ? null
    : 'Name must contain between 2 and 80 characters';
exports.checkEmail = (email) =>
  typeof email === 'string' && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ? null
    : 'A valid email address is required';
exports.checkPassword = (password) =>
  typeof password === 'string' && password.length >= 8 && Buffer.byteLength(password) <= 72
    ? null
    : 'Password must contain at least 8 characters and at most 72 bytes';
exports.checkBrand = (brand) =>
  typeof brand === 'string' && brand.trim().length > 0 && brand.trim().length <= 100
    ? null
    : 'Brand name is required (100 characters maximum)';
