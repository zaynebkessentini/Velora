import React, { useState } from 'react';

export default function AdminReview({ products, onReview }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const pending = products.filter(product => product.status === 'pending');
  async function review(product, status) {
    setBusy(product._id); setError('');
    try { await onReview(product._id, status); }
    catch (reason) { setError(reason.message || 'Review failed.'); }
    finally { setBusy(''); }
  }
  return <section><h1>Product review</h1><p>Review partner submissions before publishing them.</p>{error && <p role="alert">{error}</p>}{pending.length ? <div className="grid">{pending.map(product => <article key={product._id}><h2>{product.name}</h2><p>{product.brand} · {product.category}</p>{product.url && <a href={product.url} target="_blank" rel="noopener noreferrer">View submitted URL</a>}<div className="tools"><button type="button" disabled={Boolean(busy)} onClick={() => review(product, 'approved')}>Approve</button><button type="button" disabled={Boolean(busy)} onClick={() => review(product, 'rejected')}>Reject</button></div></article>)}</div> : <p>No pending submissions.</p>}</section>;
}
