import React, { useMemo } from 'react';
import { makeOutfits } from '../services/outfitService.js';

export default function OutfitStudio({ items }) {
  const looks = useMemo(() => makeOutfits(items), [items]);
  return <section><h1>Outfit studio</h1><p>Combine pieces already in your wardrobe.</p>{looks.length ? <div className="grid">{looks.map((look, index) => <article key={look.id}><h2>Look {index + 1}</h2><ul>{look.pieces.map(piece => <li key={piece.id}>{piece.name} · {piece.category}</li>)}</ul></article>)}</div> : <p role="status">Add at least one top, bottom and pair of shoes to see outfit ideas.</p>}</section>;
}
