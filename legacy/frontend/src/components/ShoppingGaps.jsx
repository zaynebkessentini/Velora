import React, { useState } from 'react';

const categories = ['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'];
export default function ShoppingGaps({ gaps, onAdd, onRemove }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Tops');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function add(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await onAdd(name, category); setName(''); }
    catch (reason) { setError(reason.message || 'Could not add an item.'); }
    finally { setBusy(false); }
  }
  async function remove(id) {
    setBusy(true); setError('');
    try { await onRemove(id); }
    catch (reason) { setError(reason.message || 'Could not remove an item.'); }
    finally { setBusy(false); }
  }
  return <section><h1>Shopping gaps</h1><p>Keep track of pieces you want to add to your wardrobe.</p>{error && <p role="alert">{error}</p>}<form onSubmit={add}><label>Piece<input required maxLength="80" value={name} onChange={event => setName(event.target.value)}/></label><label>Category<select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select></label><button type="submit" disabled={busy}>Add to list</button></form>{gaps.length ? <ul>{gaps.map(gap => <li key={gap._id}>{gap.name} · {gap.category} <button type="button" disabled={busy} onClick={() => remove(gap._id)}>Remove</button></li>)}</ul> : <p>Your shopping list is empty.</p>}</section>;
}
