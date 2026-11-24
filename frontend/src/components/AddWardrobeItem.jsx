import React, {useState} from 'react';
export default function AddWardrobeItem({onAdd}){
 const [name,setName]=useState('');const [category,setCategory]=useState('Tops');const [color,setColor]=useState('#bcb4a4');const [error,setError]=useState('');const [saving,setSaving]=useState(false);
 async function submit(e){e.preventDefault();if(!name.trim()){setError('Enter an item name.');return}setSaving(true);setError('');try{await onAdd({name:name.trim(),category,color});setName('')}catch(error){setError(error.message||'Could not save this piece.')}finally{setSaving(false)}}
 return <form onSubmit={submit}><label>Item name<input required maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label>Item category<select value={category} onChange={e=>setCategory(e.target.value)}>{['Tops','Bottoms','Outerwear','Shoes','Accessories'].map(x=><option key={x}>{x}</option>)}</select></label><label>Colour<input type="color" value={color} onChange={e=>setColor(e.target.value)}/></label><button type="submit" disabled={saving}>{saving?'Saving…':'Add piece'}</button>{error&&<p role="alert">{error}</p>}</form>
}
