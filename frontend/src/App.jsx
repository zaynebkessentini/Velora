import React, { useState, useEffect } from 'react';
import TopBar from './components/TopBar.jsx';
import Hero from './components/Hero.jsx';
import { initialItems } from './data/items.js';
import ProductCard from './components/ProductCard.jsx';
import AddWardrobeItem from './components/AddWardrobeItem.jsx';
import AuthPage from './components/AuthPage.jsx';
import * as authService from './services/authService.js';
const sessionKey = 'velora-session-token';
function readToken(){try{return sessionStorage.getItem(sessionKey)||''}catch{return ''}}
function saveToken(token){try{if(token)sessionStorage.setItem(sessionKey,token);else sessionStorage.removeItem(sessionKey)}catch{/* Keep the in-memory session. */}}
export default function App(){
const [page,setPage]=useState('Discover');
const [user,setUser]=useState(null);
const [token,setToken]=useState(readToken);
const [checkingSession,setCheckingSession]=useState(Boolean(readToken()));
async function handleAuth(mode, details){
 if(mode==='signup') await authService.signup(details);
 const signedIn=await authService.login({email:details.email,password:details.password});
 saveToken(signedIn.token);setUser(signedIn.user);setToken(signedIn.token);
}
function handleLogout(){saveToken('');setToken('');setUser(null);setCheckingSession(false);setPage('Discover')}
useEffect(()=>{
 if(!token){setCheckingSession(false);return}
 let cancelled=false;setCheckingSession(true);
 authService.getMe(token).then(({user:verified})=>{if(!cancelled)setUser(verified)}).catch(()=>{if(!cancelled){saveToken('');setUser(null);setToken('')}}).finally(()=>{if(!cancelled)setCheckingSession(false)});
 return()=>{cancelled=true};
},[token]);
const [items,setItems]=useState(()=>{try{const saved=JSON.parse(localStorage.getItem('velora-starter-items'));return Array.isArray(saved)&&saved.every(x=>x && typeof x.id==='string' && typeof x.name==='string' && typeof x.category==='string' && typeof x.color==='string')?saved:initialItems}catch{return initialItems}}); const [warning,setWarning]=useState('');
useEffect(()=>{try{localStorage.setItem('velora-starter-items',JSON.stringify(items));setWarning('')}catch{setWarning('Changes are available for this session only: browser storage is unavailable.')}},[items]);
const [query,setQuery]=useState('');const [category,setCategory]=useState('All');const shown=items.filter(x=>(category==='All'||x.category===category)&&x.name.toLowerCase().includes(query.trim().toLowerCase()));
let content;
if(page==='Discover') content=<Hero onExplore={()=>setPage('Wardrobe')}/>;
else if(checkingSession) content=<p role="status">Checking your session…</p>;
else if(page==='Account') content=<AuthPage user={user} onLogout={handleLogout} onSubmit={handleAuth}/>;
else if(!user) content=<><p className="notice">Sign in to open your wardrobe.</p><AuthPage user={null} onLogout={handleLogout} onSubmit={handleAuth}/></>;
else content=<section><h1>My wardrobe</h1><div className="tools"><label>Search pieces<input value={query} onChange={e=>setQuery(e.target.value)} /></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{['All','Tops','Bottoms','Outerwear','Shoes','Accessories'].map(x=><option key={x}>{x}</option>)}</select></label></div><AddWardrobeItem onAdd={item=>setItems(old=>[...old,{...item,id:crypto.randomUUID()}])}/>{warning&&<p role="status">{warning}</p>}<p className="notice">Saved on this browser only.</p><p>{shown.length} pieces</p><div className="grid">{shown.map(item=><ProductCard key={item.id} item={item}/>)}</div>{shown.length===0&&<p>No pieces match. Try another search or category.</p>}</section>;
return <><TopBar page={page} onNavigate={setPage}/><main>{content}</main></>}
