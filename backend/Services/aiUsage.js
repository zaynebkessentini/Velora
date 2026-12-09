const AIUsage = require('../Models/AIUsage');

function dailyLimit(env = process.env) {
  const value = Number(env.AI_DAILY_LIMIT ?? 10);
  if (!Number.isInteger(value) || value < 1 || value > 1000)
    throw new Error('AI_DAILY_LIMIT must be between 1 and 1000');
  return value;
}

async function reserveRemoteRequest(owner, now = new Date(), env = process.env) {
  const limit = dailyLimit(env);
  const day = now.toISOString().slice(0, 10);
  const expiresAt = new Date(`${day}T00:00:00.000Z`);
  expiresAt.setUTCDate(expiresAt.getUTCDate() + 2);
  try {
    const usage = await AIUsage.findOneAndUpdate(
      { _id: `${owner}:${day}`, count: { $lt: limit } },
      { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
      { upsert: true, new: true }
    );
    return { allowed: true, remaining: limit - usage.count };
  } catch (error) {
    if (error.code === 11000) return { allowed: false, remaining: 0 };
    throw error;
  }
}

module.exports = { dailyLimit, reserveRemoteRequest };
