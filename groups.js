'use strict';
// Presentation grouping only. Source records and screening/ranking remain unchanged.
const hazardSeverity={nearby:0,review:1,possible:2,conflict:3};
function structureKind(h){const t=h.text.toLowerCase();if(/^(dtp|vicmap)\s+/.test(t)){if(/\bculvert\b/.test(t.split(';')[0]))return 'Culvert';if(/\btunnel\b/.test(t.split(';')[0]))return 'Tunnel';if(/\bbridge\b/.test(t.split(';')[0]))return 'Bridge';}if(/: mapped bridge way/.test(t))return 'Bridge';if(/: mapped tunnel/.test(t))return 'Tunnel';return null;}
function structureRoad(h){let m=h.text.match(/^(.+?): mapped (?:bridge way|tunnel)/i);if(m)return m[1].trim();m=h.text.match(/^DTP .*? — ([^;/]+)(?:\s*\/|;)/i);return m?m[1].trim():'';}
// Group for display only: an OSM crossing can anchor a compact cluster of
// government records. Never infer that source records describe one physical deck.
function groupHazards(hazards){
 const groups=[];
 const distance=(a,b)=>Math.hypot((a.point[0]-b.point[0])*87800,(a.point[1]-b.point[1])*111200);
 const normalized=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
 const road=h=>normalized(structureRoad(h));
 // Display association only. Keep separate source records, geometry and all limits.
 const isNamedRestriction=h=>/^[^:]+:\s*(?:hgv|access|goods|maxheight|maxweight|maxaxleload|maxwidth|maxlength|motor_vehicle|motorcar|vehicle|hazmat)(?:[:=]|\s)/i.test(h.text);
 const ordered=[...hazards].sort((a,b)=>a.at-b.at);
 for(const h of ordered){
  const kind=structureKind(h),name=road(h),namedRestriction=isNamedRestriction(h);
  const match=groups.find(g=>g.kind===kind&&g.records.every(a=>{
   const delta=Math.abs(a.at-h.at),d=distance(a,h);
   if(kind){
    // Same named crossing vicinity, not proof of a single bridge/deck.
    if(name&&road(a))return name===road(a)&&delta<=50&&d<=50;
    return normalized(a.text)===normalized(h.text)&&delta<=15&&d<=15;
   }
   if(normalized(a.text)!==normalized(h.text))return false;
   // Named identical restrictions may cover several adjoining mapped sections.
   return namedRestriction&&isNamedRestriction(a)?delta<=300&&d<=300:delta<=25&&d<=25;
  }));
  let g=match;
  if(!g){g={kind,records:[],at:h.at,endAt:h.at,point:h.point,level:h.level,text:h.text};groups.push(g);}
  g.records.push(h);g.at=Math.min(g.at,h.at);g.endAt=Math.max(g.endAt,h.at);
  if((hazardSeverity[h.level]??-1)>(hazardSeverity[g.level]??-1)){g.level=h.level;g.point=h.point;}
 }
 for(const g of groups){
  const named=g.records.map(structureRoad).find(Boolean);
  if(g.kind){g.title=(named?named+' — ':'')+g.kind+(g.records.length>1?' crossing area':'');g.text=g.records.length>1?g.title+'; verify each carriageway and restriction.':g.records[0].text;}
  else{g.title=g.records[0].text;g.text=g.records[0].text;}
 }
 return groups.sort((a,b)=>a.at-b.at);
}
function routeGroups(r){return r.displayGroups83||(r.displayGroups83=groupHazards(r.assessment.hazards));}
function appendGroupDetails(parent,g){
 const fmt=v=>(v/1000).toFixed(2),range=fmt(g.at)+(g.endAt>g.at?'–'+fmt(g.endAt):'');
 let p=document.createElement('p');p.textContent=`${range} km • ${g.level.toUpperCase()} • ${g.text}`;parent.append(p);
 if(g.records.length>1){let d=document.createElement('details'),s=document.createElement('summary');s.textContent=`View ${g.records.length} original source records / sections`;d.append(s);for(const h of g.records){let el=document.createElement('p');el.textContent=`${fmt(h.at)} km • ${h.level.toUpperCase()} • ${h.text}`;d.append(el);}parent.append(d);}
}
if(typeof module!=='undefined')module.exports={groupHazards,structureKind};
