import React, { useState, useEffect } from 'react';
import TopBar from './components/TopBar.jsx';
import Hero from './components/Hero.jsx';
import { initialItems } from './data/items.js';
import ProductCard from './components/ProductCard.jsx';
import AddWardrobeItem from './components/AddWardrobeItem.jsx';
import AuthPage from './components/AuthPage.jsx';
import OutfitStudio from './components/OutfitStudio.jsx';
import WardrobeInsights from './components/WardrobeInsights.jsx';
import ShoppingGaps from './components/ShoppingGaps.jsx';
import PartnerProducts from './components/PartnerProducts.jsx';
import PartnerShop from './components/PartnerShop.jsx';
import AdminReview from './components/AdminReview.jsx';
import * as authService from './services/authService.js';
import * as wardrobeService from './services/wardrobeService.js';
import * as outfitApi from './services/outfitApi.js';
import * as wearApi from './services/wearApi.js';
import * as plannerApi from './services/plannerApi.js';
import * as gapApi from './services/gapApi.js';
import * as partnerApi from './services/partnerApi.js';
import * as aiApi from './services/aiApi.js';
import { organizeWardrobe } from './services/organizeWardrobe.js';
const sessionKey = 'velora-session-token';
const legacyKey = 'velora-starter-items';
function readLegacyItems(){
 try {const value=JSON.parse(localStorage.getItem(legacyKey));return Array.isArray(value)&&value.every(x=>x&&typeof x.id==='string'&&typeof x.name==='string'&&typeof x.category==='string'&&typeof x.color==='string')?value:[]} catch {return []}
}
function readToken(){try{return sessionStorage.getItem(sessionKey)||''}catch{return ''}}
function saveToken(token){try{if(token)sessionStorage.setItem(sessionKey,token);else sessionStorage.removeItem(sessionKey)}catch{/* Keep the in-memory session. */}}
export default function App(){
const [page,setPage]=useState('Discover');
const [selectedItemId,setSelectedItemId]=useState('');
const [user,setUser]=useState(null);
const [token,setToken]=useState(readToken);
const [checkingSession,setCheckingSession]=useState(Boolean(readToken()));
async function handleAuth(mode, details){
 if(mode==='signup') await authService.signup(details);
 const signedIn=await authService.login({email:details.email,password:details.password});
 saveToken(signedIn.token);setUser(signedIn.user);setToken(signedIn.token);
}
function handleLogout(){saveToken('');setToken('');setUser(null);setItems([]);setSavedOutfits([]);setWearEntries([]);setPlans([]);setGaps([]);setPartnerProducts([]);setReviewProducts([]);setSelectedItemId('');setCheckingSession(false);setPage('Discover')}
useEffect(()=>{
 if(!token){setCheckingSession(false);return}
 let cancelled=false;setCheckingSession(true);
 authService.getMe(token).then(({user:verified})=>{if(!cancelled)setUser(verified)}).catch(()=>{if(!cancelled){saveToken('');setUser(null);setToken('')}}).finally(()=>{if(!cancelled)setCheckingSession(false)});
 return()=>{cancelled=true};
},[token]);
const [items,setItems]=useState([]); const [warning,setWarning]=useState(''); const [loadingItems,setLoadingItems]=useState(false);
const [savedOutfits,setSavedOutfits]=useState([]);
const [wearEntries,setWearEntries]=useState([]);
const [plans,setPlans]=useState([]);
const [gaps,setGaps]=useState([]);
const [partnerProducts,setPartnerProducts]=useState([]);
const [shopProducts,setShopProducts]=useState([]);
const [shopError,setShopError]=useState('');
const [reviewProducts,setReviewProducts]=useState([]);
const [legacyItems,setLegacyItems]=useState(readLegacyItems); const [importing,setImporting]=useState(false);
useEffect(()=>{
 if(!user||!token){setItems([]);return}
 let cancelled=false;setLoadingItems(true);setWarning('');
 wardrobeService.list(token).then(({items:remote})=>{if(!cancelled)setItems(Array.isArray(remote)?remote:[])}).catch(error=>{if(!cancelled)setWarning(`Could not load your wardrobe: ${error.message}`)}).finally(()=>{if(!cancelled)setLoadingItems(false)});
 return()=>{cancelled=true};
},[user?.id,token]);
useEffect(()=>{
 if(!user||!token){setSavedOutfits([]);return}
 let cancelled=false;
 outfitApi.list(token).then(({outfits})=>{if(!cancelled)setSavedOutfits(outfits||[])}).catch(error=>{if(!cancelled)setWarning(`Could not load saved looks: ${error.message}`)});
 return()=>{cancelled=true};
},[user?.id,token]);
async function saveOutfit(name,itemIds){const {outfit}=await outfitApi.create(token,name,itemIds);setSavedOutfits(old=>[outfit,...old])}
useEffect(()=>{
 if(!user||!token){setWearEntries([]);return}
 let cancelled=false;
 wearApi.list(token).then(({entries})=>{if(!cancelled)setWearEntries(entries||[])}).catch(error=>{if(!cancelled)setWarning(`Could not load wear diary: ${error.message}`)});
 return()=>{cancelled=true};
},[user?.id,token]);
async function markWorn(outfitId){const now=new Date();const wornOn=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;const {entry}=await wearApi.record(token,outfitId,wornOn);setWearEntries(old=>[entry,...old])}
useEffect(()=>{
 if(!user||!token){setPlans([]);return}
 let cancelled=false;
 plannerApi.list(token).then(({plans:remote})=>{if(!cancelled)setPlans(remote||[])}).catch(error=>{if(!cancelled)setWarning(`Could not load outfit plans: ${error.message}`)});
 return()=>{cancelled=true};
},[user?.id,token]);
async function planOutfit(outfitId,plannedFor){const {plan}=await plannerApi.save(token,outfitId,plannedFor);setPlans(old=>[...old.filter(row=>row.plannedFor!==plannedFor),plan].sort((a,b)=>a.plannedFor.localeCompare(b.plannedFor)))}
async function removePlan(day){await plannerApi.remove(token,day);setPlans(old=>old.filter(row=>row.plannedFor!==day))}
useEffect(()=>{
 if(!user||!token){setGaps([]);return}
 let cancelled=false;
 gapApi.list(token).then(({gaps:remote})=>{if(!cancelled)setGaps(remote||[])}).catch(error=>{if(!cancelled)setWarning(`Could not load shopping list: ${error.message}`)});
 return()=>{cancelled=true};
},[user?.id,token]);
async function addGap(name,category){const {gap}=await gapApi.create(token,name,category);setGaps(old=>[gap,...old])}
async function removeGap(id){await gapApi.remove(token,id);setGaps(old=>old.filter(gap=>gap._id!==id))}
useEffect(()=>{
 if(user?.role!=='partner'||!token){setPartnerProducts([]);return}
 let cancelled=false;
 partnerApi.mine(token).then(({products})=>{if(!cancelled)setPartnerProducts(products||[])}).catch(error=>{if(!cancelled)setWarning(`Could not load partner products: ${error.message}`)});
 return()=>{cancelled=true};
},[user?.id,user?.role,token]);
async function submitProduct(product){const {product:created}=await partnerApi.submit(token,product);setPartnerProducts(old=>[created,...old])}
useEffect(()=>{
 let cancelled=false;
 partnerApi.shop().then(({products})=>{if(!cancelled)setShopProducts(products||[])}).catch(error=>{if(!cancelled)setShopError(`Could not load shop: ${error.message}`)});
 return()=>{cancelled=true};
},[]);
useEffect(()=>{
 if(user?.role!=='admin'||!token){setReviewProducts([]);return}
 let cancelled=false;
 partnerApi.adminList(token).then(({products})=>{if(!cancelled)setReviewProducts(products||[])}).catch(error=>{if(!cancelled)setWarning(`Could not load product reviews: ${error.message}`)});
 return()=>{cancelled=true};
},[user?.id,user?.role,token]);
async function reviewProduct(id,status){const {product}=await partnerApi.review(token,id,status);setReviewProducts(old=>old.map(row=>row._id===id?product:row));if(status==='approved')setShopProducts(old=>[product,...old])}
async function generateStylistLooks(occasion){return aiApi.generateOutfits(token,occasion)}
async function analyzeWardrobeGaps(){return aiApi.analyzeGaps(token)}
async function addItem(item){
 const saved=await wardrobeService.create(token,{...item,id:crypto.randomUUID()});
 setItems(old=>[...old,saved.item]);setWarning('');
}
async function toggleFavorite(item){
 try {const saved=await wardrobeService.update(token,item.id,{favorite:!Boolean(item.favorite)});setItems(old=>old.map(row=>row.id===item.id?saved.item:row));setWarning('')}
 catch(error){setWarning(`Could not update favorite: ${error.message}`)}
}
async function importBrowserItems(){
 setImporting(true);setWarning('');
 try {
  const remote=await wardrobeService.list(token);
  const known=new Set((remote.items||[]).map(item=>item.id));
  for(const item of legacyItems){
   if(known.has(item.id))continue;
   await wardrobeService.create(token,item);
   known.add(item.id);
  }
  const refreshed=await wardrobeService.list(token);
  setItems(refreshed.items||[]);
  localStorage.removeItem(legacyKey);setLegacyItems([]);
 }catch(error){setWarning(`Import stopped: ${error.message}. Your browser copy is still available; you can retry.`)}
 finally{setImporting(false)}
}
const [query,setQuery]=useState('');const [category,setCategory]=useState('All');const [favoritesOnly,setFavoritesOnly]=useState(false);const [sort,setSort]=useState('name');const shown=organizeWardrobe(items,{query,category,favoritesOnly,sort});
const selectedItem=items.find(item=>item.id===selectedItemId);
let content;
if(page==='Discover') content=<Hero onExplore={()=>setPage('Wardrobe')}/>;
else if(page==='Shop') content=<PartnerShop products={shopProducts} error={shopError}/>;
else if(checkingSession) content=<p role="status">Checking your session…</p>;
else if(page==='Account') content=<AuthPage user={user} onLogout={handleLogout} onSubmit={handleAuth}/>;
else if(!user) content=<><p className="notice">Sign in to open your wardrobe.</p><AuthPage user={null} onLogout={handleLogout} onSubmit={handleAuth}/></>;
else if(page==='Outfits') content=<OutfitStudio items={items} saved={savedOutfits} wearEntries={wearEntries} plans={plans} onSave={saveOutfit} onMarkWorn={markWorn} onPlan={planOutfit} onRemovePlan={removePlan} onGenerate={generateStylistLooks} onAnalyzeGaps={analyzeWardrobeGaps}/>;
else if(page==='Insights') content=<WardrobeInsights items={items} outfits={savedOutfits} wears={wearEntries}/>;
else if(page==='Shopping') content=<ShoppingGaps gaps={gaps} onAdd={addGap} onRemove={removeGap}/>;
else if(page==='Partner') content=user.role==='partner'?<PartnerProducts products={partnerProducts} onSubmit={submitProduct}/>:<p role="alert">Partner access required.</p>;
else if(page==='Review') content=user.role==='admin'?<AdminReview products={reviewProducts} onReview={reviewProduct}/>:<p role="alert">Admin access required.</p>;
else if(selectedItemId) content=<section><button type="button" onClick={()=>setSelectedItemId('')}>← Back to wardrobe</button>{selectedItem?<><h1>{selectedItem.name}</h1>{selectedItem.imageUrl?<img className="item-photo" src={selectedItem.imageUrl} alt={selectedItem.name}/>:<div className="swatch detail-swatch" style={{backgroundColor:selectedItem.color}} aria-label={`${selectedItem.name} colour swatch`}/>}<p>Category: {selectedItem.category}</p><p>Colour: {selectedItem.color}</p><button type="button" onClick={()=>toggleFavorite(selectedItem)} aria-pressed={Boolean(selectedItem.favorite)}>{selectedItem.favorite?'♥ Saved to favorites':'♡ Add to favorites'}</button></>:<><h1>Item not found</h1><p>This piece may have been removed from your wardrobe.</p></>}</section>;
else content=<section><h1>My wardrobe</h1><div className="tools"><label>Search pieces<input value={query} onChange={e=>setQuery(e.target.value)} /></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{['All','Tops','Bottoms','Outerwear','Shoes','Accessories'].map(x=><option key={x}>{x}</option>)}</select></label><label>Sort by<select value={sort} onChange={e=>setSort(e.target.value)}><option value="name">Name</option><option value="category">Category</option><option value="newest">Newest</option></select></label><label><span>Favorites</span><input type="checkbox" checked={favoritesOnly} onChange={e=>setFavoritesOnly(e.target.checked)}/> Only favorites</label></div><AddWardrobeItem onAdd={addItem}/>{legacyItems.length>0&&<div className="notice"><p>{legacyItems.length} pieces remain in this browser from the starter wardrobe. Import them into your account only if you want to keep them.</p><button type="button" onClick={importBrowserItems} disabled={importing||loadingItems}>{importing?'Importing…':'Import browser pieces'}</button></div>}<p className="notice">Saved to your account.</p>{loadingItems?<p role="status">Loading your wardrobe…</p>:<><p>{shown.length} pieces · {items.filter(item=>item.favorite).length} favorites</p><div className="grid">{shown.map(item=><ProductCard key={item.id} item={item} onOpen={()=>setSelectedItemId(item.id)} onToggleFavorite={()=>toggleFavorite(item)}/>)}</div>{shown.length===0&&<p role="status">{items.length===0?'Your wardrobe is empty. Add a piece above to get started.':'No pieces match. Try another search or category.'}</p>}</>}</section>;
return <><TopBar page={page} user={user} onNavigate={next=>{setSelectedItemId('');setPage(next)}}/><main id="main-content" tabIndex="-1">{warning&&<p className="notice" role="alert">{warning} <button type="button" onClick={()=>setWarning('')} aria-label="Dismiss message">Dismiss</button></p>}{content}</main></>}
