/* v6.13 · Obiettivo della storia dentro la Fortezza e l'hangar: riquadro in alto a destra con il passo corrente
   e un pulsante che lo fa accadere; la missione va avanti anche da sola (gli ospiti arrivano, Nara ti chiama al tavolo). */
(function(){
 const css=document.createElement('style');css.textContent=
  '.fz-goal{position:absolute;left:8px;z-index:6;max-width:min(190px,46vw);padding:4px 6px;border:1px solid rgba(138,106,72,.7);border-radius:8px;background:rgba(16,11,8,.55);color:#ffeedd;font:10px/1.3 monospace;display:none;opacity:.85}'+
  '.fz-goal.on{display:block}.fz-goal b{display:none}.fz-goal .gt{max-height:2.6em;overflow:hidden}.fz-goal button{margin-top:3px;padding:2px 6px;border:1px solid rgba(200,160,112,.7);border-radius:6px;background:rgba(58,39,22,.8);color:#fff;font:10px monospace;cursor:pointer}'+
  '.fz-goal.pulse{animation:fzgp 1s ease-in-out infinite alternate}@keyframes fzgp{from{box-shadow:0 0 0 #ffcf7a00}to{box-shadow:0 0 10px #ffcf7a88}}'+
  '#fortress.reading .fz-goal,#fortress.photo .fz-goal,#fortress.pool .fz-goal{display:none!important}';
 document.head.appendChild(css);
 const boxes=new Map();
 function boxFor(host){let b=boxes.get(host);if(b&&b.isConnected)return b;b=document.createElement('div');b.className='fz-goal';b.innerHTML='<b>📖 Storia</b><div class="gt"></div><button type="button"></button>';b.title='Storia';
  ['pointerdown','click'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));
  b.querySelector('button').addEventListener('click',()=>{try{const a=act();if(a)a.fn()}catch(e){console.error(e)}});host.appendChild(b);boxes.set(host,b);return b}
 const fzOn=()=>{const f=document.getElementById('fortress');return f&&f.classList.contains('on')?f:null};
 const hgOn=()=>{const h=document.getElementById('fzHangar');return h&&h.classList.contains('on')?h:null};
 const step=()=>{try{const n=state.novel;return n&&novelChapters[n.ch]&&novelChapters[n.ch].steps[n.step]}catch(e){return null}};
 function act(){
  const st=step();if(!st)return null;const S=window.fortressScene&&window.fortressScene();
  // dentro la Fortezza: azioni dirette, senza passare dalla mappa
  if(fzOn()&&S){
   if(st.type==='fortress')return null;
   if(st.type==='party'&&!S.party)return {label:'🎉 Invita gli amici',fn:()=>{try{window.__fzStage&&window.__fzStage.enter()}catch(e){}document.getElementById('fzparty')?.click()}};
   if(st.type==='arcade')return {label:(st.g??3)===3?'🏓 Gioca a ping pong':'🕹️ Vai al cabinato',fn:()=>{try{window.__fzArcade&&window.__fzArcade(st.g??3)}catch(e){}}};
   if(st.type==='hangar'||st.type==='launch')return {label:st.type==='launch'?'🚀 Scendi all’hangar e decolla':'🛗 Prendi l’ascensore per l’hangar',fn:()=>{try{window.__fzHangarGo?window.__fzHangarGo('hangar'):window.__fzHangar()}catch(e){}}};
  }
  try{const a=window.semeStepAction&&window.semeStepAction();if(a)return a}catch(e){}
  return {label:'🗺️ Torna alla mappa per continuare',fn:()=>{try{if(hgOn()&&window.__hangarStage)window.__hangarStage.closeAny()}catch(e){}try{window.closeFortress&&window.closeFortress()}catch(e){}}};
 }
 // v6.14 · se per 10 s nella Storia 3 o 4 non fai nulla: pulsantino trasparente che ti porta dove devi essere
 const tp=document.createElement('button');tp.type='button';tp.textContent='📍 Portami lì';
 tp.style.cssText='position:absolute;right:10px;bottom:170px;z-index:7;display:none;padding:5px 9px;font:11px monospace;color:#fff;background:rgba(30,22,14,.45);border:1px solid rgba(255,220,170,.45);border-radius:14px;opacity:.6;cursor:pointer';
 ['pointerdown','click'].forEach(ev=>tp.addEventListener(ev,e=>e.stopPropagation()));
 tp.addEventListener('click',()=>{const st=step();if(!st)return;const w=st.type==='arcade'?'pong':(st.type==='hangar'||st.type==='launch')?'elev':'room';
  if(fzOn()&&window.__fzPlace&&window.__fzPlace(w)){toast(w==='pong'?'🏓 Sei al tavolo da ping pong':w==='elev'?'🛗 Sei davanti all’ascensore':'📍 Sei in salotto');}
  else{try{const a=act();if(a)a.fn()}catch(e){}}
  tp.style.display='none';still=0});
 let still=0,lastPos='';
 addEventListener('pointerdown',()=>{still=0},true);addEventListener('keydown',()=>{still=0},true);
 function idleBtn(host,dt){
  const S=window.fortressScene&&window.fortressScene();let pos='';try{pos=S?[S.cam.x.toFixed(2),S.cam.z.toFixed(2),S.cam.yaw.toFixed(2)].join():''}catch(e){}
  if(pos!==lastPos){lastPos=pos;still=0}else still+=dt;
  const st=step(),need=st&&['arcade','hangar','launch','party','fortress'].includes(st.type)&&!(st.type==='party'&&S&&S.party);
  if(tp.parentNode!==host)host.appendChild(tp);
  tp.style.display=need&&still>=10&&host.id==='fortress'?'block':'none';
 }
 let idle=0,lastKey='',nudged=false,lastT=performance.now();
 function tick(){
  const now=performance.now(),dt=Math.min(1,(now-lastT)/1000);lastT=now;
  const host=hgOn()||fzOn();
  for(const [h,b] of boxes)if(h!==host)b.classList.remove('on');
  if(!host){tp.style.display='none';return}
  let ok=false;try{ok=novelActive()&&state.novel.phase==='play'&&!novelSceneRun&&['seme','figlio','guscio'].includes(state.novel.campaign)}catch(e){}
  const b=boxFor(host);
  const rg=document.querySelector('.rg-box');const scene=rg&&rg.style.display!=='none'&&rg.offsetParent;
  if(!ok||scene){b.classList.remove('on');idle=0;tp.style.display='none';return}
  idleBtn(host,dt);
  const st=step(),key=state.novel.ch+':'+state.novel.step;if(key!==lastKey){const had=!!lastKey;lastKey=key;idle=0;nudged=false;
   // v6.19: missione finita mentre sei nella Fortezza → avviso qui dentro e si passa subito alla successiva
   if(had){let lab='';try{lab=novelStepLabel()}catch(e){lab=st?st.label:''}const n=document.createElement('div');n.className='fz-done';n.innerHTML='✅ <b>Missione completata</b><br><span></span>';n.querySelector('span').textContent='Ora: '+lab;
    n.style.cssText='position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:9;padding:10px 14px;border:2px solid #c8a070;border-radius:12px;background:rgba(20,14,8,.9);color:#ffeedd;font:13px/1.4 monospace;text-align:center;max-width:78vw;pointer-events:none;transition:opacity .6s';
    host.appendChild(n);setTimeout(()=>n.style.opacity='0',3200);setTimeout(()=>n.remove(),4000);try{Snd&&Snd.chime&&Snd.chime()}catch(e){}}}
  const a=act();let lab='';try{lab=novelStepLabel()}catch(e){lab=st?st.label:''}
  b.querySelector('.gt').textContent='📖 '+lab;const bt=b.querySelector('button');bt.textContent=a?'▶ '+a.label:'';bt.style.display=a?'':'none';
  // sotto la barra dei pulsanti della Fortezza
  let top=56;try{if(host.id==='fortress'){const t=host.querySelector('#fztitle');if(t){const r=t.getBoundingClientRect(),h=host.getBoundingClientRect();top=r.bottom-h.top+6}}else top=52}catch(e){}
  b.style.top=top+'px';b.classList.add('on');
  // la missione va avanti da sola
  const S=window.fortressScene&&window.fortressScene();
  if(host.id==='fortress'&&S&&!S.outside&&!S.pool){idle+=dt;
   if(st&&st.type==='party'&&!S.party&&idle>14){idle=0;toast('🔔 Suonano alla porta: gli ospiti sono arrivati');try{document.getElementById('fzparty')?.click()}catch(e){}}
   if(st&&st.type==='arcade'&&idle>18&&!nudged){nudged=true;b.classList.add('pulse');const who=state.novel.campaign==='figlio'?'teo':'nara';
    try{window.__fzStage&&window.__fzStage.talk&&window.__fzStage.talk(who,3)}catch(e){}toast('🏓 '+(who==='teo'?'Teo':'Nara')+': «Allora, questa partita? Il tavolo è nella galleria.»')}
   if(st&&(st.type==='hangar'||st.type==='launch')&&idle>22&&!nudged){nudged=true;b.classList.add('pulse');toast('🛗 L’ascensore per l’hangar è nella galleria, accanto alla vetrata')}
  }
  if(!nudged)b.classList.remove('pulse');
 }
 setInterval(()=>{try{tick()}catch(e){}},400);
})();
