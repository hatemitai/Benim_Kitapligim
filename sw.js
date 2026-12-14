'use strict';
const CACHE = 'buket-kitapligi-shell-v4-20261214';
const BASE = new URL('./', self.location.href);
const SHELL = ['./','./index.html','./css/styles.css?v=4.0.0','./css/kitaplik-3d.css?v=4.0.0','./js/app.js?v=4.0.0','./assets/logo.webp','./assets/icons/icon-192.png','./assets/icons/icon-512.png','./manifest.webmanifest','./data/books.json','./config.json'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(()=>self.skipWaiting())); });
self.addEventListener('activate', event => { event.waitUntil(Promise.all([caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith('buket-kitapligi-shell-')&&k!==CACHE).map(k=>caches.delete(k)))),self.clients.claim()])); });
self.addEventListener('fetch', event => {
 const r=event.request; if(r.method!=='GET')return;
 const url=new URL(r.url); if(url.origin!==self.location.origin||!url.pathname.startsWith(BASE.pathname))return;
 const isData=url.pathname.endsWith('/data/books.json')||url.pathname.endsWith('/config.json');
 if(isData){event.respondWith(fetch(r).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(r,copy));}return response;}).catch(()=>caches.match(r,{ignoreSearch:true})));return;}
 if(r.mode==='navigate'){event.respondWith(fetch(r).catch(()=>caches.match('./index.html')));return;}
 const isImage=/\.(?:webp|jpg|jpeg|png|svg)$/.test(url.pathname);
 const network=()=>fetch(r).then(response=>{if(response.ok&&response.type==='basic'){const copy=response.clone();caches.open(CACHE).then(c=>c.put(r,copy));}return response;});
 event.respondWith(isImage ? caches.match(r).then(cached=>cached||network()) : network().catch(()=>caches.match(r)));
});
