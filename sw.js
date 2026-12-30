// Páginas: siempre pide a internet; la copia guardada solo se usa si no hay señal
// Fotos de productos: se guardan en el equipo y no se vuelven a descargar
const C='ipos-v1', F='ipos-fotos-v1', MAX=500;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method==='GET'&&r.url.includes('/storage/v1/object/public/product-images/')){
    e.respondWith(foto(e));
    return;
  }
  if(r.mode!=='navigate')return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(C).then(x=>x.put('/',c))}return res}).catch(()=>caches.match('/')));
});
async function foto(e){
  const url=e.request.url;
  let cache,hit;
  try{cache=await caches.open(F);hit=await cache.match(url)}catch(x){}
  if(hit)return hit;
  let res;
  try{res=await fetch(url,{mode:'cors',credentials:'omit'})}catch(x){return fetch(e.request)}
  if(res.ok&&cache){
    const copia=res.clone();
    e.waitUntil(cache.put(url,copia).then(async()=>{
      const k=await cache.keys();
      for(let i=0;i<k.length-MAX;i++)await cache.delete(k[i]);
    }).catch(()=>{}));
  }
  return res;
}
