import React from 'react';
export default function ProductCard({item}){return <article><div className="swatch" style={{backgroundColor:item.color}} aria-label={`${item.name} colour swatch`}/><p>{item.category}</p><h2>{item.name}</h2></article>}
