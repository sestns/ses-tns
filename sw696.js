'use strict';
importScripts('./offline-manifest696.js');
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url),base=new URL(self.registration.scope);if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;let rel='./'+u.pathname.slice(base.pathname.length);if(rel==='./')rel='./index.html';if(!OFFLINE692_FILES.includes(rel)||u.searchParams.has('repair696'))return;
e.respondWith((async()=>{const c=await caches.open(OFFLINE692_CACHE);const key=new URL(rel,base).href;if(e.request.mode==='navigate'){try{const r=await fetch(e.request);if(r.ok)return r;const cached=await c.match(key);return cached||r;}catch(err){const cached=await c.match(key);if(cached)return cached;throw err;}}const cached=await c.match(key);if(cached)return cached;if(!OFFLINE696_CHANGED.includes(rel)){const prior=await (await caches.open(OFFLINE696_PREVIOUS)).match(key);if(prior)return prior;}return fetch(e.request);})());});
