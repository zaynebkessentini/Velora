import React, { useState } from 'react';
import TopBar from './components/TopBar.jsx';
import Hero from './components/Hero.jsx';
import { initialItems } from './data/items.js';
import ProductCard from './components/ProductCard.jsx';
export default function App(){
const [page,setPage]=useState('Discover');
const items=initialItems;
const shown=items;
return <><TopBar page={page} onNavigate={setPage}/><main>{page==='Discover'?<Hero onExplore={()=>setPage('Wardrobe')}/>:<section><h1>My wardrobe</h1><p>{shown.length} pieces</p><div className="grid">{shown.map(item=><ProductCard key={item.id} item={item}/>)}</div>{shown.length===0&&<p>No pieces match. Try another search or category.</p>}</section>}</main></>}
