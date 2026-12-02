import React, { useState } from 'react';

const categories = ['Tops', 'Bottoms', 'Outerwear', 'Shoes', 'Accessories'];
export default function PartnerProducts({ products, onSubmit }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Tops');
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await onSubmit({ name, category, url }); setName(''); setUrl(''); }
    catch (reason) { setError(reason.message || 'Could not submit product.'); }
    finally { setBusy(false); }
  }
  return <section><h1>Partner products</h1><p>Submit products for review before they appear publicly.</p>{error && <p role="alert">{error}</p>}<form onSubmit={submit}><label>Product name<input required minLength="2" maxLength="120" value={name} onChange={event => setName(event.target.value)}/></label><label>Category<select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select></label><label>Product URL<input type="url" maxLength="2048" value={url} onChange={event => setUrl(event.target.value)}/></label><button type="submit" disabled={busy}>Submit for review</button></form><h2>Your submissions</h2>{products.length ? <ul>{products.map(product => <li key={product._id}>{product.name} · {product.category} · {product.status}</li>)}</ul> : <p>No products submitted yet.</p>}</section>;
}
