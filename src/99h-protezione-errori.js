/* v6.57 · Protezione dagli errori (primo passo della riorganizzazione).
   Il ciclo principale (loop in src/12) chiede il fotogramma successivo solo alla fine: un errore in uno qualunque
   degli strati di draw/daily/updateUI congelava il gioco per sempre. Ora:
   · loop protetto: se un fotogramma va in errore, l'errore si registra e il gioco continua col fotogramma dopo;
   · daily, openMenu, deployBattle, finishBattle, jump protetti allo stesso modo (l'errore non risale ai pulsanti);
   · registro degli errori aggirati (window.__errors, anche errori non gestiti e promesse rifiutate), visibile in
     ⚙️ Opzioni → «🩺 Errori aggirati», con «Copia» per mandarlo a chi sviluppa;
   · window.PU.hook(nome, strato): modo sicuro per aggiungere uno strato a una funzione globale. Se lo strato va in
     errore, si registra e si chiama la funzione originale: un modulo rotto non trascina con sé gli altri. */
(function(){
 const LOG=[],MAX=40;
 function rec(where,e){
  const msg=String(e&&e.message||e).slice(0,200),stack=String(e&&e.stack||'').split('\n').slice(1,3).map(s=>s.trim()).join(' ← ').slice(0,240);
  const k=where+'|'+msg;let r=LOG.find(x=>x.k===k);
  if(r){r.n++;r.last=Date.now();return}
  LOG.unshift({k,where,msg,stack,n:1,first:Date.now(),last:Date.now(),day:(window.state&&state.day)||0});if(LOG.length>MAX)LOG.pop();
  try{console.warn('[protezione]',where,e)}catch(_){}
 }
 window.__errors=LOG;window.__recError=rec;
 addEventListener('error',ev=>rec('errore',ev.error||ev.message));
 addEventListener('unhandledrejection',ev=>rec('promessa',ev.reason));
 /* strati sicuri per il futuro */
 window.PU=window.PU||{};
 window.PU.hook=function(name,layer){
  const orig=window[name];if(typeof orig!=='function')return false;
  window[name]=function(){const args=arguments;try{return layer.call(this,(...a)=>orig.apply(this,a.length?a:args),args)}catch(e){rec(name+' (strato)',e);return orig.apply(this,args)}};
  return true;
 };
 /* il ciclo principale non si ferma più */
 if(typeof loop==='function'){
  const _loop=loop;let lastFail=0,fails=0;
  loop=function(now){
   try{return _loop(now)}
   catch(e){rec('fotogramma',e);fails++;
    // se sbaglia sempre lo stesso pezzo, almeno non si rincorre a 60 fps
    const wait=fails>30&&performance.now()-lastFail<2000?120:0;lastFail=performance.now();
    if(wait)setTimeout(()=>requestAnimationFrame(loop),wait);else requestAnimationFrame(loop);
   }
  };
 }
 /* funzioni chiamate da pulsanti e orologi */
 const guard=(name,fallback)=>{const f=window[name];if(typeof f!=='function')return;
  window[name]=function(){try{return f.apply(this,arguments)}catch(e){rec(name,e);return typeof fallback==='function'?fallback.apply(this,arguments):fallback}}};
 guard('daily');guard('jump');guard('finishBattle');guard('deployBattle');
 guard('openMenu',function(id){try{toast('⚠️ Questo menu ha avuto un problema: è stato registrato in Opzioni → Errori aggirati')}catch(_){}});
 /* registro nelle Opzioni */
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 window.showErrors=function(){
  const when=t=>new Date(t).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
  openMenu('errors',showErrors,'<h2>🩺 Errori aggirati</h2><p class="muted">Qui finiscono gli errori che prima potevano bloccare il gioco: ora vengono saltati e il gioco continua. Se ne vedi, tocca «Copia» e mandameli.</p>'+
   (LOG.length?LOG.map(r=>'<div class="line"><span><b>'+esc(r.where)+'</b> · '+esc(r.msg)+'<small>'+r.n+'× · ultima '+when(r.last)+' · giorno '+r.day+(r.stack?' · '+esc(r.stack):'')+'</small></span></div>').join(''):'<p>Nessun errore da quando hai aperto il gioco. 👍</p>')+
   '<div class="chips"><button onclick="__copyErrors()">📋 Copia</button><button onclick="__errors.length=0;showErrors()">🧹 Svuota</button><button onclick="showOptions()">◂ Opzioni</button></div>');
 };
 window.__copyErrors=()=>{const t='Pixel Universe · errori\n'+LOG.map(r=>`[${r.where}] ${r.msg} (${r.n}×, giorno ${r.day})\n  ${r.stack}`).join('\n');
  try{navigator.clipboard.writeText(t).then(()=>toast('📋 Copiato'),()=>prompt('Copia da qui:',t))}catch(e){prompt('Copia da qui:',t)}};
 if(typeof openMenu==='function'){const _om=openMenu;openMenu=function(id,fn,html){
  if(id==='options'&&typeof html==='string')html=html.replace(/(<div class="chips">)(?![\s\S]*<div class="chips">)/,'$1<button onclick="showErrors()">🩺 Errori aggirati'+(LOG.length?' ('+LOG.length+')':'')+'</button>');
  const a=[...arguments];a[2]=html;return _om.apply(this,a)}}
})();
