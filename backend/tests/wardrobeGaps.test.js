const { test } = require('node:test');
const assert = require('node:assert/strict');
const { analyzeWardrobe } = require('../Services/wardrobeGaps');

test('analysis identifies missing essentials and respects existing pieces', () => {
  const missing = analyzeWardrobe([{ category: 'Tops' }]);
  assert.deepEqual(missing.gaps, ['Add a versatile bottom', 'Add everyday shoes']);
  const covered = analyzeWardrobe(['Tops', 'Bottoms', 'Shoes'].flatMap(category => [{ category }, { category }]));
  assert.deepEqual(covered.gaps, []);
});
