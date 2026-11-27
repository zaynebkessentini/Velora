import React from 'react';
export default function ProductCard({item,onOpen}){return <article><div className="swatch" style={{backgroundColor:item.color}} aria-label={`${item.name} colour swatch`}/><p>{item.category}</p><h2>{item.name}</h2>{onOpen&&<button type="button" onClick={onOpen} aria-label={`View details for ${item.name}`}>View details</button>}</article>}
