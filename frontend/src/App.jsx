import React, { useState } from 'react';
import TopBar from './components/TopBar.jsx';
import Hero from './components/Hero.jsx';
import { initialItems } from './data/items.js';
import ProductCard from './components/ProductCard.jsx';
export default function App(){
const [page,setPage]=useState('Discover');
const items=initialItems;
const [query,setQuery]=useState('');const [category,setCategory]=useState('All');const shown=items.filter(x=>(category==='All'||x.category===category)&&x.name.toLowerCase().includes(query.trim().toLowerCase()));
return <><TopBar page={page} onNavigate={setPage}/><main>{page==='Discover'?<Hero onExplore={()=>setPage('Wardrobe')}/>:<section><h1>My wardrobe</h1><div className="tools"><label>Search pieces<input value={query} onChange={e=>setQuery(e.target.value)} /></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{['All','Tops','Bottoms','Outerwear','Shoes','Accessories'].map(x=><option key={x}>{x}</option>)}</select></label></div><p>{shown.length} pieces</p><div className="grid">{shown.map(item=><ProductCard key={item.id} item={item}/>)}</div>{shown.length===0&&<p>No pieces match. Try another search or category.</p>}</section>}</main></>}
