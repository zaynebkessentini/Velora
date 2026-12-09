import React, { useMemo, useState } from 'react';
import { makeOutfits } from '../services/outfitService.js';
import AIStylist from './AIStylist.jsx';
import WardrobeGaps from './WardrobeGaps.jsx';

export default function OutfitStudio({ items, saved = [], wearEntries = [], plans = [], onSave, onMarkWorn, onPlan, onRemovePlan, onGenerate, onAnalyzeGaps }) {
  const [locked, setLocked] = useState({});
  const [saving, setSaving] = useState('');
  const [error, setError] = useState('');
  const [plannedFor, setPlannedFor] = useState('');
  const [selectedLook, setSelectedLook] = useState('');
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
  async function schedule(event) {
    event.preventDefault(); setSaving('plan'); setError('');
    try { await onPlan(selectedLook, plannedFor); setPlannedFor(''); }
    catch (reason) { setError(reason.message || 'Could not save this plan.'); }
    finally { setSaving(''); }
  }
  async function remove(day) {
    setSaving('plan'); setError('');
    try { await onRemovePlan(day); }
    catch (reason) { setError(reason.message || 'Could not remove this plan.'); }
    finally { setSaving(''); }
  }
  return <section><h1>Outfit studio</h1><p>Combine pieces already in your wardrobe. Lock a starting piece to keep it in every suggestion.</p><div className="tools">{['Tops','Bottoms','Shoes'].map(category => <label key={category}>Lock {category.toLowerCase()}<select value={locked[category] || ''} onChange={event => setLocked(old => ({ ...old, [category]: event.target.value }))}><option value="">Any {category.toLowerCase()}</option>{items.filter(item => item.category === category).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>)}</div>{error && <p role="alert">{error}</p>}{looks.length ? <div className="grid">{looks.map((look, index) => <article key={look.id}><h2>Look {index + 1}</h2><ul>{look.pieces.map(piece => <li key={piece.id}>{piece.name} · {piece.category}</li>)}</ul><button type="button" onClick={() => save(look, index)} disabled={Boolean(saving)}>{saving === look.id ? 'Saving…' : 'Save look'}</button></article>)}</div> : <p role="status">Add at least one top, bottom and pair of shoes to see outfit ideas.</p>}<AIStylist items={items} onGenerate={onGenerate} onSave={onSave}/><WardrobeGaps onAnalyze={onAnalyzeGaps}/><h2>Saved looks</h2>{saved.length ? <ul>{saved.map(outfit => <li key={outfit._id}>{outfit.name} · {outfit.itemIds.length} pieces <button type="button" onClick={() => markWorn(outfit)} disabled={Boolean(saving)}>{saving === outfit._id ? 'Recording…' : 'Mark worn today'}</button></li>)}</ul> : <p>No looks saved yet.</p>}<h2>Outfit planner</h2><form onSubmit={schedule} className="tools"><label>Date<input type="date" required value={plannedFor} onChange={event => setPlannedFor(event.target.value)}/></label><label>Saved look<select required value={selectedLook} onChange={event => setSelectedLook(event.target.value)}><option value="">Choose a look</option>{saved.map(outfit => <option key={outfit._id} value={outfit._id}>{outfit.name}</option>)}</select></label><button type="submit" disabled={Boolean(saving)||!saved.length}>Plan look</button></form>{plans.length ? <ul>{plans.map(plan => <li key={plan.plannedFor}>{plan.plannedFor} · {saved.find(outfit => outfit._id === plan.outfit)?.name || 'Saved look'} <button type="button" onClick={() => remove(plan.plannedFor)} disabled={Boolean(saving)}>Remove</button></li>)}</ul> : <p>No looks planned yet.</p>}<h2>Wear diary</h2>{wearEntries.length ? <ul>{wearEntries.map(entry => <li key={entry._id}>{entry.wornOn} · {saved.find(outfit => outfit._id === entry.outfit)?.name || 'Saved look'}</li>)}</ul> : <p>No wears recorded yet.</p>}</section>;
}
