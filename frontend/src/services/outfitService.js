export function makeOutfits(items) {
  const tops = items.filter(item => item.category === 'Tops');
  const bottoms = items.filter(item => item.category === 'Bottoms');
  const shoes = items.filter(item => item.category === 'Shoes');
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
