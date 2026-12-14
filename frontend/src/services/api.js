const API_BASE=import.meta.env.VITE_API_URL||'http://localhost:5000/api';
export const getToken=()=>localStorage.getItem('velora_auth_token')||'';
export const setToken=t=>t?localStorage.setItem('velora_auth_token',t):localStorage.removeItem('velora_auth_token');
export async function api(path,{method='GET',body}={}){const r=await fetch(`${API_BASE}${path}`,{method,headers:{'Content-Type':'application/json',...(getToken()?{Authorization:`Bearer ${getToken()}`}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.message||`Request failed (${r.status})`);return data}
export const authApi={login:body=>api('/auth/login',{method:'POST',body}),signup:body=>api('/auth/signup',{method:'POST',body}),me:()=>api('/auth/me')};
export const wardrobeApi={get:()=>api('/wardrobe'),save:items=>api('/wardrobe',{method:'PUT',body:{items}}),create:item=>api('/wardrobe/items',{method:'POST',body:{item}}),getOne:id=>api(`/wardrobe/items/${encodeURIComponent(id)}`),update:(id,item)=>api(`/wardrobe/items/${encodeURIComponent(id)}`,{method:'PATCH',body:{item}}),remove:id=>api(`/wardrobe/items/${encodeURIComponent(id)}`,{method:'DELETE'})};
export const dataApi={get:kind=>api(`/data/${kind}`),save:(kind,data)=>api(`/data/${kind}`,{method:'PUT',body:{data}})};
export const aiApi={status:()=>api('/ai/status'),generate:request=>api('/ai/generate',{method:'POST',body:{request}}),gaps:()=>api('/ai/gaps',{method:'POST',body:{}})};

export const partnerApi={mine:()=>api('/partner/products/mine'),submit:data=>api('/partner/products',{method:'POST',body:data}),shop:()=>api('/partner/products/shop'),admin:()=>api('/partner/products/admin'),review:(id,status)=>api(`/partner/products/admin/${id}`,{method:'PATCH',body:{status}})};
