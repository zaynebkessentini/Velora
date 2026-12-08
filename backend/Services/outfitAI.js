const { resolveAIConfig } = require('./aiConfig');
const local = require('./localOutfitProvider');
const xai = require('./xaiOutfitProvider');
const { validateOutfits } = require('./validateOutfits');

async function generateOutfits(input, env = process.env) {
  const config = resolveAIConfig(env);
  if (config.provider === 'local') return validateOutfits(local.generate(input), input.items);
  try {
    return validateOutfits(await xai.generate(input, config), input.items);
  } catch {
    return {
      ...validateOutfits(local.generate(input), input.items),
      fallback: true,
      notice: 'Remote outfit suggestions are unavailable. Showing local combinations.'
    };
  }
}

module.exports = { generateOutfits };
