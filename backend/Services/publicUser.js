// The account details that are safe to send to the browser (never the password hash).
module.exports = (u) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  accountType: u.accountType,
  gender: u.gender,
  brand: u.brand,
  plan: u.plan,
  premiumSince: u.premiumSince || null,
  sponsorTier: u.sponsorTier || 0,
  wardrobeInitialized: u.wardrobeInitialized,
});
