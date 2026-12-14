const { test } = require('node:test');
const assert = require('node:assert/strict');
const { resolveAIConfig } = require('../Services/aiConfig');
const { generateOutfits } = require('../Services/outfitAI');
const xai = require('../Services/xaiOutfitProvider');
const { validateOutfits } = require('../Services/validateOutfits');
const { dailyLimit } = require('../Services/aiUsage');

test('local provider combines owned top, bottom and shoes', async () => {
  const result = await generateOutfits({ items: [
    { id: 'top', category: 'Tops' }, { id: 'bottom', category: 'Bottoms' }, { id: 'shoe', category: 'Shoes' }
  ], occasion: 'work' }, { AI_PROVIDER: 'local' });
  assert.equal(result.provider, 'local');
  assert.deepEqual(result.outfits[0].itemIds, ['top', 'bottom', 'shoe']);
  assert.match(result.outfits[0].reason, /work/);
});

test('local provider returns no outfit when a required category is missing', async () => {
  const result = await generateOutfits({ items: [{ id: 'top', category: 'Tops' }] }, { AI_PROVIDER: 'local' });
  assert.deepEqual(result.outfits, []);
});

test('provider configuration rejects invalid and missing settings', () => {
  assert.throws(() => resolveAIConfig({ AI_PROVIDER: 'unknown' }));
  assert.throws(() => resolveAIConfig({ AI_PROVIDER: 'xai' }));
  assert.throws(() => resolveAIConfig({ AI_TIMEOUT_MS: '0' }));
});

test('remote provider sends owned IDs and parses the response without a live API call', async () => {
  let request;
  const result = await xai.generate({ items: [
    { id: 'top', name: 'Tee', category: 'Tops', color: '#ffffff' },
    { id: 'bottom', name: 'Jeans', category: 'Bottoms', color: '#0000ff' },
    { id: 'shoe', name: 'Sneakers', category: 'Shoes', color: '#eeeeee' }
  ] }, { apiKey: 'test-key', model: 'latest', timeoutMs: 1000 }, async (url, options) => {
    request = { url, options };
    return { ok: true, json: async () => ({ output: [{ type: 'message', role: 'assistant', content: [{ type: 'output_text', text: JSON.stringify({ outfits: [{ itemIds: ['top', 'bottom', 'shoe'], reason: 'A simple look' }] }) }] }] }) };
  });
  assert.equal(request.url, 'https://api.x.ai/v1/responses');
  assert.equal(JSON.parse(request.options.body).store, false);
  assert.equal(result.outfits[0].itemIds[0], 'top');
});

test('generated looks must use unique owned items from required categories', () => {
  const items = [{ id: 'top', category: 'Tops' }, { id: 'bottom', category: 'Bottoms' }, { id: 'shoe', category: 'Shoes' }];
  assert.deepEqual(validateOutfits({ provider: 'xai', outfits: [{ itemIds: ['top', 'bottom', 'shoe'], reason: 'Wear these' }] }, items).outfits[0].itemIds, ['top', 'bottom', 'shoe']);
  for (const ids of [['top', 'bottom', 'not-owned'], ['top', 'top', 'shoe'], ['top', 'bottom']])
    assert.throws(() => validateOutfits({ provider: 'xai', outfits: [{ itemIds: ids }] }, items));
});

test('remote failures fall back to local combinations without exposing provider details', async () => {
  const original = xai.generate;
  xai.generate = async () => { throw new Error('secret provider detail'); };
  try {
    const result = await generateOutfits({ items: [
      { id: 'top', category: 'Tops' }, { id: 'bottom', category: 'Bottoms' }, { id: 'shoe', category: 'Shoes' }
    ] }, { AI_PROVIDER: 'xai', XAI_API_KEY: 'test-key' });
    assert.equal(result.provider, 'local');
    assert.equal(result.fallback, true);
    assert.equal(result.outfits.length, 1);
    assert.doesNotMatch(result.notice, /secret/);
  } finally { xai.generate = original; }
});

test('daily remote quota falls back locally without calling the provider', async () => {
  const items = [{ id: 'top', category: 'Tops' }, { id: 'bottom', category: 'Bottoms' }, { id: 'shoe', category: 'Shoes' }];
  const original = xai.generate;
  xai.generate = async () => { throw new Error('remote should not be called'); };
  try {
    const result = await generateOutfits({ items }, { AI_PROVIDER: 'xai', XAI_API_KEY: 'test-key' }, async () => ({ allowed: false }));
    assert.equal(result.provider, 'local');
    assert.match(result.notice, /limit/);
    assert.equal(result.outfits.length, 1);
  } finally { xai.generate = original; }
  assert.equal(dailyLimit({ AI_DAILY_LIMIT: '5' }), 5);
  assert.throws(() => dailyLimit({ AI_DAILY_LIMIT: '0' }));
});
