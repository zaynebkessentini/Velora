import React, { useState } from 'react';

export default function AIStylist({ items, onGenerate, onSave }) {
  const [occasion, setOccasion] = useState('everyday');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function generate(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { setResult(await onGenerate(occasion)); }
    catch (reason) { setError(reason.message || 'Could not generate looks.'); }
    finally { setBusy(false); }
  }
  async function save(outfit, index) {
    setBusy(true); setError('');
    try { await onSave(`Stylist look ${index + 1}`, outfit.itemIds); }
    catch (reason) { setError(reason.message || 'Could not save this look.'); }
    finally { setBusy(false); }
  }
  const byId = new Map(items.map(item => [item.id, item]));
  return <section><h2>Stylist ideas</h2><form onSubmit={generate}><label>Occasion<input required maxLength="60" value={occasion} onChange={event => setOccasion(event.target.value)}/></label><button type="submit" disabled={busy}>{busy ? 'Thinking…' : 'Suggest looks'}</button></form>{error && <p role="alert">{error}</p>}{result?.notice && <p role="status">{result.notice}</p>}{result && (result.outfits.length ? <div className="grid">{result.outfits.map((outfit, index) => <article key={outfit.itemIds.join('-')}><h3>Idea {index + 1}</h3><ul>{outfit.itemIds.map(id => <li key={id}>{byId.get(id)?.name || 'Wardrobe piece'}</li>)}</ul><p>{outfit.reason}</p><button type="button" disabled={busy} onClick={() => save(outfit, index)}>Save look</button></article>)}</div> : <p>Add a top, bottom and shoes to get suggestions.</p>)}</section>;
}
