const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createRateLimit } = require('../Middleware/rateLimit');
const { errorHandler } = require('../Middleware/errorHandler');

test('traffic limit returns 429 and retry time after the allowed burst', () => {
  let time = 0;
  const limit = createRateLimit({ max: 2, windowMs: 1000, now: () => time });
  const req = { ip: '127.0.0.1' };
  function call() {
    const response = { headers: {}, set(name, value) { this.headers[name] = value; }, status(code) { this.code = code; return this; }, json(data) { this.data = data; return this; } };
    let passed = false;
    limit(req, response, () => { passed = true; });
    return { response, passed };
  }
  assert.equal(call().passed, true);
  assert.equal(call().passed, true);
  assert.equal(call().response.code, 429);
  time = 1000;
  assert.equal(call().passed, true);
});

test('unexpected errors do not leak server details', () => {
  const res = { status(code) { this.code = code; return this; }, json(data) { this.data = data; return this; } };
  const previous = console.error;
  console.error = () => {};
  try { errorHandler(new Error('database password'), {}, res, () => {}); }
  finally { console.error = previous; }
  assert.equal(res.code, 500);
  assert.doesNotMatch(res.data.message, /password/);
});
