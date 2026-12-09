'use strict';
importScripts('network.js','engine.js','elevation.js','terrain.js','screening.js');
let workerEngine;
self.onmessage=e=>{try{workerEngine||=makeEngine(NETWORK);const {p,q,vp}=e.data;self.postMessage({ok:true,result:screenedPlan(workerEngine,p,q,vp)});}catch(err){self.postMessage({ok:false,error:String(err.message||err)});}};
