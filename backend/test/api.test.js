const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes, randomUUID } = require('node:crypto');
const mongoose = require('mongoose');
const httpFetch = global.fetch;
process.env.JWT_SECRET = randomBytes(32).toString('hex');
process.env.AI_DAILY_FREE_LIMIT = '1';
process.env.GEMINI_API_KEY = randomUUID();
process.env.GROK_API_KEY = '';
const app = require('../index');
const User = require('../Models/User');
let server, base, member, partner, other, items;
async function api(path, token, method = 'GET', body) {
  const response = await httpFetch(base + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: JSON.stringify(body),
  });
  return { status: response.status, ...(await response.json()) };
}
const password = randomUUID();
async function signup(name, accountType = 'user') {
  return api('/auth/signup', null, 'POST', {
    name,
    email: name + '@example.org',
    password,
    accountType,
    brand: 'Demo',
  });
}
before(async () => {
  const port = Number(process.env.TEST_MONGO_PORT || 27017);
  await mongoose.connect('mongodb://127.0.0.1:' + port + '/velora_test_' + randomBytes(8).toString('hex'), {
    serverSelectionTimeoutMS: 3000,
  });
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port + '/api';
  member = await signup('Member');
  partner = await signup('Partner', 'partner');
  other = await signup('Other');
  items = [
    ...(await import('../../frontend/src/data/items.js')).initialItems,
    ...(await import('../../frontend/src/data/femaleItems.js')).femaleItems,
  ];
});
after(async () => {
  global.fetch = httpFetch;
  server?.close();
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
test('login, JWT claims and live role checks', async () => {
  assert.equal(member.status, 201);
  assert.equal((await signup('Admin', 'admin')).status, 400);
  assert.equal((await api('/auth/login', null, 'POST', { email: member.user.email, password })).status, 200);
  assert.equal((await api('/auth/me', member.token + 'bad')).status, 401);
  for (const claims of [
    { expiresIn: -1 },
    { algorithm: 'HS384' },
    { audience: 'other' },
    { issuer: 'other' },
  ]) {
    const token = require('jsonwebtoken').sign({}, process.env.JWT_SECRET, {
      subject: member.user.id,
      issuer: 'velora-api',
      audience: 'velora-web',
      expiresIn: '1h',
      ...claims,
    });
    assert.equal((await api('/auth/me', token)).status, 401);
  }
  assert.equal((await api('/auth/me', member.token)).user.passwordHash, undefined);
  for (const path of ['/wardrobe', '/data/favorites', '/ai/gaps']) {
    assert.equal((await api(path, partner.token, path.includes('ai/') ? 'POST' : 'GET')).status, 403);
  }
  assert.equal((await api('/partner/products/admin', member.token)).status, 403);
});
test('wardrobe CRUD, isolation, pagination and validation', async () => {
  const path = '/wardrobe/items',
    token = member.token;
  assert.equal((await api(path, token, 'POST', { item: items[0] })).status, 201);
  assert.equal((await api(path + '/1', other.token)).status, 404);
  assert.equal((await api(path + '/1', token, 'PUT', { item: { name: 'Changed' } })).item.name, 'Changed');
  assert.equal((await api(path + '/1', token, 'DELETE')).status, 200);
  assert.equal((await api(path, token, 'POST', { item: { id: 1 } })).status, 400);
  for (const item of items) assert.equal((await api(path, token, 'POST', { item })).status, 201);
  const page = await api('/wardrobe?page=4&limit=12', token);
  assert.equal(page.total, 42);
  assert.equal(page.items.length, 6);
  assert.equal((await api('/admin/users', token)).status, 403);
  assert.equal((await api('/subscription', token)).plan, 'free');
});
test('data kinds preserve the client shapes', async () => {
  for (const [kind, data] of Object.entries({
    favorites: [1],
    outfits: [{ name: 'Look', id: 'look', items: items.slice(0, 2) }],
    wearlog: { 1: { count: 1, history: ['2026-12-15'] } },
    wishlist: [],
    settings: { dark: true },
    planner: { '2026-12-15': 'look' },
  })) {
    const result = await api('/data/' + kind, member.token, 'PUT', { data });
    assert.equal(result.status, 200, kind);
    assert.deepEqual((await api('/data/' + kind, member.token)).data, data);
  }
  assert.deepEqual(Object.keys(await api('/data', member.token)).sort(), [
    'outfits',
    'planner',
    'status',
    'wearlog',
    'wishlist',
  ]);
  assert.equal((await api('/data/favorites', member.token, 'PUT', { data: [{}] })).status, 400);
});
test('moderation and immediate role revocation', async () => {
  const path = '/partner/products';
  const { product } = await api(path, partner.token, 'POST', {
    name: 'Coat',
    image: 'data:image/png;base64,iVBORw0KGgo=',
  });
  assert.equal((await api(path + '/shop')).products.length, 0);
  await User.findByIdAndUpdate(other.user.id, { accountType: 'admin' });
  assert.equal(
    (await api(path + '/admin/' + product.id, other.token, 'PATCH', { status: 'approved' })).status,
    200,
  );
  assert.equal((await api(path + '/shop')).products.length, 1);
  await User.findByIdAndDelete(other.user.id);
  assert.equal((await api(path + '/admin', other.token)).status, 401);
});
test('AI refunds invalid responses, shares a concurrent quota and resets on UTC rollover', async () => {
  const UserItem = require('../Models/WardrobeItem');
  await UserItem.updateOne(
    { owner: member.user.id, itemId: '1' },
    { $set: { data: items[0] } },
    { upsert: true },
  );
  let calls = 0;
  global.fetch = async (url, options) => {
    calls++;
    assert.ok(!options.body.includes('/products/'));
    const text = calls === 1 ? '{}' : JSON.stringify({ analysis: 'Good', slots: { top: 1 }, gaps: ['Coat'] });
    return Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
  };
  const ask = (path) => api('/ai/' + path, member.token, 'POST', {});
  assert.equal((await ask('generate')).status, 502);
  const results = await Promise.all(['generate', 'gaps'].map(ask));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 429]);
  assert.equal(calls, 2);
  await User.findByIdAndUpdate(member.user.id, { 'aiUsage.day': '2020-01-01' });
  assert.equal((await ask('generate')).remaining, 0);
  await User.findByIdAndUpdate(member.user.id, { plan: 'premium' });
  assert.equal((await ask('gaps')).remaining, null);
});

test('Fit Check has a separate atomic allowance', async () => {
  await User.findByIdAndUpdate(member.user.id, { plan: 'free' });
  global.fetch = async () =>
    Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ score: 75 }) }] } }] });
  const check = () =>
    api('/ai/style-check', member.token, 'POST', { mimeType: 'image/png', imageBase64: 'iVBORw0KGgo=' });
  const results = await Promise.all([check(), check(), check(), check()]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 200, 200, 429]);
  assert.equal((await api('/ai/style-check/status', member.token)).remaining, 0);
});
