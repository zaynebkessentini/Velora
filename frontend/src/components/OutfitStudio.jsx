import React, { useMemo, useState } from 'react';

const slots = [
  { key: 'top', label: 'Top', accepts: x => ['Tops', 'Knitwear'].includes(x.category) },
  { key: 'bottom', label: 'Bottom', accepts: x => x.category === 'Bottoms' },
  { key: 'outerwear', label: 'Outerwear', accepts: x => x.category === 'Outerwear' },
  { key: 'shoes', label: 'Shoes', accepts: x => x.category === 'Shoes' },
  { key: 'bag', label: 'Bag', accepts: x => x.category === 'Accessories' && /bag/i.test(x.name) },
  { key: 'accessory', label: 'Accessory', accepts: x => x.category === 'Accessories' && !/bag/i.test(x.name) },
];
const colourPairs = { blue:['sand','ecru','white','charcoal','navy','brown','ivory'], forest:['sand','ecru','oatmeal','black'], rust:['navy','ecru','sand'], burgundy:['grey','black','white','denim','navy'], black:['white','grey','denim','blue','burgundy','ivory'], olive:['white','ecru','navy','sand','black'], indigo:['white','sand','grey','brown','navy','ivory'], tan:['navy','white','denim','olive','black'], silver:['black','white','navy','grey'] };
const neutral = ['white','ivory','sand','ecru','charcoal','navy','black','grey','oatmeal','brown'];
const occasions = ['Everyday','Work','Weekend','Evening'];
const styles = ['Any style','minimal','smart-casual','streetwear','classic','casual'];
const seasons = ['Any season','Spring','Summer','Autumn','Winter'];
const colorHex = value => ({white:'#f4f0e8',ivory:'#eee5d5',sand:'#c9b394',ecru:'#dfd1bb',charcoal:'#45413e',navy:'#26334a',black:'#292725',grey:'#9a9994',oatmeal:'#c9bda9',brown:'#684735',tan:'#a66e45',blue:'#829ab9',indigo:'#34445e',forest:'#425b4c',rust:'#a75e42',burgundy:'#713e4b',olive:'#73734e',silver:'#aaa9a6'})[String(value||'sand').toLowerCase()] || '#c9b394';
function itemScore(item, chosen, { occasion, style, season }) {
 let score = neutral.includes((item.color || '').toLowerCase()) ? 2 : 0;
 chosen.forEach(other => { if (!other || other.id === item.id) return; if (item.color === other.color) score -= 2; if (colourPairs[item.color]?.includes(other.color) || colourPairs[other.color]?.includes(item.color)) score += 5; if (item.formality != null && other.formality != null) score += Math.max(0,3-Math.abs(item.formality-other.formality)); if (item.style?.some(tag=>other.style?.includes(tag))) score += 3; });
 if(style!=='Any style'&&item.style?.includes(style))score+=4;
 if(season!=='Any season')score+=item.season?.includes(season)?4:item.season?.includes('All season')?2:-5;
 if(occasion==='Work')score+=item.formality>=4?4:item.formality<=2?-3:1;
 if(occasion==='Evening'&&['black','burgundy','charcoal','silver','brown'].includes(item.color))score+=2;
 if(occasion==='Weekend'&&item.formality<=3)score+=2;
 if(occasion==='Everyday'&&item.formality>=2&&item.formality<=4)score+=2;
 return score;
}
function Figure({items,gender,onPick}) {
 const top=items.top,bottom=items.bottom,outer=items.outerwear,shoes=items.shoes;
 const topC=colorHex(top?.color),bottomC=colorHex(bottom?.color),outerC=colorHex(outer?.color),shoeC=colorHex(shoes?.color);
 const female=gender==='female';
 return <svg className="fashion-figure" viewBox="0 0 360 590" role="img" aria-label={`${female?'Female':'Male'} illustrated figure wearing the selected outfit`}>
  <ellipse cx="180" cy="562" rx="83" ry="15" fill="#d8cfc2" opacity=".65"/>
  {/* neck, head and hair */}<path d="M160 92 Q180 78 200 92 L198 126 Q180 143 162 126Z" fill="#d8b79e"/><ellipse cx="180" cy="65" rx={female?39:37} ry="48" fill="#e5c7ad" stroke="#292622" strokeWidth="2"/><path d={female?'M143 70 Q132 2 180 8 Q230 3 219 80 L208 45 Q180 28 151 48Z':'M144 53 Q143 8 180 12 Q220 12 216 57 L205 38 Q178 23 151 43Z'} fill="#302b2b"/>
  {/* arms */}<path d="M137 160 Q116 178 108 236 L96 319 Q94 337 108 340 Q120 341 124 323 L147 244Z" fill="#e5c7ad" stroke="#292622" strokeWidth="2"/><path d="M223 160 Q244 178 252 236 L264 319 Q266 337 252 340 Q240 341 236 323 L213 244Z" fill="#e5c7ad" stroke="#292622" strokeWidth="2"/>
  {/* torso and top */}<path d="M145 132 Q180 145 215 132 L239 168 Q224 205 225 278 L135 278 Q136 205 121 168Z" fill={topC} stroke="#292622" strokeWidth="2.5"/><path d="M158 137 L180 165 L202 137" fill="none" stroke="#a79a88" strokeWidth="2"/>
  {/* jacket / outer layer */}{outer&&<><path d="M137 143 L111 158 L103 292 L137 305 L153 205 L180 239 L207 205 L223 305 L257 292 L249 158 L223 143 L202 159 L180 188 L158 159Z" fill={outerC} stroke="#292622" strokeWidth="2.5"/><path d="M180 188 L180 300 M153 205 L166 225 M207 205 L194 225" stroke="#756858" strokeWidth="2" fill="none"/></>}
  {/* lower body */}{female&&bottom?.name?.toLowerCase().includes('skirt')?<path d="M137 275 L223 275 L246 447 Q180 474 114 447Z" fill={bottomC} stroke="#292622" strokeWidth="2.5"/>:<><path d="M137 273 L180 281 L176 461 L145 461 L126 300Z" fill={bottomC} stroke="#292622" strokeWidth="2.5"/><path d="M180 281 L223 273 L234 300 L215 461 L184 461Z" fill={bottomC} stroke="#292622" strokeWidth="2.5"/><path d="M180 285 L180 455" stroke="#74685a" strokeWidth="1.5"/></>}
  {/* shoes */}<path d="M145 456 L176 456 L176 510 Q168 523 127 520 Q118 517 128 507Z" fill={shoeC} stroke="#292622" strokeWidth="2.5"/><path d="M184 456 L215 456 L232 507 Q242 517 231 520 Q190 523 184 510Z" fill={shoeC} stroke="#292622" strokeWidth="2.5"/><path d="M129 510 Q151 516 176 510 M184 510 Q208 516 232 510" stroke="#fff" strokeWidth="3"/>
  {items.bag&&<><path d="M218 185 Q248 185 258 232 L242 294" fill="none" stroke="#5a4030" strokeWidth="7"/><rect x="224" y="222" width="48" height="55" rx="8" fill={colorHex(items.bag.color)} stroke="#292622" strokeWidth="2"/></>}
  {slots.filter(s=>items[s.key]).map((s,i)=>{const pos={top:[180,187],bottom:[181,360],outerwear:[112,240],shoes:[218,505],bag:[259,251],accessory:[220,112]}[s.key];return <g key={s.key} className="figure-hotspot" onClick={()=>onPick(s.key)}><circle cx={pos[0]} cy={pos[1]} r="13" fill="#f9f3ea" stroke="#8c7762" strokeWidth="1.5"/><text x={pos[0]} y={pos[1]+5} textAnchor="middle" fontSize="16" fill="#4c4035">+</text></g>})}
 </svg>;
}
export default function OutfitStudio({items=[],gender='male',onAiGenerate=null}) {
 const [occasion,setOccasion]=useState('Everyday'),[style,setStyle]=useState('Any style'),[season,setSeason]=useState('Any season');
 const [fixed,setFixed]=useState({}),[look,setLook]=useState({}),[seed,setSeed]=useState(0),[generated,setGenerated]=useState(false),[view,setView]=useState('figure'),[activeSlot,setActiveSlot]=useState('top');
 const [aiBusy,setAiBusy]=useState(false),[aiAnalysis,setAiAnalysis]=useState(''),[aiProvider,setAiProvider]=useState(''),[aiError,setAiError]=useState('');
 const settings={occasion,style,season};
 const choices=useMemo(()=>Object.fromEntries(slots.map(slot=>[slot.key,items.filter(slot.accepts)])),[items]);
 const current=Object.fromEntries(Object.entries(look).map(([key,id])=>[key,items.find(item=>String(item.id)===String(id))]).filter(([,item])=>item));
 const outfitItems=slots.filter(slot=>current[slot.key]);
 const selectedCount=Object.values(fixed).filter(Boolean).length;
 function generate(){const next={};Object.entries(fixed).forEach(([key,id])=>{if(id)next[key]=items.find(item=>String(item.id)===String(id));});const selected=()=>Object.values(next).filter(Boolean);slots.forEach(slot=>{if(next[slot.key])return;const candidates=choices[slot.key]||[];if(!candidates.length)return;if(slot.key==='outerwear'&&season==='Summer')return;const ranked=candidates.map(item=>({item,score:itemScore(item,selected(),settings)+(((Number(item.id)*7+seed*3)%11)/100)})).sort((a,b)=>b.score-a.score);if(ranked.length)next[slot.key]=ranked[seed%Math.min(4,ranked.length)].item;});setLook(Object.fromEntries(Object.entries(next).map(([key,item])=>[key,item.id])));setSeed(v=>v+1);setGenerated(true);}
 async function generateWithAI(){if(!onAiGenerate){setAiError('Sign in to a personal account to use AI styling.');return;}setAiBusy(true);setAiError('');setAiAnalysis('');try{const request=`Occasion: ${occasion}. Style: ${style}. Season: ${season}. Keep pinned pieces: ${JSON.stringify(fixed)}. Build a cohesive outfit.`;const result=await onAiGenerate(request);const next={...result.slots};Object.entries(fixed).forEach(([k,id])=>{if(id)next[k]=id});setLook(next);setAiAnalysis(result.analysis||'');setAiProvider(result.provider||'AI');setGenerated(true);setView('figure');}catch(e){setAiError(e.message||'AI generation failed.');}finally{setAiBusy(false)}}
 function clearSlot(key){setLook(prev=>({...prev,[key]:''}));setFixed(prev=>({...prev,[key]:''}));}
 function swap(key,id){setLook(prev=>({...prev,[key]:id||''}));}
 function swapNext(key){const list=choices[key]||[];if(list.length<2)return;const currentId=String(look[key]||'');const index=list.findIndex(item=>String(item.id)===currentId);const next=list[(index+1+list.length)%list.length];setLook(prev=>({...prev,[key]:next.id}));}
 const setPinned=(key,value)=>setFixed(prev=>({...prev,[key]:value||''}));
 return <section className="outfit-panel editorial-studio" id="outfit-studio">
  <div className="studio-controls"><p className="eyebrow">THE Velora STYLIST</p><h2>Build a look, <i>your way.</i></h2><p className="muted">Pin the pieces you love. The stylist completes the outfit around them.</p>
   <div className="studio-filters"><label className="studio-label">OCCASION<select value={occasion} onChange={e=>setOccasion(e.target.value)}>{occasions.map(x=><option key={x}>{x}</option>)}</select></label><label className="studio-label">STYLE<select value={style} onChange={e=>setStyle(e.target.value)}>{styles.map(x=><option key={x}>{x}</option>)}</select></label><label className="studio-label">SEASON<select value={season} onChange={e=>setSeason(e.target.value)}>{seasons.map(x=><option key={x}>{x}</option>)}</select></label></div>
   <div className="pin-heading"><strong>START WITH YOUR OWN PIECES</strong><span>{selectedCount} PINNED</span></div><div className="pin-grid">{slots.map(slot=><label className="studio-label pin-label" key={slot.key}>{slot.label}<select value={fixed[slot.key]||''} onChange={e=>setPinned(slot.key,e.target.value)}><option value="">Let stylist choose</option>{choices[slot.key].map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label>)}</div>
   <button className="dark-button generate-button" onClick={generate}>GENERATE A COMPLETE LOOK <span>↗</span></button>{onAiGenerate&&<button className="outline-button generate-button" onClick={generateWithAI} disabled={aiBusy}>{aiBusy?'ASKING YOUR AI STYLIST...':'GENERATE WITH AI + ANALYSIS ↗'}</button>}{aiError&&<p className="auth-error">{aiError}</p>}{aiAnalysis&&<div className="formula-card"><strong>AI STYLE ANALYSIS · {aiProvider}</strong><p>{aiAnalysis}</p></div>}
   {generated&&<p className="score-note">LOOK GENERATED · {selectedCount?`${selectedCount} PIECES KEPT`:'STYLIST SELECTED THE LOOK'}</p>}
   <button className="formula-toggle" onClick={()=>setView(v=>v==='formula'?'figure':'formula')}>HOW THE STYLIST DECIDES</button>
   {view==='formula'&&<div className="formula-card"><strong>THE STYLING SCORE</strong><p>Colour harmony, shared style tags, formality, occasion and season determine the suggestions. This is a transparent rule-based stylist, not an AI model.</p><ul><li>Known colour pairing: +5</li><li>Neutral base: +2</li><li>Shared style: +3</li><li>Season match: +4</li><li>Occasion/formality fit: up to +4</li></ul></div>}
  </div>
  <div className="look-workspace editorial-workspace">
   <div className="look-mode-bar"><span>Velora / THE LOOK</span><div className="look-mode-switch"><button className={view==='figure'?'selected':''} onClick={()=>setView('figure')}>ON THE FIGURE</button><button className={view==='board'?'selected':''} onClick={()=>setView('board')}>PIN BOARD</button></div><span>{outfitItems.length} PIECES</span></div>
   {!generated?<div className="editorial-empty"><span>✳</span><h3>Your look starts here.</h3><p>Choose your starting pieces and generate to see both outfit presentations.</p></div>:view==='figure'?<div className="figure-layout"><div className="figure-stage"><div className="figure-caption">THE LOOK · {gender==='female'?'WOMENSWEAR':'MENSWEAR'}</div><Figure items={current} gender={gender} onPick={setActiveSlot}/><div className="figure-foot">{outfitItems.length} PIECES · {occasion.toUpperCase()}</div></div><div className="outfit-piece-list"><div className="piece-list-title">OUTFIT PIECES</div>{slots.map(slot=>current[slot.key]&&<div className={`piece-list-row ${activeSlot===slot.key?'active':''}`} key={slot.key} onClick={()=>setActiveSlot(slot.key)}><img src={current[slot.key].image} alt=""/><div className="piece-meta"><strong>{current[slot.key].name}</strong><small>{current[slot.key].category.toUpperCase()}</small></div><button onClick={e=>{e.stopPropagation();swapNext(slot.key);setActiveSlot(slot.key);}}>Swap</button><button onClick={e=>{e.stopPropagation();clearSlot(slot.key)}}>Clear</button></div>)}</div></div>:<div className="pinboard-view"><div className="pinboard-grid">{slots.map(slot=>current[slot.key]&&<button className={`pinboard-card pin-${slot.key}`} key={slot.key} onClick={()=>{setActiveSlot(slot.key);setView('figure')}}><img src={current[slot.key].image} alt={current[slot.key].name}/><span>{current[slot.key].name}</span></button>)}</div><p className="pinboard-note">A PERSONAL EDIT · {occasion.toUpperCase()} · {outfitItems.length} PIECES</p></div>}
   {generated&&<div className="piece-editor"><div className="editor-heading"><strong>EDIT YOUR LOOK</strong><span>SWAP ANY PIECE</span></div>{slots.map(slot=><label className="edit-row" key={slot.key}><span>{slot.label}</span><select value={current[slot.key]?.id||''} onChange={e=>swap(slot.key,e.target.value)}><option value="">{['outerwear','bag','accessory'].includes(slot.key)?'Leave empty':'Choose item'}</option>{choices[slot.key].map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select><button type="button" className="outline-button" onClick={()=>clearSlot(slot.key)}>CLEAR</button></label>)}</div>}
  </div>
 </section>;
}
