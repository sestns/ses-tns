'use strict';
// Presentation grouping only. Source records and screening/ranking remain unchanged.
const hazardSeverity={nearby:0,review:1,possible:2,conflict:3};
function structureKind(h){const t=h.text.toLowerCase();if(/^(dtp|vicmap)\s+/.test(t)){if(/\bculvert\b/.test(t.split(';')[0]))return 'Culvert';if(/\btunnel\b/.test(t.split(';')[0]))return 'Tunnel';if(/\bbridge\b/.test(t.split(';')[0]))return 'Bridge';}if(/: mapped bridge way/.test(t))return 'Bridge';if(/: mapped tunnel/.test(t))return 'Tunnel';return null;}
function structureRoad(h){let m=h.text.match(/^(.+?): mapped (?:bridge way|tunnel)/i);if(m)return m[1].trim();m=h.text.match(/^DTP .*? — ([^;/]+)(?:\s*\/|;)/i);return m?m[1].trim():'';}
// Group for display only: an OSM crossing can anchor a compact cluster of
// government records. Never infer that source records describe one physical deck.
function groupHazards(hazards){
 const groups=[], seen=new Set();
 const distance=(a,b)=>Math.hypot((a.point[0]-b.point[0])*87800,(a.point[1]-b.point[1])*111200);
 const name=h=>structureRoad(h).toLowerCase();
 const mapped=h=>/: mapped (bridge way|tunnel)/i.test(h.text);
 const records=[...hazards].sort((a,b)=>a.at-b.at).filter(h=>{const key=JSON.stringify([h.text,h.level,h.at,h.point.slice(0,2)]);if(seen.has(key))return false;seen.add(key);return true;});
 // Seed with mapped crossings first, so a nearby record cannot split a cluster
 // merely because it was encountered before the mapped crossing.
 const ordered=[...records.filter(h=>structureKind(h)&&mapped(h)),...records.filter(h=>!(structureKind(h)&&mapped(h)))];
 for(const h of ordered){
  const kind=structureKind(h),road=name(h);
  const candidates=kind&&!mapped(h)?groups.filter(g=>g.kind===kind&&g.records.every(a=>Math.abs(a.at-h.at)<=30&&distance(a,h)<=(g.anchor?40:30)&&(!road||!name(a)||road===name(a)))&&(!g.anchor||distance(g.anchor,h)<=35)):[];
  candidates.sort((a,b)=>Number(Boolean(b.anchor))-Number(Boolean(a.anchor))||distance(a.anchor||a.records[0],h)-distance(b.anchor||b.records[0],h));
  // Non-structure records: group only identical descriptions close together, not different limits or distinct hazards.
  let g=candidates[0]||(!kind?groups.find(g=>!g.kind&&g.records.every(a=>a.text===h.text&&Math.abs(a.at-h.at)<=15&&distance(a,h)<=15)):null);
  if(!g){g={kind,anchor:kind&&mapped(h)?h:null,records:[],at:h.at,point:h.point,level:h.level,text:h.text};groups.push(g);}
  g.records.push(h);g.at=Math.min(g.at,h.at);
  if(hazardSeverity[h.level]>hazardSeverity[g.level]){g.level=h.level;g.point=h.point;}
 }
 for(const g of groups){g.records.sort((a,b)=>a.at-b.at);if(!g.kind&&g.records.length>1){g.text=g.records[0].text+` • ${g.records.length} associated records`;}if(g.kind){const named=g.records.map(structureRoad).find(Boolean);g.title=(named?named+' — ':'')+g.kind+(g.records.length>1?' crossing area':'');g.text=g.records.length>1?`${g.title} • ${g.records.length} associated records; verify carriageway and restrictions.`:g.records[0].text;}}
 return groups.sort((a,b)=>a.at-b.at);
}
function routeGroups(r){return r.displayGroups||(r.displayGroups=groupHazards(r.assessment.hazards));}
function appendGroupDetails(parent,g){let p=document.createElement('p');p.textContent=`${(g.at/1000).toFixed(2)} km • ${g.level.toUpperCase()} • ${g.text}`;parent.append(p);if(g.records.length>1){let d=document.createElement('details'),s=document.createElement('summary');s.textContent=`View ${g.records.length} original source records`;d.append(s);for(const h of g.records){let el=document.createElement('p');el.textContent=`${(h.at/1000).toFixed(2)} km • ${h.level.toUpperCase()} • ${h.text}`;d.append(el);}parent.append(d);}}
if(typeof module!=='undefined')module.exports={groupHazards,structureKind};
