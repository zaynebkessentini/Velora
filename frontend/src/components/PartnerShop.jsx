import React from 'react';

export default function PartnerShop({ products, error }) {
  return <section><h1>Partner shop</h1><p>Products shown here have been reviewed and approved.</p>{error && <p role="alert">{error}</p>}{products.length ? <div className="grid">{products.map(product => <article key={product._id}><h2>{product.name}</h2><p>{product.brand} · {product.category}</p>{product.url && <a href={product.url} target="_blank" rel="noopener noreferrer">View product</a>}</article>)}</div> : <p>No approved products yet.</p>}</section>;
}
