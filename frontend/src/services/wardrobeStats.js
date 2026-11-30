export function wardrobeStats(items = [], outfits = [], wears = []) {
  const byCategory = Object.fromEntries(['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'].map(name => [name, 0]));
  const byColor = new Map();
  for (const item of items) {
    byCategory[item.category] = (byCategory[item.category] || 0) + 1;
    const color = String(item.color || '').trim().toLowerCase();
    if (color) byColor.set(color, (byColor.get(color) || 0) + 1);
  }
  const uniqueWornOutfits = new Set(wears.map(entry => String(entry.outfit))).size;
  return {
    pieces: items.length,
    favorites: items.filter(item => item.favorite).length,
    savedLooks: outfits.length,
    recordedWears: wears.length,
    uniqueWornOutfits,
    byCategory,
    topColors: [...byColor.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5)
  };
}
