const { resolveAIConfig } = require('./aiConfig');
const local = require('./localOutfitProvider');
const xai = require('./xaiOutfitProvider');

async function generateOutfits(input, env = process.env) {
  const config = resolveAIConfig(env);
  if (config.provider === 'local') return local.generate(input);
  return xai.generate(input, config);
}

module.exports = { generateOutfits };
