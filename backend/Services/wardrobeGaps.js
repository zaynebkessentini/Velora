const essentials = [
  { category: 'Tops', suggestion: 'Add a versatile top' },
  { category: 'Bottoms', suggestion: 'Add a versatile bottom' },
  { category: 'Shoes', suggestion: 'Add everyday shoes' }
];

function analyzeWardrobe(items) {
  const counts = Object.fromEntries(['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'].map(category => [category, 0]));
  for (const item of items) if (Object.hasOwn(counts, item.category)) counts[item.category] += 1;
  const gaps = essentials.filter(row => counts[row.category] === 0).map(row => row.suggestion);
  if (gaps.length === 0) {
    const smallest = [...essentials].sort((a, b) => counts[a.category] - counts[b.category])[0];
    if (counts[smallest.category] < 2) gaps.push(`Consider another ${smallest.category.toLowerCase()} option for variety`);
  }
  return {
    analysis: gaps.length ? 'These categories have the fewest outfit options.' : 'Your essential outfit categories are covered.',
    counts,
    gaps
  };
}

module.exports = { analyzeWardrobe };
