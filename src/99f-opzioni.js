/* v6.57 · Pannello unico delle opzioni («⚙️ Opzioni» nel centro di comando e nei Salvataggi).
   Le scelte valgono per il dispositivo (localStorage pu_opts) e per tutte le partite.
   window.__opt(k) → true/false (di serie tutto acceso). Gli altri moduli leggono __opt dove serve:
   src/99d (3D, telecamera), src/85 (chiacchiere, Radio Corvo, inviti), src/76 (grafica leggera: __puLiteFloor),
   src/99g (crisi galattiche). Qui si avvolgono toast, voiceBroadcast, drawShipShadow e reducedBattleMotion. */
(function(){
 const OPTS=[
  ['Mappe',[
   ['map3d','🧭 Mappe in 3D','inclinazione e rotazione della galassia e del sistema'],
   ['chase','🎥 Telecamera dietro la nave','quando tocchi il joystick nel sistema'],
  ]],
  ['Messaggi',[
   ['chatter','💬 Chiacchiere dell’equipaggio','e voci al bar sulle tue imprese'],
   ['radio','📻 Radio Corvo','notiziari dalla galassia'],
   ['invites','💌 Inviti','matrimoni, funerali, compleanni dei rivali'],
   ['voices','🗣️ Fumetti dei capitani','rapporti a voce dalla flotta (restano nel registro di bordo)'],
   ['infoToasts','🔔 Avvisi informativi','gli avvisi importanti (pericoli, errori) restano sempre'],
  ]],
  ['Grafica',[
   ['shadows','🌑 Ombre delle navi',''],
   ['motion','✨ Animazioni e pulsazioni','stelle che pulsano, scosse, effetti in movimento'],
  ]],
  ['Gioco',[
   ['crises','🔥 Crisi galattiche','invasioni, epidemie e guerre quando sei diventato potente'],
  ]],
 ];
 const LITE=[[0,'Automatica','si alleggerisce da sola se il telefono rallenta'],[2,'Leggera','meno risoluzione e niente ombre dell’interfaccia'],[3,'Leggerissima','per telefoni lenti']];
 const load=()=>{try{return JSON.parse(localStorage.getItem('pu_opts')||'{}')}catch(e){return {}}};
 let O=load();
 const opt=k=>O[k]!==false;
 window.__opt=opt;
 function set(k,v){O[k]=v;try{localStorage.setItem('pu_opts',JSON.stringify(O))}catch(e){}apply()}
 function apply(){
  window.__puLiteFloor=O.lite|0;
  if(!opt('map3d')){try{if(state.g3d){state.g3d.tilt=0}if(state.g3dSys){state.g3dSys.tilt=0;state.g3dSys.yaw=0}}catch(e){}}
 }
 apply();
 /* avvisi: senza quelli informativi restano solo gli urgenti */
 const urgent=s=>/^(⚠|☠|💥|🩸|🏴|⛔|❗|☢|🚨|🔥|🛟|💾|🛸|☣|⚔|🕊|🛡|💉|⚗|🧪|🌅)|insufficient|Servono|Serve |non |Impossibile|attacc|pericol|distrutt|persa|perso|crisi|invasion|epidemi|guerra/i.test(s);
 if(typeof toast==='function'){const _t=toast;toast=function(s){if(!opt('infoToasts')&&!urgent(String(s)))return;return _t.apply(this,arguments)}}
 if(typeof voiceBroadcast==='function'){const _v=voiceBroadcast;voiceBroadcast=function(){if(!opt('voices'))return;return _v.apply(this,arguments)}}
 if(typeof drawShipShadow==='function'){const _s=drawShipShadow;drawShipShadow=function(){if(!opt('shadows'))return;return _s.apply(this,arguments)}}
 try{const real=Object.getOwnPropertyDescriptor(MediaQueryList.prototype,'matches').get;
  Object.defineProperty(reducedBattleMotion,'matches',{configurable:true,get(){return !opt('motion')||real.call(reducedBattleMotion)}})}catch(e){}
 /* pannello */
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function row(k,t,d){const on=opt(k);
  return '<div class="line" style="align-items:center"><span><b>'+t+'</b>'+(d?'<small>'+esc(d)+'</small>':'')+'</span><button onclick="__optToggle(\''+k+'\')" style="min-width:84px;'+(on?'':'opacity:.65')+'">'+(on?'✅ Acceso':'⬜ Spento')+'</button></div>'}
 window.__optToggle=k=>{set(k,!opt(k));showOptions()};
 window.__optLite=v=>{set('lite',v|0);showOptions()};
 window.showOptions=function(){
  const lite=O.lite|0;
  openMenu('options',showOptions,'<h2>⚙️ Opzioni</h2><p class="muted">Spegni quello che non ti serve: il gioco diventa più tranquillo e più leggero. Le scelte valgono per tutte le partite su questo dispositivo.</p>'+
   OPTS.map(([g,rows])=>'<h3 style="margin:14px 0 4px">'+g+'</h3>'+rows.map(r=>row(...r)).join('')).join('')+
   '<h3 style="margin:14px 0 4px">Qualità grafica</h3>'+LITE.map(([v,t,d])=>'<div class="line" style="align-items:center"><span><b>'+t+'</b><small>'+d+'</small></span><button onclick="__optLite('+v+')" style="min-width:84px;'+(lite===v?'':'opacity:.65')+'">'+(lite===v?'◉ Scelta':'○')+'</button></div>').join('')+
   '<div class="chips">'+(typeof showAudioMixer==='function'?'<button onclick="showAudioMixer()">🎚️ Volumi</button>':'')+'<button onclick="__optReset()">↺ Tutto acceso</button></div>');
 };
 window.__optReset=()=>{O={};try{localStorage.removeItem('pu_opts')}catch(e){}apply();showOptions()};
 /* pulsante nel centro di comando e nei Salvataggi */
 if(typeof openMenu==='function'){const _om=openMenu;openMenu=function(id,fn,html){
  if(typeof html==='string'){
   if(html.includes('<div class="command-footer">'))html=html.replace('<div class="command-footer">','<div class="command-footer"><button onclick="showOptions()">⚙️ Opzioni</button>');
   else if(id==='showSaves')html=html.replace(/(<div class="chips">)/,'$1<button onclick="showOptions()">⚙️ Opzioni</button>');
  }
  const a=[...arguments];a[2]=html;return _om.apply(this,a)}}
})();
