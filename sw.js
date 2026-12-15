'use strict';
const PREFIX='lumivex-pwa-', CACHE=PREFIX+'20261215-v1';
const root=new URL('./',self.location.href);
const page=new URL('index.html',root).href;
const core=['index.html','manifest.webmanifest','assets/app-icon-192.svg','assets/app-icon-512.svg','assets/brand.webp','assets/brand-film.webp','assets/foldy.webp','assets/snug.webp'].map(p=>new URL(p,root).href);
self.addEventListener('install',event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(core.map(url=>new Request(url,{cache:'reload'})));await self.skipWaiting()})())});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==root.origin||!url.pathname.startsWith(root.pathname)||req.headers.has('range')||req.destination==='video'||req.destination==='audio'||/\.mp4$/i.test(url.pathname))return;
  if(req.mode==='navigate'){
    event.respondWith((async()=>{try{const response=await fetch(req,{cache:'no-cache'});if(response.ok){const cache=await caches.open(CACHE);await cache.put(page,response.clone())}return response}catch{const cache=await caches.open(CACHE);return await cache.match(page)||Response.error()}})());return;
  }
  if(core.includes(url.href)&&url.href!==page)event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(req);if(response.ok)await cache.put(req,response.clone());return response}catch{return await cache.match(req)||Response.error()}})());
});
