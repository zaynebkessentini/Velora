// Premium subscription for personal accounts. This is a demo checkout: nothing is charged,
// and the card details are only checked, never stored or logged.
const User = require('../Models/User');
const publicUser = require('../Services/publicUser');

const day = () => new Date().toISOString().slice(0, 10);

// Luhn check: the standard test that a card number is well formed.
const luhn = (digits) => {
  let sum = 0;
  [...digits].reverse().forEach((char, i) => {
    let n = Number(char);
    if (i % 2 === 1) n = n * 2 > 9 ? n * 2 - 9 : n * 2;
    sum += n;
  });
  return sum % 10 === 0;
};

// Returns an error message, or null when the card details look valid.
const checkCard = ({ cardName, cardNumber, expiry, cvc } = {}) => {
  const digits = String(cardNumber || '').replace(/[\s-]/g, '');
  if (typeof cardName !== 'string' || cardName.trim().length < 2) return 'Enter the name on the card';
  if (!/^\d{13,19}$/.test(digits) || !luhn(digits)) return 'Enter a valid card number';
  const match = /^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/.exec(String(expiry || '').trim());
  if (!match) return 'Enter the expiry date as MM/YY';
  const lastDay = new Date(2000 + Number(match[2]), Number(match[1]), 0, 23, 59, 59);
  if (lastDay < new Date()) return 'This card has expired';
  if (!/^\d{3,4}$/.test(String(cvc || ''))) return 'Enter the 3 or 4 digit security code';
  return null;
};

// This is the code for the profile subscription card: the plan, since when, and today's AI usage.
// GET /api/subscription
exports.getSubscription = async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.id);
    if (!user) return res.status(404).json({ message: 'Account not found' });
    const premium = user.plan === 'premium';
    const usage = (record, limit) => ({
      used: record?.day === day() ? record.count || 0 : 0,
      limit: premium ? null : limit,
    });
    res.json({
      plan: user.plan,
      premiumSince: user.premiumSince || null,
      usage: {
        outfits: usage(user.aiUsage, Number(process.env.AI_DAILY_FREE_LIMIT || 1)),
        fitChecks: usage(user.styleCheckUsage, Number(process.env.STYLE_CHECK_FREE_DAILY_LIMIT || 3)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// This is the code for buying Premium: it checks the card form, then upgrades the account.
// POST /api/subscription/purchase
exports.purchasePremium = async (req, res, next) => {
  try {
    const problem = checkCard(req.body);
    if (problem) return res.status(400).json({ message: problem });
    const user = await User.findById(req.auth.id);
    if (!user) return res.status(404).json({ message: 'Account not found' });
    if (user.plan === 'premium') return res.status(409).json({ message: 'You already have Premium' });
    user.plan = 'premium';
    user.premiumSince = new Date();
    await user.save();
    res.status(200).json({ user: publicUser(user), message: 'Welcome to Premium' });
  } catch (error) {
    next(error);
  }
};
