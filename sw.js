const CACHE='acik-iz-order-v15';
const FILES=['./','./index.html','./store.js','./menu.js','./cart.js','./checkout.js','./app.js','./tracking.js','./chatbot.js','./preorder.js','./manifest.webmanifest','./icon.svg'];

self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));
 self.skipWaiting();
});

self.addEventListener('activate',e=>{
 e.waitUntil(
  caches.keys().then(keys=>Promise.all(
   keys.filter(k=>k.startsWith('acik-iz-order-')&&k!==CACHE)
   .map(k=>caches.delete(k))
  ))
 );
 self.clients.claim();
});

self.addEventListener('fetch',e=>{
 e.respondWith(
  fetch(e.request).then(r=>{
   if(r.ok){
    const copy=r.clone();
    caches.open(CACHE).then(c=>c.put(e.request,copy));
   }
   return r;
  }).catch(()=>caches.match(e.request))
 );
});
