function resolveAIConfig(env = process.env) {
  const provider = env.AI_PROVIDER || 'local';
  if (!['local', 'xai'].includes(provider)) throw new Error('AI_PROVIDER must be local or xai');
  const timeoutMs = Number(env.AI_TIMEOUT_MS || 8000);
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1000 || timeoutMs > 30000)
    throw new Error('AI_TIMEOUT_MS must be between 1000 and 30000');
  if (provider === 'xai' && !env.XAI_API_KEY) throw new Error('XAI_API_KEY is required for xai provider');
  return { provider, timeoutMs, model: env.XAI_MODEL || 'grok-3-mini', apiKey: provider === 'xai' ? env.XAI_API_KEY : '' };
}

module.exports = { resolveAIConfig };
