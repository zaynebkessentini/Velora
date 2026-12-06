const { resolveAIConfig } = require('./aiConfig');
const local = require('./localOutfitProvider');

async function generateOutfits(input, env = process.env) {
  const config = resolveAIConfig(env);
  if (config.provider === 'local') return local.generate(input);
  const error = new Error('Remote AI provider is not enabled in this stage');
  error.status = 503;
  throw error;
}

module.exports = { generateOutfits };
