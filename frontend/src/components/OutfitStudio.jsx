import React, { useMemo, useState } from 'react';
import { makeOutfits } from '../services/outfitService.js';

export default function OutfitStudio({ items, saved = [], wearEntries = [], onSave, onMarkWorn }) {
  const [locked, setLocked] = useState({});
  const [saving, setSaving] = useState('');
  const [error, setError] = useState('');
  const looks = useMemo(() => makeOutfits(items, locked), [items, locked]);
  async function save(look, index) {
    setSaving(look.id); setError('');
    try { await onSave(`Look ${index + 1}`, look.pieces.map(piece => piece.id)); }
    catch (reason) { setError(reason.message || 'Could not save this look.'); }
    finally { setSaving(''); }
  }
  async function markWorn(outfit) {
    setSaving(outfit._id); setError('');
    try { await onMarkWorn(outfit._id); }
    catch (reason) { setError(reason.message || 'Could not add this look to your diary.'); }
    finally { setSaving(''); }
  }
  return <section><h1>Outfit studio</h1><p>Combine pieces already in your wardrobe. Lock a starting piece to keep it in every suggestion.</p><div className="tools">{['Tops','Bottoms','Shoes'].map(category => <label key={category}>Lock {category.toLowerCase()}<select value={locked[category] || ''} onChange={event => setLocked(old => ({ ...old, [category]: event.target.value }))}><option value="">Any {category.toLowerCase()}</option>{items.filter(item => item.category === category).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>)}</div>{error && <p role="alert">{error}</p>}{looks.length ? <div className="grid">{looks.map((look, index) => <article key={look.id}><h2>Look {index + 1}</h2><ul>{look.pieces.map(piece => <li key={piece.id}>{piece.name} · {piece.category}</li>)}</ul><button type="button" onClick={() => save(look, index)} disabled={Boolean(saving)}>{saving === look.id ? 'Saving…' : 'Save look'}</button></article>)}</div> : <p role="status">Add at least one top, bottom and pair of shoes to see outfit ideas.</p>}<h2>Saved looks</h2>{saved.length ? <ul>{saved.map(outfit => <li key={outfit._id}>{outfit.name} · {outfit.itemIds.length} pieces <button type="button" onClick={() => markWorn(outfit)} disabled={Boolean(saving)}>{saving === outfit._id ? 'Recording…' : 'Mark worn today'}</button></li>)}</ul> : <p>No looks saved yet.</p>}<h2>Wear diary</h2>{wearEntries.length ? <ul>{wearEntries.map(entry => <li key={entry._id}>{entry.wornOn} · {saved.find(outfit => outfit._id === entry.outfit)?.name || 'Saved look'}</li>)}</ul> : <p>No wears recorded yet.</p>}</section>;
}
