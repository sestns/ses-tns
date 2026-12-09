'use strict';
function assessRoute(r,N,R,assets,p){
 const hazards=[], seen=new Set(); let m=0; const segments=[];
 function add(key,at,point,level,text){if(seen.has(key))return;seen.add(key);hazards.push({at,point,level,text});}
 function numeric(v){return /^\s*\d+(?:\.\d+)?\s*(?:m|t|%)?\s*$/.test(String(v))?parseFloat(v):null;}
 const dims={maxheight:['height','m'],maxweight:['weight','t'],maxaxleload:['axle','t'],maxwidth:['width','m'],maxlength:['length','m']};
 for(const e of r.edges){const road=R[e.r],tags=road[5],a=N[e.a],b=N[e.b],name=road[1],id=road[0];segments.push({a,b,m,len:e.m});
 for(const [k,[field,unit]] of Object.entries(dims)){if(!(k in tags))continue;let v=numeric(tags[k]),value=p[field];let needed=value+(field==='height'?p.margin||0:0);let conflict=v!==null&&value>0&&(field==='height'?needed>=v:needed>v);add(id+k,m,a,conflict?'conflict':'review',`${name}: OSM ${k} ${tags[k]} (${v===null?'unparsed value':unit}); ${!value?'vehicle value missing':conflict?'potential vehicle conflict':'verify applicability and current sign'}`);}
 if(tags.bridge&&tags.bridge!=='no')add(id+'bridge',m,a,'review',`${name}: mapped bridge way; load capacity not established`);
 if(tags.tunnel&&tags.tunnel!=='no')add(id+'tunnel',m,a,'review',`${name}: mapped tunnel; clearance not established`);
 if(N[e.b][3])add('rail'+e.b,m+e.m,b,'review',`${name}: mapped railway crossing`);
 if(tags.incline){let s=String(tags.incline),v=/^[+-]?\d+(\.\d+)?%$/.test(s)?Math.abs(parseFloat(s)):null;add(id+'incline',m,a,v!==null&&p.grade>0&&v>=p.grade?'conflict':'review',`${name}: recorded incline ${s}; direction and road gradient require verification`);}
 for(const [k,v] of Object.entries(tags)){if((/^(maxheight|maxweight|maxaxleload|maxwidth|maxlength|hgv|access|motor_vehicle|vehicle):/.test(k)&&!k.endsWith(':signed'))||k==='hgv'||k==='ford')add(id+k,m,a,'review',`${name}: ${k}=${v}; applicability not resolved`);}
 m+=e.m;}
 for(const asset of assets){let [x,y,source,id,type,h,w,name]=asset,best=35,hit=null;for(const s of segments){let ax=(s.a[0]-x)*87800,ay=(s.a[1]-y)*111200,dx=(s.b[0]-s.a[0])*87800,dy=(s.b[1]-s.a[1])*111200,t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(ax+t*dx,ay+t*dy);if(d<best){best=d;hit={at:s.m+t*s.len,point:[x,y]};}}if(hit){let hv=numeric(h),wv=numeric(w),possible=(hv!==null&&hv>0&&p.height>0&&p.height+(p.margin||0)>=hv)||(wv!==null&&wv>0&&p.weight>0&&p.weight>wv);add(source+id,hit.at,hit.point,possible?'possible':'nearby',`${source} ${type} ${id}${name?' — '+name:''}; within ${Math.round(best)} m of route; ${hv>0?'height field '+h+' (units assumed); ':''}${wv>0?'load field '+w+' (units unverified); ':''}affected road/direction not confirmed`);}}
 hazards.sort((a,b)=>a.at-b.at);return {hazards,conflicts:hazards.filter(h=>h.level==='conflict').length,possible:hazards.filter(h=>h.level==='possible').length,reviews:hazards.filter(h=>h.level==='review').length,nearby:hazards.filter(h=>h.level==='nearby').length};
}
if(typeof module!=='undefined')module.exports={assessRoute};
