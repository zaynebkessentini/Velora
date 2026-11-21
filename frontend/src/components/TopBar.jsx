import React from 'react';
export default function TopBar({page,onNavigate}){return <header><strong>Velora</strong><nav aria-label="Main navigation">{['Discover','Wardrobe','Account'].map(name=><button key={name} aria-current={page===name?'page':undefined} onClick={()=>onNavigate(name)}>{name}</button>)}</nav></header>}
