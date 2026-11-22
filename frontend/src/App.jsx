import React, { useState, useEffect } from 'react';
import TopBar from './components/TopBar.jsx';
import Hero from './components/Hero.jsx';
import { initialItems } from './data/items.js';
import ProductCard from './components/ProductCard.jsx';
import AddWardrobeItem from './components/AddWardrobeItem.jsx';
import AuthPage from './components/AuthPage.jsx';
import * as authService from './services/authService.js';
export default function App(){
const [page,setPage]=useState('Discover');
const [user,setUser]=useState(null);
const [token,setToken]=useState('');
async function handleAuth(mode, details){
 if(mode==='signup') { await authService.signup(details); const signedIn=await authService.login({email:details.email,password:details.password}); setUser(signedIn.user); setToken(signedIn.token); }
 else { const signedIn=await authService.login(details); setUser(signedIn.user); setToken(signedIn.token); }
}
useEffect(()=>{if(token) authService.getMe(token).then(({user})=>setUser(user)).catch(()=>{setUser(null);setToken('')})},[token]);
const [items,setItems]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem('velora-starter-items'));return Array.isArray(saved)&&saved.every(x=>x && typeof x.id==='string' && typeof x.name==='string' && typeof x.category==='string' && typeof x.color==='string')?saved:initialItems}catch{return initialItems}}); const [warning,setWarning]=useState('');
useEffect(()=>{try{localStorage.setItem('velora-starter-items',JSON.stringify(items));setWarning('')}catch{setWarning('Changes are available for this session only: browser storage is unavailable.')}},[items]);
const [query,setQuery]=useState('');const [category,setCategory]=useState('All');const shown=items.filter(x=>(category==='All'||x.category===category)&&x.name.toLowerCase().includes(query.trim().toLowerCase()));
return <><TopBar page={page} onNavigate={setPage}/><main>{page==='Discover'?<Hero onExplore={()=>setPage('Wardrobe')}/>:page==='Account'?<AuthPage user={user} onLogout={()=>{setUser(null);setToken('')}} onSubmit={handleAuth}/>:<section><h1>My wardrobe</h1><div className="tools"><label>Search pieces<input value={query} onChange={e=>setQuery(e.target.value)} /></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{['All','Tops','Bottoms','Outerwear','Shoes','Accessories'].map(x=><option key={x}>{x}</option>)}</select></label></div><AddWardrobeItem onAdd={item=>setItems(old=>[...old,{...item,id:crypto.randomUUID()}])}/>{warning&&<p role="status">{warning}</p>}<p className="notice">Saved on this browser only.</p><p>{shown.length} pieces</p><div className="grid">{shown.map(item=><ProductCard key={item.id} item={item}/>)}</div>{shown.length===0&&<p>No pieces match. Try another search or category.</p>}</section>}</main></>}
