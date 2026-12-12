'use strict';
// On-device speech only. Advisory preview; no network speech fallback.
function voiceEvents(state,at){
 const out=[];
 for(const [i,h] of state.hazards.entries()){
  const d=h.at-at;if(d<0||d>1000)continue;
  const thresholds=h.level==='conflict'||h.level==='possible'?[1000,500,200]:[1000,200];
  const due=thresholds.filter(x=>d<=x&&!state.sent.has('h'+i+':'+x));
  if(due.length)out.push({key:'h'+i,marks:due.map(x=>'h'+i+':'+x),d,priority:h.level==='conflict'?0:h.level==='possible'?1:3,text:hazardSpeech(h,d)});
 }
 const i=state.turns.findIndex(t=>t.at>at+8);
 if(i>=0){const t=state.turns[i],d=t.at-at, due=[Math.max(350,Math.min(1000,Number(state.lead)||350),Math.min(1000,Math.ceil((state.speed||0)/3.6*15/50)*50)),150,50].filter(x=>d<=x&&!state.sent.has('t'+i+':'+(x>=350?'early':x)));if(due.length)out.push({marks:due.map(x=>'t'+i+':'+(x>=350?'early':x)),d,priority:d<=50?2:4,text:`In ${spokenDistance(d)}, ${t.text}. Follow road signs.`});}
 if(state.total-at<20&&!state.sent.has('arrival'))out.push({marks:['arrival'],d:0,priority:2,text:'Near the mapped destination. Verify actual property access.'});
 return out.sort((a,b)=>a.priority-b.priority||a.d-b.d);
}
function spokenDistance(d){return Math.max(10,Math.round(d/10)*10)+' metres';}
function hazardSpeech(h,d){const t=h.text||'',kind=h.kind||(/gradient|incline|estimated terrain/i.test(t)?'steep gradient':/railway crossing/i.test(t)?'railway crossing':/maxheight|height field/i.test(t)?'height restriction':/maxweight|load field|maxaxleload/i.test(t)?'load restriction':/maxwidth/i.test(t)?'width restriction':/maxlength/i.test(t)?'length restriction':/ford/i.test(t)?'water crossing':'recorded infrastructure or access restriction');let limit=t.match(/estimated terrain (uphill|downhill) ([\d.]+)%/i);return `${h.level==='conflict'||h.level==='possible'?'Warning.':'Advisory.'} ${kind} ${h.level==='nearby'?'near the route':'ahead'}, approximately ${spokenDistance(d)}.${limit?' Estimated '+limit[1]+' '+limit[2]+' percent.':''} ${h.level==='conflict'?'Potential vehicle conflict. Do not rely on this route.':'Verify signs and vehicle suitability.'}`;}
let speechState=null, speechBusy=false, speechEpoch=0, lastSpeech=0;
const synth=window.speechSynthesis;
function localVoices(){return synth?synth.getVoices().filter(v=>v.localService===true&&/^en[-_]?/i.test(v.lang)):[];}
function refreshVoices(){const sel=$('voice-choice'),prev=window.TNSVoice91?.prefs.voice||sel.value;sel.replaceChildren();for(const v of localVoices().sort((a,b)=>Number(b.lang==='en-AU')-Number(a.lang==='en-AU'))){const opt=document.createElement('option');opt.value=v.voiceURI;opt.textContent=v.name+' ('+v.lang+')';sel.append(opt);}if([...sel.options].some(o=>o.value===prev))sel.value=prev;else if(prev){const opt=document.createElement('option');opt.value=prev;opt.textContent='Saved voice unavailable — choose a local voice';opt.disabled=true;sel.prepend(opt);sel.value=prev;}if(!sel.options.length)$('voice-status').textContent='No confirmed local English voice available. Visual alerts remain active.';else if(!$('voice-enable').checked)$('voice-status').textContent='Local voice available. Enable voice and test before starting.';}
function cancelSpeech(){speechEpoch++;speechBusy=false;if(synth)synth.cancel();}
function say(text,done){if(!synth||!$('voice-enable').checked)return false;const v=localVoices().find(v=>v.voiceURI===$('voice-choice').value);if(!v){$('voice-status').textContent='Local voice unavailable. Visual alerts only.';return false;}const epoch=++speechEpoch;let u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.rate=.95;u.volume=Number($('voice-volume').value);speechBusy=true;lastSpeech=Date.now();$('voice-status').textContent='Voice: '+text;u.onend=()=>{if(epoch!==speechEpoch)return;speechBusy=false;if(done)done();};u.onerror=e=>{if(epoch!==speechEpoch)return;speechBusy=false;$('voice-status').textContent='Speech failed: '+e.error+'. Visual alerts remain active.';$('voice-enable').checked=false;window.TNSVoice91?.sync();};try{synth.speak(u);return true;}catch(e){speechBusy=false;$('voice-status').textContent='Speech unavailable: '+e.message;return false;}}
function voiceBegin(n){cancelSpeech();speechState={hazards:routeGroups(n.r),turns:n.turns,total:n.model.m,sent:new Set(),paused:false};lastSpeech=0;}
function voicePause(){if(speechState&&!speechState.paused){cancelSpeech();speechState.paused=true;}}
function voiceStop(){cancelSpeech();speechState=null;}
function voiceTick(at){if(!speechState||!$('voice-enable').checked)return;speechState.paused=false;if(speechBusy||Date.now()-lastSpeech<1200)return;speechState.lead=Number($('turn-lead').value)||350;speechState.speed=typeof speed==='number'?speed:0;const e=voiceEvents(speechState,at)[0];if(e&&say(e.text,()=>e.marks.forEach(k=>speechState?.sent.add(k)))){} }
$('voice-enable').onchange=()=>{if(!$('voice-enable').checked){cancelSpeech();$('voice-status').textContent='Voice muted. Visual alerts remain active.';}else { $('voice-status').textContent='Voice enabled. Visual alerts remain active.'; if(!localVoices().some(v=>v.voiceURI===$('voice-choice').value)) $('voice-status').textContent='Choose an available local English voice in Voice navigation.'; }};
$('voice-test').onclick=()=>{cancelSpeech();$('voice-enable').checked=true;window.TNSVoice91?.sync();say('SES TNS voice test. Warning. Bridge ahead in five hundred metres. Verify clearance and load restrictions.');};
if(synth){refreshVoices();window.TNSVoice91?.sync();synth.addEventListener('voiceschanged',refreshVoices);}else{$('voice-enable').disabled=true;window.TNSVoice91?.sync();$('voice-test').disabled=true;$('voice-status').textContent='Speech synthesis not supported. Visual alerts remain active.';}
