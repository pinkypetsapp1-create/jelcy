/* Service worker de Jelcy: guarda la app para abrirla rápido y sin conexión.
   Archivos propios: primero la caché y se actualiza en segundo plano. */
const CACHE='jelcy-v1';
const CORE=['./','index.html','styles.css','data.js','core.js','aesan.js','public.js','inicio.js','plan.js','alimentos.js','biblioteca.js','chat.js','perfil.js','app.js','manifest.webmanifest','img/icono.png','img/icono-192.png','img/logo.webp','img/logo-oscuro.webp','img/nutria-cara.webp','img/jelcy-sola.webp','img/jelcy-busto.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res.ok&&res.status===200)c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
