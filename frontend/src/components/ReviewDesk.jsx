import React, { useState } from 'react';
import { partnerApi } from '../services/api.js';
export default function ReviewDesk({ products, setProducts }) {
  const [error, setError] = useState('');
  const pending = products.filter((p) => p.status === 'pending');
  const update = async (id, status) => {
    try {
      const r = await partnerApi.review(id, status);
      setProducts((v) => v.map((p) => (p.id === id ? r.product : p)));
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <section className="page-space">
      <p className="eyebrow">VELORA INTERNAL / ADMIN MODERATION</p>
      <h1 className="page-title">
        The review <i>desk.</i>
      </h1>
      <p className="muted">
        Partner submissions are stored in Atlas and moderation is protected by backend admin authorization.
      </p>
      {error && <p className="auth-error">{error}</p>}
      <div className="partner-stats">
        <div>
          <b>{pending.length}</b>
          <span>AWAITING REVIEW</span>
        </div>
        <div>
          <b>{products.filter((p) => p.status === 'approved').length}</b>
          <span>APPROVED</span>
        </div>
        <div>
          <b>{products.filter((p) => p.status === 'rejected').length}</b>
          <span>REJECTED</span>
        </div>
      </div>
      {pending.length ? (
        pending.map((p) => (
          <article className="review-card" key={p.id}>
            <img src={p.image} alt={p.name} />
            <div>
              <p className="eyebrow">{p.brand}</p>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <small>
                {p.price} · {p.url}
              </small>
              <div className="review-actions">
                <button className="dark-button" onClick={() => update(p.id, 'approved')}>
                  APPROVE & FEATURE
                </button>
                <button className="outline-button" onClick={() => update(p.id, 'rejected')}>
                  REJECT
                </button>
              </div>
            </div>
          </article>
        ))
      ) : (
        <p className="empty-partner">No submissions waiting for review.</p>
      )}
    </section>
  );
}
