export function organizeWardrobe(items, { query = '', category = 'All', favoritesOnly = false, sort = 'name' } = {}) {
  const search = query.trim().toLocaleLowerCase();
  return items.filter(item =>
    (category === 'All' || item.category === category) &&
    (!favoritesOnly || item.favorite) &&
    item.name.toLocaleLowerCase().includes(search)
  ).sort((a, b) => sort === 'category'
    ? a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
    : sort === 'newest'
      ? String(b.createdAt || '').localeCompare(String(a.createdAt || '')) || a.name.localeCompare(b.name)
      : a.name.localeCompare(b.name));
}
