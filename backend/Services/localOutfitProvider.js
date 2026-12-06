const categories = ['Tops', 'Bottoms', 'Shoes'];

function generate({ items, occasion = 'everyday' }) {
  if (!Array.isArray(items)) throw new Error('Wardrobe items are required');
  const groups = categories.map(category => items.filter(item => item.category === category));
  if (groups.some(group => group.length === 0)) return { provider: 'local', outfits: [] };
  const limit = Math.min(3, ...groups.map(group => group.length));
  const outfits = Array.from({ length: limit }, (_, index) => ({
    itemIds: groups.map(group => group[index % group.length].id),
    reason: `A ${occasion} look using pieces from your wardrobe.`
  }));
  return { provider: 'local', outfits };
}

module.exports = { generate };
