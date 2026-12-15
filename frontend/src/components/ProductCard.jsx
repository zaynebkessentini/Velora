import React from 'react';
import Card from 'react-bootstrap/Card';
export default function ProductCard({ item, onToggle, selected = false }) {
  return (
    <Card as="article" bsPrefix="product">
      <div className="product-image">
        <img src={item.image} alt={item.name} />
        <button
          className={'heart ' + (selected ? 'chosen' : '')}
          onClick={() => onToggle(item.id)}
          aria-label="Toggle favorite"
        >
          {selected ? '♥' : '♡'}
        </button>
      </div>
      <div className="product-meta">
        <span>{item.category}</span>
        <span>{item.color}</span>
      </div>
      <h3>{item.name}</h3>
    </Card>
  );
}
