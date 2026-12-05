require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');
const User = require('../Models/User');
const WardrobeItem = require('../Models/WardrobeItem');

const categories = new Set(['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories']);
function validate(rows) {
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 100) throw new Error('Expected 1–100 sample items');
  const seen = new Set();
  for (const item of rows) {
    if (!item || typeof item.id !== 'string' || !item.id || item.id.length > 100 || seen.has(item.id) ||
        typeof item.name !== 'string' || !item.name.trim() || item.name.length > 100 ||
        !categories.has(item.category) || typeof item.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(item.color))
      throw new Error('Sample file contains an invalid or duplicate wardrobe item');
    seen.add(item.id);
  }
  return rows.map(item => ({ id: item.id, name: item.name.trim(), category: item.category, color: item.color, imageUrl: '', favorite: false }));
}

async function main() {
  const args = process.argv.slice(2);
  const ownerArg = args.find(value => value.startsWith('--owner='));
  const fileArg = args.find(value => value.startsWith('--file='));
  const apply = args.includes('--apply');
  if (!ownerArg) throw new Error('Pass --owner=account@example.com');
  const ownerEmail = ownerArg.slice('--owner='.length).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail)) throw new Error('Invalid owner email');
  const file = fileArg ? path.resolve(fileArg.slice('--file='.length)) : path.join(__dirname, '../data/demo-wardrobe.json');
  const items = validate(JSON.parse(fs.readFileSync(file, 'utf8')));
  console.log(`${apply ? 'Apply' : 'Dry run'}: ${items.length} validated sample items for ${ownerEmail}`);
  if (!apply) return;
  await require('../Configuration/connectDB')();
  try {
    const owner = await User.findOne({ email: ownerEmail });
    if (!owner) throw new Error('Owner account does not exist');
    let inserted = 0;
    for (const item of items) {
      const result = await WardrobeItem.updateOne(
        { owner: owner._id, itemId: item.id },
        { $setOnInsert: { owner: owner._id, itemId: item.id, data: item } },
        { upsert: true }
      );
      inserted += result.upsertedCount || 0;
    }
    console.log(`Inserted ${inserted}; skipped ${items.length - inserted} existing items`);
  } finally { await mongoose.disconnect(); }
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { validate };
