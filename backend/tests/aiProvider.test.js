const { test } = require('node:test');
const assert = require('node:assert/strict');
const { resolveAIConfig } = require('../Services/aiConfig');
const { generateOutfits } = require('../Services/outfitAI');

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
