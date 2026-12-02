import React from 'react';
export default function TopBar({page,onNavigate}){return <header><strong>Velora</strong><nav aria-label="Main navigation">{['Discover','Wardrobe','Outfits','Insights','Shopping','Account'].map(name=><button key={name} aria-current={page===name?'page':undefined} onClick={()=>onNavigate(name)}>{name}</button>)}</nav></header>}
