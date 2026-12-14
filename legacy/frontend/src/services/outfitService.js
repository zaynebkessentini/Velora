export function makeOutfits(items, locked = {}) {
  const choose = category => items.filter(item => item.category === category && (!locked[category] || locked[category] === item.id));
  const tops = choose('Tops');
  const bottoms = choose('Bottoms');
  const shoes = choose('Shoes');
  const outerwear = items.filter(item => item.category === 'Outerwear');
  if (!tops.length || !bottoms.length || !shoes.length) return [];
  const looks = [];
  for (let index = 0; index < Math.min(6, tops.length * bottoms.length * shoes.length); index++) {
    const top = tops[index % tops.length];
    const bottom = bottoms[Math.floor(index / tops.length) % bottoms.length];
    const shoe = shoes[Math.floor(index / (tops.length * bottoms.length)) % shoes.length];
    const pieces = [top, bottom, shoe];
    if (outerwear.length && index % 2 === 0) pieces.push(outerwear[index % outerwear.length]);
    looks.push({ id: pieces.map(piece => piece.id).join(':'), pieces });
  }
  return looks;
}
