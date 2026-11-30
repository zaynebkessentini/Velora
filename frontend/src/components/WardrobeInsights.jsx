import React from 'react';
import { wardrobeStats } from '../services/wardrobeStats.js';

export default function WardrobeInsights({ items, outfits, wears }) {
  const stats = wardrobeStats(items, outfits, wears);
  return <section><h1>Wardrobe insights</h1><p>See what you own and which looks you wear.</p><div className="grid"><article><h2>{stats.pieces}</h2><p>Wardrobe pieces</p></article><article><h2>{stats.favorites}</h2><p>Favorites</p></article><article><h2>{stats.savedLooks}</h2><p>Saved looks</p></article><article><h2>{stats.recordedWears}</h2><p>Recorded wears across {stats.uniqueWornOutfits} looks</p></article></div><h2>By category</h2><ul>{Object.entries(stats.byCategory).map(([name, count]) => <li key={name}>{name}: {count}</li>)}</ul><h2>Most common colours</h2>{stats.topColors.length ? <ol>{stats.topColors.map(([color, count]) => <li key={color}>{color}: {count}</li>)}</ol> : <p>Add pieces to see your colours.</p>}</section>;
}
