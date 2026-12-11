'use strict';
importScripts('./offline-manifest697.js');
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url),base=new URL(self.registration.scope);if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname)||u.searchParams.has('repair697'))return;let rel='./'+u.pathname.slice(base.pathname.length);if(rel==='./')rel='./index.html';if(!OFFLINE692_FILES.includes(rel))return;
e.respondWith((async()=>{const c=await caches.open(OFFLINE692_CACHE),key=new URL(rel,base).href;const cached=await c.match(key);if(rel.endsWith('.html')){try{const fresh=await fetch(e.request,{cache:'no-store'});if(fresh.ok)return fresh;}catch(_){}}if(cached)return cached;if(!OFFLINE697_CHANGED.includes(rel)){const prior=await (await caches.open(OFFLINE697_PREVIOUS)).match(key);if(prior&&prior.ok)return prior;}return fetch(e.request);})());});
