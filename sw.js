const PREFIX='chronicle-pages-'+self.registration.scope+'-';
const CACHE=PREFIX+'v3';
const FILES=['./','./index.html','./styles.css?v=3','./app.js?v=3','./collections.js?v=3','./studio.js?v=3','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(event.request.mode==='navigate'){event.respondWith(fetch(event.request).catch(()=>caches.match('./index.html')));return}
 event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)));
});
