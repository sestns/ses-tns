'use strict';
// Mobile mode reuses the existing page network; no second copy in a worker.
let compactPageEngine=null;
function mobileRoutingDefault(){return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}
function newRoutingClient(progress=()=>{}){let worker=null,cancelled=false,local=false,started=false,data,watchdog;
const client={onmessage:null,onerror:null,terminate(){cancelled=true;clearTimeout(watchdog);if(worker)worker.terminate();worker=null;},postMessage(d){if(started)return;started=true;data=d;if(document.getElementById('mobile-routing').checked||typeof Worker==='undefined')localPlan();else workerPlan();}};
function deliver(m){if(cancelled)return;clearTimeout(watchdog);client.onmessage?.({data:m});}
function localPlan(){if(cancelled||local)return;local=true;if(worker)worker.terminate();worker=null;clearTimeout(watchdog);progress('Reduced-memory mode: preparing local road graph…');setTimeout(async()=>{if(cancelled)return;try{if(!compactPageEngine)compactPageEngine=makeEngine(NETWORK);progress('Reduced-memory mode: calculating and screening routes…');await new Promise(r=>setTimeout(r,0));const {p,q,vp}=data;const result=await screenedPlanAsync(compactPageEngine,p,q,vp,()=>cancelled);deliver({ok:true,result});}catch(e){deliver({ok:false,error:'Local routing: '+String(e.message||e)});}},40);}
function workerPlan(){try{worker=new Worker('./routing-worker692.js');worker.onerror=e=>{e.preventDefault?.();progress('Worker failed; switching to reduced-memory mode…');localPlan();};worker.onmessage=e=>{if(cancelled||local)return;if(e.data.type==='progress'){clearTimeout(watchdog);progress(e.data.message);return;}deliver(e.data);};worker.postMessage(data);watchdog=setTimeout(()=>{progress('Worker did not initialise; using local mode…');localPlan();},20000);}catch(e){localPlan();}}
return client;}
const mobileOption=document.getElementById('mobile-routing');mobileOption.checked=mobileRoutingDefault();
