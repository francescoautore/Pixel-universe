/* v6.57 · Salvataggi sicuri.
   - Copia di sicurezza automatica di TUTTI i salvataggi in un file che si sovrascrive sempre:
     app Android → cartella scelta o Download/PixelUniverse (AndroidGame.backup); browser → cartella collegata, senza chiedere nulla.
     Quando: dopo i salvataggi manuali, al massimo ogni 3 minuti dopo gli automatici, e quando l'app va in secondo piano.
     Un secondo file «…_precedente.pus» tiene la copia di almeno 20 minuti prima, se l'ultima fosse rovinata.
   - Ripristino guidato: nell'app, se non c'è nessun salvataggio (app appena installata), al primo avvio
     propone di riprendere i salvataggi dalla cartella Download/PixelUniverse.
   - Nella schermata Salvataggi: stato dell'ultima copia, «Copia adesso», «Ripristina da copia». */
(function(){
 const HUB=()=>window.__hub,A=()=>window.AndroidGame;
 const MAIN='PixelUniverse_Backup.pus',PREV='PixelUniverse_Backup_precedente.pus';
 const inApp=!!window.AndroidGame||!!window.__pixelApk||/PixelUniverseApp/.test(navigator.userAgent);
 const info=()=>{try{return JSON.parse(localStorage.getItem('pu_backup')||'{}')}catch(e){return {}}};
 const setInfo=o=>{try{localStorage.setItem('pu_backup',JSON.stringify({...info(),...o}))}catch(e){}};
 let lastB64=null,busy=false,timer=null,lastAuto=0;
 function b64(u){let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
 function unb64(t){const bin=atob(t),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
 function where(w){if(!w)return '';if(w.startsWith('download:'))return 'Download/PixelUniverse/'+w.slice(9);if(w.startsWith('cartella:'))return 'la cartella scelta ('+w.slice(9)+')';return w}
 async function backupNow(why){
  const H=HUB();if(!H||busy)return false;busy=true;
  try{
   const data=H.bundle();if(!data.count)return false;
   let w='';
   if(inApp&&A()&&A().backup){
    const enc=b64(data),inf=info(),now=Date.now();
    if(lastB64&&now-(inf.rot||0)>20*60e3){try{A().backup(PREV,lastB64);setInfo({rot:now})}catch(e){}}
    w=A().backup(MAIN,enc)||'';lastB64=enc;
   }else if(H.canFolder){
    w=await H.quiet(MAIN,data)||'';
   }
   if(w){setInfo({t:Date.now(),w,n:data.count,size:data.length,why});return true}
   setInfo({fail:Date.now()});return false;
  }catch(e){console.warn('backup',e);return false}
  finally{busy=false}
 }
 window.__backupNow=backupNow;
 /* dopo ogni salvataggio */
 if(typeof save==='function'){
  const _save=save;
  save=function(slot=0,notify=true){
   const ok=_save.apply(this,arguments);
   if(ok){
    clearTimeout(timer);
    const manual=slot>0;
    if(manual||Date.now()-lastAuto>180e3){lastAuto=Date.now();timer=setTimeout(()=>backupNow(manual?'manuale':'automatico'),manual?1200:4000)}
   }
   return ok;
  };
 }
 /* quando l'app va in secondo piano (o si chiude) */
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')backupNow('uscita')});
 addEventListener('pagehide',()=>backupNow('uscita'));
 /* ── ripristino ── */
 function bestFiles(list){
  const score=f=>{const n=(f.name||'').toLowerCase();return (n.startsWith('pixeluniverse_backup')&&!n.includes('precedente')?3:n.startsWith('pixeluniverse_salvataggi')?2:n.includes('precedente')?1:0)};
  return list.slice().sort((a,b)=>score(b)-score(a)||(b.mod||0)-(a.mod||0));
 }
 function restoreFrom(f){
  const H=HUB(),bytesB64=A().readSave(f.uri);if(!bytesB64){toast('Impossibile leggere '+f.name);return false}
  const r=H.read(unb64(bytesB64));
  if(r.kind!=='bundle')return null;
  const n=H.merge(r.data,true);
  toast('🛟 Ripristinati '+n+' salvataggi da '+f.name);
  return n;
 }
 function anySave(){const H=HUB();if(!H)return true;try{return H.keys().some(k=>localStorage.getItem(k))||!!localStorage.getItem('pu_last')}catch(e){return true}}
 let box=null;
 function closeBox(){if(box){box.remove();box=null}}
 function panel(html){
  closeBox();box=document.createElement('div');box.id='puRestore';
  box.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(3,6,16,.86);display:flex;align-items:center;justify-content:center;padding:18px;font:14px/1.45 inherit;color:#e8eeff';
  box.innerHTML='<div style="max-width:420px;width:100%;background:#0d1830;border:1px solid #4a6a96;border-radius:12px;padding:16px 16px 12px;box-shadow:0 10px 40px #000a">'+html+'</div>';
  document.body.appendChild(box);
  box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a,b.dataset.i));
 }
 let found=[];
 const B=(a,t,i)=>'<button data-a="'+a+'"'+(i!=null?' data-i="'+i+'"':'')+' style="margin:4px 6px 4px 0">'+t+'</button>';
 function offer(){
  panel('<h2 style="margin:0 0 8px">🛟 Bentornato!</h2><p>Questa installazione non ha salvataggi. Se avevi già giocato, il gioco ne teneva una copia nel telefono, in <b>Download/PixelUniverse</b>.</p>'+
   '<p class="muted" style="opacity:.75">Tocca «Ripristina» e, se te lo chiede, scegli la cartella <b>PixelUniverse</b> dentro Download e poi «Usa questa cartella».</p>'+
   B('go','📁 Ripristina i salvataggi')+B('file','📄 Scegli un file…')+B('no','Inizia da zero'));
 }
 function listAndRestore(){
  let files=[];try{files=JSON.parse(A().listSaves()||'[]')}catch(e){}
  found=bestFiles(files);
  if(!found.length){panel('<h2 style="margin:0 0 8px">📁 Nessun salvataggio qui</h2><p>In questa cartella non ci sono file .pus. Prova con <b>Download/PixelUniverse</b>.</p>'+B('pick','📁 Scegli un’altra cartella')+B('file','📄 Scegli un file…')+B('no','Inizia da zero'));return}
  const top=found[0],n=restoreFrom(top);
  if(n){
   panel('<h2 style="margin:0 0 8px">✅ Salvataggi ripristinati</h2><p>Ho ripreso <b>'+n+'</b> salvataggi da «'+top.name+'». D’ora in poi la copia si aggiorna da sola.</p>'+B('saves','💾 Apri i salvataggi')+B('no','Chiudi'));
   try{state&&(window.__restored=true)}catch(e){}
   return;
  }
  panel('<h2 style="margin:0 0 8px">📁 Scegli il file</h2><p>Ho trovato questi file:</p>'+found.slice(0,8).map((f,i)=>'<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin:4px 0"><span style="overflow:hidden;text-overflow:ellipsis">'+f.name+'</span>'+B('one','📥',i)+'</div>').join('')+B('no','Chiudi'));
 }
 function act(a,i){
  if(a==='no'){closeBox();return}
  if(a==='saves'){closeBox();try{window.showSaves()}catch(e){}return}
  if(a==='file'){closeBox();try{window.showSaves();setTimeout(()=>{const b=[...document.querySelectorAll('#panel button')].find(x=>/Importa file/.test(x.textContent));b&&b.click()},200)}catch(e){}return}
  if(a==='one'){const f=found[+i];if(!f)return;const H=HUB(),t=A().readSave(f.uri);if(!t){toast('Impossibile leggere il file');return}closeBox();
   const r=H.read(unb64(t));if(r.kind==='bundle'){const n=H.merge(r.data,true);toast('🛟 Ripristinati '+n+' salvataggi')}else{try{localStorage.setItem('pu_import_tmp',r.text);window.__saveHub.loadKey('pu_import_tmp');localStorage.removeItem('pu_import_tmp')}catch(e){toast('File non valido')}}return}
  if(a==='go'||a==='pick'){
   if(a==='go'&&A().hasFolder&&A().hasFolder()){listAndRestore();return}
   const prev=window.__apkFolderPicked;
   window.__apkFolderPicked=()=>{window.__apkFolderPicked=prev;if(A().hasFolder())listAndRestore()};
   A().pickFolder();
  }
 }
 window.__restoreOffer=()=>{if(inApp&&A()&&A().listSaves)offer()};
 /* al primo avvio di un'installazione nuova */
 if(inApp&&A()&&A().listSaves&&A().backup){
  setTimeout(()=>{try{if(!anySave()&&!sessionStorage.getItem('pu_restore_asked')){sessionStorage.setItem('pu_restore_asked','1');offer()}}catch(e){}},2500);
 }
 /* stato della copia nella schermata Salvataggi */
 if(typeof openMenu==='function'){
  const _om=openMenu;
  openMenu=function(id,fn,html){
   if(id==='showSaves'&&typeof html==='string'){
    const i=info(),when=i.t?new Date(i.t).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):null;
    const can=(inApp&&A()&&A().backup)||(HUB()&&HUB().canFolder);
    const line=!can?'<p class="muted">🛡️ Copia di sicurezza automatica: in questo browser non è disponibile; usa «📦 Esporta tutto» ogni tanto.</p>':
     when?'<p class="muted">🛡️ Copia di sicurezza automatica: ultima il '+when+' ('+(i.n||0)+' salvataggi) in '+where(i.w)+'.'+(inApp?' Resta sul telefono anche se disinstalli l’app.':'')+'</p>':
     '<p class="muted">🛡️ Copia di sicurezza automatica: verrà fatta al prossimo salvataggio'+(inApp?' in Download/PixelUniverse':' nella cartella collegata (esporta una volta per collegarla)')+'.</p>';
    html=html.replace('<div class="hub-status"',line+'<div class="chips" style="margin-top:-4px"><button onclick="__backupNow(\'manuale\').then(ok=>{toast(ok?\'🛡️ Copia di sicurezza aggiornata\':\'Copia non riuscita\');showSaves()})">🛡️ Copia adesso</button>'+(inApp?'<button onclick="__restoreOffer()">🛟 Ripristina da copia</button>':'')+'</div><div class="hub-status"');
   }
   return _om.apply(this,arguments.length>2?[id,fn,html,...[].slice.call(arguments,3)]:arguments);
  };
 }
})();
