import React, { useState } from 'react';
import TopBar from './components/TopBar.jsx';
import Hero from './components/Hero.jsx';
export default function App(){
const [page,setPage]=useState('Discover');
return <><TopBar page={page} onNavigate={setPage}/><main>{page==='Discover'?<Hero onExplore={()=>setPage('Wardrobe')}/>:<section><h1>My wardrobe</h1><p>Your collection starts here.</p></section>}</main></>}
