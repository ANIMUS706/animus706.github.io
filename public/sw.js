// Offline cache: network-first fallback to cache for same-origin GETs.
const K='sh-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(K).then(k=>k.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
