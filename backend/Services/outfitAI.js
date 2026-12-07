const { resolveAIConfig } = require('./aiConfig');
const local = require('./localOutfitProvider');
const xai = require('./xaiOutfitProvider');
const { validateOutfits } = require('./validateOutfits');

async function generateOutfits(input, env = process.env) {
  const config = resolveAIConfig(env);
  const result = config.provider === 'local' ? local.generate(input) : await xai.generate(input, config);
  return validateOutfits(result, input.items);
}

module.exports = { generateOutfits };
