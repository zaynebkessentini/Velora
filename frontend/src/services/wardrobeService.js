const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const key = (userId, type) => `velora_${type}_${userId}`;
export const wardrobeService = {
  getItems: (id, fallback=[]) => read(key(id, 'wardrobe'), fallback),
  saveItems: (id, items) => write(key(id, 'wardrobe'), items),
  getOutfits: id => read(key(id, 'outfits'), []),
  saveOutfits: (id, data) => write(key(id, 'outfits'), data),
  getWearLog: id => read(key(id, 'wearlog'), {}),
  saveWearLog: (id, data) => write(key(id, 'wearlog'), data),
  getPlanner: id => read(key(id, 'planner'), {}),
  savePlanner: (id, data) => write(key(id, 'planner'), data),
  getWishlist: id => read(key(id, 'wishlist'), []),
  saveWishlist: (id, data) => write(key(id, 'wishlist'), data),
};
export const makeId = () => crypto.randomUUID ? crypto.randomUUID() : `velora-${Date.now()}-${Math.random().toString(16).slice(2)}`;
