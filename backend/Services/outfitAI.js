const { resolveAIConfig } = require('./aiConfig');
const local = require('./localOutfitProvider');
const xai = require('./xaiOutfitProvider');
const { validateOutfits } = require('./validateOutfits');

async function generateOutfits(input, env = process.env, reserve = async () => ({ allowed: true })) {
  const config = resolveAIConfig(env);
  if (config.provider === 'local') return validateOutfits(local.generate(input), input.items);
  const quota = await reserve();
  if (!quota.allowed) return {
    ...validateOutfits(local.generate(input), input.items),
    fallback: true,
    notice: 'Daily remote stylist limit reached. Showing local combinations.'
  };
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
