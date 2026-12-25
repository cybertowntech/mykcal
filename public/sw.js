// Caches only this site's own files. Supabase and AI requests always go to the network.
const C="mykcal-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==location.origin)return;
  const save=res=>{if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res};
  if(u.pathname.includes("/_next/static/"))e.respondWith(caches.match(r).then(h=>h||fetch(r).then(save)));
  else e.respondWith(fetch(r).then(save).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match(self.registration.scope))));
});
