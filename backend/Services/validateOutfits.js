const required = new Set(['Tops', 'Bottoms', 'Shoes']);

function validateOutfits(result, items) {
  if (!result || !Array.isArray(result.outfits) || result.outfits.length > 3)
    throw new Error('Outfit provider returned an invalid list');
  const owned = new Map(items.map(item => [String(item.id), item]));
  const outfits = result.outfits.map(outfit => {
    if (!outfit || !Array.isArray(outfit.itemIds) || outfit.itemIds.length < 3 || outfit.itemIds.length > 5)
      throw new Error('Outfit provider returned invalid items');
    const ids = outfit.itemIds.map(String);
    if (new Set(ids).size !== ids.length || ids.some(id => !owned.has(id)))
      throw new Error('Outfit provider suggested items outside this wardrobe');
    const categories = ids.map(id => owned.get(id).category);
    if ([...required].some(category => !categories.includes(category)) || new Set(categories).size !== categories.length)
      throw new Error('Outfit provider returned an incomplete look');
    const reason = typeof outfit.reason === 'string' ? outfit.reason.trim().slice(0, 200) : '';
    return { itemIds: ids, reason: reason || 'A look from your wardrobe.' };
  });
  return { provider: result.provider, outfits };
}

module.exports = { validateOutfits };
