/* ───────── v6.32 · Rivolte a rovescio, versi dei leviatani, la voce dei Vhel'Nur ─────────
   · Rivolte (raro: ~1 volta ogni 2-3 mesi di gioco): i coloni di un pianeta nemico si ribellano in tuo favore e ti chiamano.
     Se arrivi nel sistema entro 3 giorni → menu, il pianeta è tuo senza combattere (lealtà alta). In ritardo: metà delle volte
     i ribelli sono stati impiccati, metà hanno vinto da soli e ti considerano un traditore (reputazione con quella fazione −).
     state.revolt / state.revoltLast; 🔥 sulla mappa della galassia.
   · Versi: ogni specie ha il suo verso, generato con un modello di IA per l'audio (AudioLDM 2) e con l'eco aggiunta (src/90,
     window.__levCallsData). Suona al tocco sul leviatano e, di tanto in tanto, quando ce n'è uno vicino (volume secondo distanza).
   · Vhel'Nur: battute dette con voce profonda ed eco (Kokoro + ffmpeg, window.__vhelVoiceData in src/90) quando si apre il loro menu
     o si compie un'azione con loro. */
(function(){
 'use strict';
 const hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const day=()=>state.day||0,sysName=si=>(systems[si]&&systems[si].name)||'?';

 /* ═════ audio ═════ */
 let AC=null,busyUntil=0;const cache=new Map();
 const level=()=>{try{return (typeof sfxEnabled!=='function'||sfxEnabled())&&!document.hidden?(typeof audioMix==='function'?audioMix().sfx:1):0}catch(e){return 1}};
 const vlevel=()=>{try{return (typeof sfxEnabled!=='function'||sfxEnabled())&&!document.hidden?(typeof audioMix==='function'?audioMix().voice:1):0}catch(e){return 1}};
 function ctx(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}
 addEventListener('pointerdown',()=>{try{ctx()}catch(e){}},{capture:true,passive:true});
 function buf(key,b64){if(cache.has(key))return cache.get(key);const c=ctx();if(!c||!b64)return Promise.resolve(null);
  const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const p=new Promise(res=>{try{c.decodeAudioData(u.buffer,b=>res(b),()=>res(null))}catch(e){res(null)}});cache.set(key,p);return p}
 async function play(key,b64,vol,rate,voice){const c=ctx();if(!c)return;const g0=(voice?vlevel():level())*vol;if(g0<=.01)return;const b=await buf(key,b64);if(!b)return;
  const s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate||1;const g=c.createGain();g.gain.value=g0;s.connect(g);g.connect(c.destination);s.start();busyUntil=Date.now()+b.duration*1000/(rate||1)}
 // il verso di una specie (la taglia lo rende più grave)
 function levCall(k,vol,size){const D=window.__levCallsData||{};if(!D[k])return;const rate=Math.max(.7,Math.min(1.15,1.1-(size||200)/1600));play('lev:'+k,D[k],vol,rate)}
 window.__levCall=levCall;
 const _tap=window.__levTapHook;window.__levTapHook=q=>{try{levCall(q.P.sp.k,.9,q.calf?60:(window.__levPosMap.get(q.m.id)||{}).size)}catch(e){}return _tap?_tap(q):false};
 // vicino a un branco, ogni tanto lo senti
 let nextAmb=Date.now()+20000;
 setInterval(()=>{try{if(Date.now()<nextAmb||Date.now()<busyUntil||!state||state.mode!=='system'||(battle&&!battle.result))return;if(window.__screenCovered&&window.__screenCovered())return;
  nextAmb=Date.now()+35000+Math.random()*40000;const here=new Set((window.__levHere&&window.__levHere())||[]);if(!here.size)return;
  let best=null,bd=1e9;for(const v of window.__levPosMap.values()){if(!here.has(v.P))continue;const d=Math.hypot(v.x-state.x,v.y-state.y);if(d<bd){bd=d;best=v}}
  if(best&&bd<4200)levCall(best.P.sp.k,Math.max(.12,1-bd/4200)*.8,best.size)}catch(e){}},3000);
 // la voce dei Vhel'Nur
 function vhel(line){const D=window.__vhelVoiceData||{};if(D[line])play('vh:'+line,D[line],1,1,true)}
 window.__vhelSay=vhel;
 if(typeof openMenu==='function'){const _om=openMenu;openMenu=function(key,show,html){const r=_om.apply(this,arguments);
  try{if(key==='vhel'&&!openMenu.__vh){openMenu.__vh=1;setTimeout(()=>openMenu.__vh=0,4000);vhel(/odore dell/.test(html)?'hostile':(Math.random()<.5?'greet':'greet2'))}}catch(e){}return r}}
 if(typeof toast==='function'){const _t=toast;toast=function(msg){const r=_t.apply(this,arguments);
  try{const m=String(msg);if(/^🌿 Seppelliranno/.test(m))vhel('amber');else if(/^✋ Toccano/.test(m))vhel('bless');else if(/^📜 Ora, quando tocchi/.test(m))vhel('tongue');else if(/^🌿 Accettano il dono/.test(m))vhel('gift');else if(/^🌿 I Vhel’Nur ti lasciano/.test(m))vhel('leave')}catch(e){}return r}}
 if(typeof deployBattle==='function'){const _db=deployBattle;deployBattle=function(cfg){const r=_db.apply(this,arguments);try{if(cfg&&/Vhel/.test(cfg.name||''))vhel('fight')}catch(e){}return r}}

 /* ═════ rivolte a rovescio ═════ */
 function candidates(){const out=[];try{const here=systems[state.system];for(const si of state.discovered||[]){const s=systems[si];if(!s||!s.planets)continue;if(Math.hypot(s.x-here.x,s.y-here.y)>4200)continue;
  for(const p of s.planets){if(p.gone||!(p.population>200)||!(p.owner>=0))continue;const key=si+':'+p.id;if((state.owned||[]).includes(key))continue;out.push({si,p,key})}}}catch(e){}return out}
 function startRevolt(){let C=candidates();const far=C.filter(c=>c.si!==state.system);if(far.length)C=far;if(!C.length)return;const c=C[Math.floor(Math.random()*C.length)];
  state.revolt={key:c.key,si:c.si,pid:c.p.id,name:c.p.name,owner:c.p.owner,until:day()+3,from:day()};state.revoltLast=day();
  try{toast('🔥 Su '+c.p.name+' ('+sysName(c.si)+') i coloni si sono ribellati e chiedono il tuo aiuto: hai 3 giorni')}catch(e){}
  try{log('🔥 Rivolta in tuo favore su '+c.p.name+' · arriva a '+sysName(c.si)+' entro il giorno '+state.revolt.until)}catch(e){}
  try{if(!state.discovered.includes(c.si))discoverSystem(c.si)}catch(e){}}
 function welcome(){const R=state.revolt,p=systems[R.si]&&systems[R.si].planets.find(q=>q.id===R.pid);if(!p){state.revolt=null;return}
  openMenu('revolt',welcome,'<h2>🔥 '+p.name+' si è liberata</h2><p>Sulla piazza principale sventolano lenzuola dipinte col tuo stemma. I capi della rivolta, sporchi di fumo, ti consegnano le chiavi del governatorato: «Ti aspettavamo. Gli altri ci avrebbero lasciati morire.»</p><div class="actions"><button id="rvTake">🏳️ Accetta il pianeta</button><button id="rvNo">✋ Rifiuta</button></div>');
  document.getElementById('rvTake').onclick=()=>{const key=R.key,former=p.owner;p.owner=-1;if(!state.owned.includes(key))state.owned.push(key);state.occupations=state.occupations||{};state.occupations[key]={loyalty:70,unrest:15};
   if(former>=0)state.rep[former]=(state.rep[former]||0)-12;state.revolt=null;try{log('🔥 '+p.name+' si è consegnata a te dopo una rivolta')}catch(e){}try{window.__live&&window.__live.deed('colony','ha ricevuto '+p.name+' dai ribelli, senza sparare un colpo',R.si)}catch(e){}
   toast('🏳️ '+p.name+' è tua: i ribelli ti hanno aperto le porte');close();save(0,false)};
  document.getElementById('rvNo').onclick=()=>{state.revolt=null;toast('✋ I ribelli ti guardano andare via. Non lo dimenticheranno.');close()}}
 function lateOutcome(){const R=state.revolt;state.revolt=null;if(!R)return;const p=systems[R.si]&&systems[R.si].planets.find(q=>q.id===R.pid);if(!p)return;
  if(Math.random()<.5){toast('⚰️ Sei arrivato tardi: i ribelli di '+R.name+' sono stati impiccati nella piazza principale');try{log('⚰️ La rivolta su '+R.name+' è stata soffocata')}catch(e){}}
  else{if(R.owner>=0)state.rep[R.owner]=(state.rep[R.owner]||0)-6;toast('🔥 I ribelli di '+R.name+' hanno vinto da soli. Ora ti chiamano traditore');try{log('🔥 '+R.name+' si è liberata senza di te e ti considera un traditore')}catch(e){}}}
 let lastDay=-1;
 setInterval(()=>{try{if(!state||!systems)return;
  {const R=state.revolt;if(R&&!R.shown&&state.system===R.si&&day()<=R.until&&state.mode==='system'&&!(battle&&!battle.result)&&!(window.__screenCovered&&window.__screenCovered())){R.shown=1;welcome()}}
  if(day()===lastDay)return;lastDay=day();
  if(state.revolt&&day()>state.revolt.until){lateOutcome();return}
  if(!state.revolt&&day()-(state.revoltLast||-999)>=40&&Math.random()<.015)startRevolt()}catch(e){}},3000);
 if(typeof jump==='function'){const _j=jump;jump=function(){const r=_j.apply(this,arguments);try{const R=state.revolt;if(R&&state.system===R.si&&day()<=R.until&&!R.shown){R.shown=1;setTimeout(welcome,1200)}}catch(e){}return r}}
 if(typeof drawGalaxy==='function'){const _g=drawGalaxy;drawGalaxy=function(){const r=_g.apply(this,arguments);try{const R=state.revolt;if(R&&systems[R.si]){const z=state.galaxyZoom,ox=W/2-state.galaxyX*z,oy=H/2-state.galaxyY*z,s=systems[R.si];ctx.save();ctx.font='14px sans-serif';ctx.textAlign='center';ctx.fillText('🔥',ox+s.x*z,oy+s.y*z-14);ctx.restore()}}catch(e){}return r}}
 window.__revolt={start:startRevolt,welcome,lateOutcome,candidates};
})();
