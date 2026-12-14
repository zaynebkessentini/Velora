const { test } = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const User = require('../Models/User');
const isAuth = require('../Middleware/isAuth');
const requireRole = require('../Middleware/requireRole');

const secret = 'test-only-secret-that-is-long-enough-for-jwt';
process.env.JWT_SECRET = secret;
const id = '507f1f77bcf86cd799439011';
function response() {
  return { code: 200, body: null, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
}

test('valid session resolves current database role', async () => {
  const original = User.findById;
  User.findById = async () => ({ _id: id, role: 'partner' });
  try {
    const req = { headers: { authorization: `Bearer ${jwt.sign({ id }, secret)}` } };
    const res = response(); let called = false;
    await isAuth(req, res, () => { called = true; });
    assert.equal(called, true); assert.equal(req.auth.id, id);
    requireRole('partner')(req, res, () => { called = 'partner'; });
    assert.equal(called, 'partner');
    requireRole('admin')(req, res, () => {});
    assert.equal(res.code, 403);
  } finally { User.findById = original; }
});

test('deleted account and invalid token cannot access protected routes', async () => {
  const original = User.findById;
  User.findById = async () => null;
  try {
    const req = { headers: { authorization: `Bearer ${jwt.sign({ id }, secret)}` } };
    const res = response(); let called = false;
    await isAuth(req, res, () => { called = true; });
    assert.equal(called, false); assert.equal(res.code, 401);
    const invalid = response();
    await isAuth({ headers: { authorization: 'Bearer invalid' } }, invalid, () => { called = true; });
    assert.equal(called, false); assert.equal(invalid.code, 401);
  } finally { User.findById = original; }
});
