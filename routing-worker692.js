'use strict';
importScripts('network.js','engine692.js','elevation.js','terrain.js','screening692.js');
let workerEngine;
self.onmessage=e=>{try{self.postMessage({type:'progress',message:'Building compact routing graph…'});workerEngine||=makeEngine(NETWORK);self.postMessage({type:'progress',message:'Searching candidate routes and screening recorded restrictions…'});const {p,q,vp}=e.data;self.postMessage({ok:true,result:screenedPlan(workerEngine,p,q,vp)});}catch(err){self.postMessage({ok:false,error:String(err.message||err)});}};
