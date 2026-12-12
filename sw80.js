 'use strict';
importScripts('./offline-manifest80.js');
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url),base=new URL(self.registration.scope);if(u.origin!==base.origin||!u.pathname.startsWith(base.pathname)||(u.searchParams.has('repair701')||u.searchParams.has('repair76')))return;let rel='./'+u.pathname.slice(base.pathname.length);if(rel==='./')rel='./index.html';if(!OFFLINE692_FILES.includes(rel))return;
e.respondWith((async()=>{const c=await caches.open(OFFLINE692_CACHE),key=new URL(rel,base).href;const cached=await c.match(key);
if((rel.endsWith('.html')||rel==='./manifest.webmanifest')){try{const r=await fetch(e.request,{cache:'no-store'});if(r.ok&&(await r.clone().text()).includes(rel==='./manifest.webmanifest'?'Tactical Navigation System (TNS)':'data-live-release="80"')){await c.put(key,r.clone()).catch(()=>{});return r;}}catch(_){}if(cached)return cached;return new Response('TNS live intelligence release page not cached. Reconnect and open update80.html.',{status:503,headers:{'Content-Type':'text/plain'}});}
if(cached)return cached;if(!OFFLINE701_CHANGED.includes(rel)){for(const name of ['tns-expanded-79-v1','tns-expanded-78-v1','tns-expanded-77-v1','tns-expanded-76-v1',OFFLINE701_PREVIOUS,'ses-tns-expanded-698-v1','ses-tns-expanded-697-v1']){const prior=await (await caches.open(name)).match(key);if(prior&&prior.ok)return prior;}}return fetch(e.request);})());});
