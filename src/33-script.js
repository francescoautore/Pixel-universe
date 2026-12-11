
(function(){
 const H=window.__saveHub;if(!H)return;
 const {MODES,autoKey,modeSlotKey,SLOTS,savesHtml,loadKey,esc2,modeOfState}=H;
 try{localStorage.setItem('pu_autoExport','0')}catch(e){}
 const FILE='PixelUniverse_Salvataggi.pus',MAGIC='PUBUNDLE1:';
 const keys=()=>{const out=[];for(const m of Object.keys(MODES)){out.push(autoKey(m));for(let i=1;i<=SLOTS;i++)out.push(modeSlotKey(m,i))}return out};
 const metaGet=()=>{try{return JSON.parse(localStorage.getItem('pu_meta')||'{}')}catch(e){return {}}};
 const metaSet=m=>{try{localStorage.setItem('pu_meta',JSON.stringify(m))}catch(e){}};
 // ── IndexedDB per ricordare il file scelto ──
 const idb=()=>new Promise((res,rej)=>{try{const r=indexedDB.open('pu_hub',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}});
 const hget=async k=>{try{const db=await idb();return await new Promise(res=>{const q=db.transaction('h').objectStore('h').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)})}catch(e){return null}};
 const hset=async(k,v)=>{try{const db=await idb();await new Promise(res=>{const t=db.transaction('h','readwrite');t.objectStore('h').put(v,k);t.oncomplete=res;t.onerror=res})}catch(e){}};
 // ── bundle ──
 // Formato 2: un solo blocco compresso (binario, niente base64) con tutte le partite dentro: circa un terzo più leggero.
 const MAGIC2='PUBUNDLE2:';
 const kb=n=>n<1024?n+' B':n<1048576?Math.round(n/1024)+' KB':(n/1048576).toFixed(1)+' MB';
 function bundleBytes(){
  const saves={};let count=0;
  for(const k of keys()){const v=localStorage.getItem(k);if(!v)continue;try{saves[k]=JSON.parse(decodeGameSave(v))}catch(e){saves[k]=v}count++}
  const body=pako.deflate(JSON.stringify({v:2,exportedAt:Date.now(),last:localStorage.getItem('pu_last'),meta:metaGet(),saves}),{level:9});
  const head=new TextEncoder().encode(MAGIC2),out=new Uint8Array(head.length+body.length);
  out.set(head);out.set(body,head.length);out.count=count;return out;
 }
 // Legge qualunque file del gioco: pacchetto nuovo, pacchetto vecchio o singola partita.
 function readSaveBytes(bytes){
  const head=new TextDecoder().decode(bytes.subarray(0,MAGIC2.length));
  if(head===MAGIC2)return {kind:'bundle',data:JSON.parse(pako.inflate(bytes.subarray(MAGIC2.length),{to:'string'}))};
  let text=new TextDecoder().decode(bytes).replace(/^﻿/,'').trim();
  if(text.startsWith(MAGIC))return {kind:'bundle',data:JSON.parse(text.slice(MAGIC.length))};
  return {kind:'single',text};
 }
 // force=true quando il giocatore sceglie il file: le partite del file sostituiscono quelle del browser anche se più vecchie.
 function mergeBundle(b,force){
  const meta=metaGet();let n=0,skipped=0;
  for(const [k,v] of Object.entries(b.saves||{})){
   if(!keys().includes(k))continue;
   const raw=typeof v==='string'?v:(v&&typeof v==='object'?encodeGameSave(JSON.stringify(v)):null);if(!raw)continue;
   const local=localStorage.getItem(k),tb=b.meta?.[k]?.t||b.exportedAt||0,tl=meta[k]?.t||0;
   if(force||!local||tb>tl){try{localStorage.setItem(k,raw);meta[k]={t:tb,day:b.meta?.[k]?.day};n++}catch(e){console.warn(e);skipped++}}
  }
  metaSet(meta);
  if(b.last&&!localStorage.getItem('pu_last'))localStorage.setItem('pu_last',b.last);
  if(skipped)toast('⚠️ '+skipped+' salvataggi non importati: memoria del browser piena');
  return n;
 }
 function download(name,data){const url=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}
 // ── Cartella unica «Pixel Universe Salvataggi»: ogni esportazione finisce qui e l’importazione cerca qui ──
 const FOLDER='Pixel Universe Salvataggi';
 const inApp=!!window.AndroidGame||!!window.__pixelApk||/PixelUniverseApp/.test(navigator.userAgent); // v5.9.11: nell'app Android il selettore di cartelle non funziona: si usano Download e il selettore di file
 const canFolder=typeof window.showDirectoryPicker==='function'&&!inApp;
 let dir=null;
 async function hasPermission(h,interactive){
  try{if(!h.queryPermission)return true;
   if(await h.queryPermission({mode:'readwrite'})==='granted')return true;
   return interactive&&await h.requestPermission({mode:'readwrite'})==='granted';
  }catch(e){return false}
 }
 // interactive=true solo dopo un tocco del giocatore: la prima volta chiede dove creare la cartella.
 async function saveFolder(interactive){
  if(!canFolder)return null;
  if(!dir)dir=await hget('dir');
  if(dir&&await hasPermission(dir,interactive))return dir;
  if(!interactive)return null;
  toast('📂 Scegli dove creare la cartella «'+FOLDER+'» (es. Documenti): verrà usata sempre, sia per esportare sia per importare');
  const base=await window.showDirectoryPicker({id:'pixeluniverse',mode:'readwrite',startIn:'documents'});
  dir=base.name===FOLDER?base:await base.getDirectoryHandle(FOLDER,{create:true});
  await hset('dir',dir);
  return dir;
 }
 async function writeToFolder(name,data){
  const d=await saveFolder(true);if(!d)throw new Error('Cartella non disponibile');
  const fh=await d.getFileHandle(name,{create:true}),w=await fh.createWritable();
  await w.write(data);await w.close();return fh;
 }
 // Esporta partita: scrive nella stessa cartella (download nella cartella Download solo se il browser non lo consente).
 const _exportSingle=window.exportGameSave;
 async function exportGameToFolder(){
  if(canFolder){
   try{
    ensureCrew();
    const data=encodeGameSave(snapshot()),name='PixelUniverse_'+(state.saveMode||'partita')+'_Giorno_'+state.day+'.pus';
    await writeToFolder(name,data);
    toast('💾 Partita esportata in '+FOLDER+'/'+name);return;
   }catch(e){if(e?.name==='AbortError'){toast('Esportazione annullata');return}console.warn('[Pixel Universe] cartella non disponibile',e)}
  }
  _exportSingle();
 }
 try{exportGameSave=exportGameToFolder;window.exportGameSave=exportGameToFolder}catch(e){}
 const types=[{description:'Salvataggi Pixel Universe',accept:{'application/octet-stream':['.pus']}}];
 const stamp=()=>{const d=new Date(),p=x=>String(x).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'_'+p(d.getHours())+'-'+p(d.getMinutes())};
 async function exportAll(){
  const data=bundleBytes(),size=kb(data.length);
  if(!data.count){toast('Nessun salvataggio da esportare');return false}
  if(canFolder){
   try{await writeToFolder(FILE,data);toast('💾 '+data.count+' salvataggi esportati · '+size+' · '+FOLDER+'/'+FILE);return true}
   catch(e){if(e?.name==='AbortError'){toast('💾 Salvato nel browser · esportazione annullata');return false}console.warn(e)}
  }
  if(typeof window.showSaveFilePicker==='function'&&!inApp){
   try{
    let fh=await hget('file');
    if(fh){let p=await fh.queryPermission({mode:'readwrite'});if(p!=='granted')p=await fh.requestPermission({mode:'readwrite'});if(p!=='granted')fh=null}
    if(!fh){fh=await window.showSaveFilePicker({id:'pixeluniverse',suggestedName:FILE,startIn:'downloads',types});await hset('file',fh)}
    const w=await fh.createWritable();await w.write(data);await w.close();
    toast('💾 '+data.count+' salvataggi esportati · '+size+' · file aggiornato: '+fh.name);return true;
   }catch(e){if(e?.name==='AbortError'){toast('💾 Salvato nel browser · esportazione annullata');return false}console.warn(e)}
  }
  // Senza sovrascrittura: nome con data e ora, così il file più recente si riconosce subito.
  const name='PixelUniverse_Salvataggi_'+stamp()+'.pus';
  download(name,data);
  toast('💾 '+name+' · '+size+' nei Download (puoi eliminare le copie più vecchie)');return true;
 }
 async function autoImport(interactive){
  const el=document.getElementById('hubStatus');const say=t=>{if(el)el.textContent=t};
  if(inApp){say('📱 Nell’app i file esportati finiscono in Download/PixelUniverse. «Importa file» apre la scelta dei file del telefono: vai in Download/PixelUniverse e tocca il file .pus.');return}
  if(!canFolder&&typeof window.showSaveFilePicker!=='function'){say('Questo browser non permette di creare cartelle: i file esportati vanno in Download e iniziano con «PixelUniverse_». Quando importi, apri la cartella Download.');return}
  try{
   if(canFolder){
    const d=await saveFolder(interactive).catch(e=>null);
    if(!d){say(dir||await hget('dir')?'📂 Cartella «'+FOLDER+'» · tocca «Aggiorna dal file» per riaprirla':'📂 Alla prima esportazione o importazione sceglierai dove creare la cartella «'+FOLDER+'».');return}
    let fh=null;try{fh=await d.getFileHandle(FILE)}catch(e){}
    if(!fh){say('📂 Cartella «'+FOLDER+'» collegata · ancora nessun «'+FILE+'»');return}
    const r=readSaveBytes(new Uint8Array(await (await fh.getFile()).arrayBuffer()));
    if(r.kind!=='bundle'){say('Il file '+FILE+' non è un pacchetto di salvataggi.');return}
    const n=mergeBundle(r.data,false);
    say(n>0?'📥 Importati automaticamente '+n+' salvataggi da '+FOLDER+'/'+FILE:'✔ Salvataggi aggiornati · cartella «'+FOLDER+'»');
    if(n>0)renderHub();
    return;
   }
   const fh=await hget('file');if(!fh){say('Nessun file di salvataggi collegato: esporta una volta (o importa) per collegarlo.');return}
   let p=await fh.queryPermission({mode:'read'});
   if(p!=='granted'){if(!interactive){say('Tocca «Aggiorna dal file» per consentire la lettura dell’ultimo file esportato.');return}p=await fh.requestPermission({mode:'read'})}
   if(p!=='granted'){say('Accesso al file negato.');return}
   const r=readSaveBytes(new Uint8Array(await (await fh.getFile()).arrayBuffer()));
   if(r.kind!=='bundle'){say('Il file collegato non è un pacchetto di salvataggi.');return}
   const n=mergeBundle(r.data,false);
   say(n>0?'📥 Importati automaticamente '+n+' salvataggi dall’ultimo file ('+fh.name+')':'✔ Salvataggi già aggiornati rispetto al file '+fh.name);
   if(n>0)renderHub();
  }catch(e){say('Impossibile leggere il file: '+(e?.message||e))}
 }
 // Importa file: apre direttamente la cartella dei salvataggi ed elenca i file, dal più recente.
 // v5.9.12 · nell'app Android: elenco dei .pus nella cartella scelta una volta (per esempio Download), come nella versione per browser
 function appSaves(){
  const A=window.AndroidGame;let files=[];
  try{files=JSON.parse(A.listSaves()||'[]')}catch(e){}
  files.sort((a,b)=>(b.mod||0)-(a.mod||0));
  const when=t=>t?new Date(t).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  window.__apkFolderPicked=()=>appSaves();
  window.__apkImport=i=>{const f=files[i];if(!f)return;const b64=A.readSave(f.uri);if(!b64){toast('Impossibile leggere il file');return}
   const bin=atob(b64),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);importFile(new File([u],f.name))};
  const has=A.hasFolder&&A.hasFolder();
  openMenu('saveFolder',appSaves,'<h2>📂 Salvataggi sul telefono</h2>'+
   (has?'<p class="muted">File .pus trovati nella cartella che hai scelto e nelle sue sottocartelle (anche quelli esportati dalla versione per browser).</p>':'<p>Scegli una volta la cartella dove tieni i salvataggi, per esempio <b>Download</b>: l’app li troverà da sola anche in futuro, compresi quelli esportati dal browser.</p>')+
   (files.length?files.map((f,i)=>'<div class="line"><span><b>'+esc2(f.name)+'</b><small>'+when(f.mod)+' · '+kb(f.size||0)+'</small></span><button onclick="__apkImport('+i+')">📥 Importa</button></div>').join(''):has?'<p class="muted">Nessun file .pus in questa cartella.</p>':'')+
   '<div class="chips">'+btn(has?'📁 Cambia cartella':'📁 Scegli la cartella',()=>A.pickFolder())+btn('📄 Scegli un file…',pickWithInput)+btn('◂ Salvataggi',renderHub)+'</div>');
 }
 async function pickAndImport(){
  if(inApp&&window.AndroidGame&&window.AndroidGame.listSaves)return appSaves();
  if(!canFolder)return pickWithInput();
  let d;
  try{d=await saveFolder(true)}catch(e){if(e?.name==='AbortError')return;console.warn(e);return pickWithInput()}
  if(!d)return pickWithInput();
  const files=[];
  try{for await(const [name,h] of d.entries()){if(h.kind==='file'&&/\.pus$/i.test(name)){try{files.push(await h.getFile())}catch(e){}}}}
  catch(e){console.warn(e);return pickWithInput()}
  files.sort((a,b)=>b.lastModified-a.lastModified);
  const when=t=>new Date(t).toLocaleString('it-IT',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
  openMenu('saveFolder',pickAndImport,'<h2>📂 '+FOLDER+'</h2>'+
   '<p class="muted">Qui finiscono tutte le esportazioni ed è qui che il gioco cerca quando importi. «'+FILE+'» contiene tutti i salvataggi; gli altri file sono singole partite.</p>'+
   (files.length?files.map((f,i)=>'<div class="line"><span><b>'+esc2(f.name)+'</b><small>'+when(f.lastModified)+' · '+kb(f.size)+'</small></span>'+btn('📥 Importa',()=>importFile(files[i]))+'</div>').join(''):'<p>La cartella è vuota: esporta una partita per creare il primo file.</p>')+
   '<div class="chips">'+btn('📄 Altro file…',pickWithInput)+
   btn('📁 Cambia cartella',async()=>{const old=dir;dir=null;try{await hset('dir',null);await saveFolder(true);pickAndImport()}catch(e){dir=old;await hset('dir',old);if(e?.name!=='AbortError')toast('Impossibile usare quella cartella')}})+
   btn('◂ Salvataggi',renderHub)+'</div>');
 }
 async function pickWithInput(){
  // Se possibile il selettore si apre già dentro la cartella dei salvataggi.
  if(typeof window.showOpenFilePicker==='function'&&!inApp){
   try{const [h]=await window.showOpenFilePicker({id:'pixeluniverse',startIn:dir||'documents'});if(h)importFile(await h.getFile());return}
   catch(e){if(e?.name==='AbortError')return;console.warn(e)}
  }
  // Nessun filtro sul tipo di file: su Android e iPhone il filtro «.pus» nascondeva o rendeva grigi i salvataggi.
  const input=document.createElement('input');input.type='file';
  input.onchange=()=>{const f=input.files[0];if(f)importFile(f)};
  input.click();
 }
 async function importFile(f){{
   if(f.size>40*1024*1024){toast('File troppo grande: non sembra un salvataggio di Pixel Universe');return}
   const loading=document.getElementById('gameLoading');if(loading)loading.hidden=false;
   try{
    const r=readSaveBytes(new Uint8Array(await f.arrayBuffer()));
    if(r.kind==='bundle'){
     const n=Object.keys(r.data.saves||{}).length;
     if(!n){toast('Il file non contiene salvataggi');return}
     if(!confirm('Il file contiene '+n+' salvataggi. Importarli? Sostituiranno quelli nelle stesse posizioni.'))return;
     const done=mergeBundle(r.data,true);toast('📥 Importati '+done+' salvataggi dal file');renderHub();return;
    }
    try{parseGameSave(r.text)}catch(e){toast('Questo file non è un salvataggio di Pixel Universe');return}
    if(!confirm('Importare questa partita e sostituire quella in corso?'))return;
    localStorage.setItem('pu_import_tmp',r.text);loadKey('pu_import_tmp');localStorage.removeItem('pu_import_tmp');
   }catch(e){console.error(e);toast('File non valido o danneggiato')}
   finally{if(loading)loading.hidden=true}}
 }
 // Anche i pulsanti «Importa file» del menu iniziale usano lo stesso lettore.
 try{pickGameSave=pickAndImport;window.pickGameSave=pickAndImport}catch(e){}
 function renderHub(){
  const hold=window.__menuHold===true,mode=hold?null:modeOfState(state);
  openMenu('showSaves',renderHub,'<h2>💾 Salvataggi</h2>'+
   '<p class="muted">Un’unica schermata per salvare e caricare. «Esporta partita» crea un file piccolo con la sola partita in corso; «Esporta tutto» crea un file con <b>tutti</b> i salvataggi (Sandbox, Storia 1, Storia 2, slot e automatici).</p>'+
   (typeof lastSaveError!=='undefined'&&lastSaveError?'<p style="color:#ffb7a5">Ultimo salvataggio non riuscito: '+esc2(lastSaveError)+'</p>':'')+
   '<div class="hub-status" id="hubStatus"></div>'+
   '<div class="chips">'+(hold?'':btn('💾 Esporta partita',()=>window.exportGameSave()))+btn('📦 Esporta tutto',()=>exportAll())+btn('📥 Importa file',pickAndImport)+((canFolder||typeof window.showSaveFilePicker==='function')&&!inApp?btn('🔄 Aggiorna dal file',()=>autoImport(true)):'')+'</div>'+
   savesHtml(mode)+
   '<div class="chips">'+(hold?btn('◂ Indietro',()=>window.titleScreen()):'')+btn('▶ Nuova partita',()=>window.newGameMenu())+'</div>');
  autoImport(false);
 }
 window.showSaves=renderHub;showSaves=renderHub;
 // metadati e export unico dopo ogni salvataggio manuale
 const _save=save;
 save=function(slot=0,notify=true){
  const ok=_save(slot,notify);
  if(ok){try{const mode=modeOfState(state),k=slot>0?modeSlotKey(mode,slot):autoKey(mode),m=metaGet();m[k]={t:Date.now(),day:state.day};metaSet(m)}catch(e){}
   if(notify&&slot>0&&!inApp&&(canFolder||typeof window.showSaveFilePicker==='function'))exportAll().catch(e=>console.error(e))}
  return ok;
 };
 window.__hubExport=exportAll;
 /* v6.57 · per la copia di sicurezza automatica (src/99e) */
 window.__hub={bundle:bundleBytes,read:readSaveBytes,merge:mergeBundle,keys,inApp,canFolder,FILE,
  quiet:async(name,data)=>{if(!canFolder)return false;const d=dir||await hget('dir');if(!d||!await hasPermission(d,false))return false;const fh=await d.getFileHandle(name,{create:true}),w=await fh.createWritable();await w.write(data);await w.close();return (d.name||FOLDER)+'/'+name}};
 // ───────── sfondo casuale del menu iniziale ─────────
 let bg=null,drawn=false,running=false;
 function mk(){if(bg)return bg;bg=document.createElement('div');bg.id='titleBg';bg.innerHTML='<canvas></canvas>';document.body.appendChild(bg);return bg}
 function paintBackdrop(){
  const holder=mk(),cv=holder.firstChild,iw=Math.max(innerWidth,360),ih=Math.max(innerHeight,600),k=Math.min(1,1200/Math.max(iw,ih)),W=Math.round(iw*k),Hh=Math.round(ih*k);
  cv.width=W;cv.height=Hh;const ctx2=cv.getContext('2d');
  const R=Math.random,off=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(2,Math.ceil(w));c.height=Math.max(2,Math.ceil(h));return c};
  const layers=[0.04,0.1,0.22].map((par,li)=>{const t=off(W,Hh),c=t.getContext('2d'),n=[260,150,70][li];for(let i=0;i<n;i++){const s=li===2&&R()<.25?2:1;c.fillStyle='rgba(255,255,255,'+(.2+R()*.7)+')';c.fillRect(Math.floor(R()*W),Math.floor(R()*Hh),s,s)}return {t,par}});
  const neb=off(W*2,Hh);{const c=neb.getContext('2d');for(let n=0;n<9;n++){const x=R()*W*2,y=R()*Hh,r=160+R()*320,hue=Math.floor(R()*360),f=c.createRadialGradient(x,y,2,x,y,r);f.addColorStop(0,'hsla('+hue+',60%,45%,.24)');f.addColorStop(1,'hsla('+hue+',60%,30%,0)');c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r)}}
  const dust=Array.from({length:46},()=>({x:R(),y:R(),s:1+R()*3,a:.15+R()*.4}));
  const vig=off(W,Hh);{const c=vig.getContext('2d'),v=c.createRadialGradient(W/2,Hh/2,Math.min(W,Hh)*.3,W/2,Hh/2,Math.max(W,Hh)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(2,3,10,.62)');c.fillStyle=v;c.fillRect(0,0,W,Hh)}
  const mode=window.__bgForce||(R()<.3?'galaxy':'system');let scene=null;
  try{
   if(mode==='galaxy'){
    const gw=W*1.9,gh=Hh*1.5,g=off(gw,gh),c=g.getContext('2d'),pts=systems.filter(s=>typeof s.x==='number');let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;
    for(const s of pts){minx=Math.min(minx,s.x);maxx=Math.max(maxx,s.x);miny=Math.min(miny,s.y);maxy=Math.max(maxy,s.y)}
    const sc=Math.min(gw*.92/(maxx-minx||1),gh*.9/(maxy-miny||1)),ox=gw/2-(minx+maxx)/2*sc,oy=gh/2-(miny+maxy)/2*sc;
    c.globalCompositeOperation='lighter';
    for(const s of pts){const x=ox+s.x*sc,y=oy+s.y*sc,pal=(typeof solarPalettes!=='undefined'&&solarPalettes[s.star])||[[255,200,120],[255,200,120],[255,255,255]],col=pal[1].join(','),r=5+R()*11;
     const gg=c.createRadialGradient(x,y,0,x,y,r*3.2);gg.addColorStop(0,'rgba('+col+',.95)');gg.addColorStop(.3,'rgba('+col+',.38)');gg.addColorStop(1,'rgba('+col+',0)');c.fillStyle=gg;c.beginPath();c.arc(x,y,r*3.2,0,6.28);c.fill()}
    scene={mode:'galaxy',g,gw,gh};
   }else{
    const wantBH=R()<.12,cur=systems[state&&state.system];
    const cand=systems.filter(s=>s.planets&&s.planets.length>=3&&!(typeof isDarkSystem==='function'&&isDarkSystem(s.id))&&(typeof isBlackHole!=='function'||isBlackHole(s)===wantBH));
    const sys=(cur&&cur.planets&&cur.planets.length>=3&&R()<.5?cur:null)||cand[Math.floor(R()*cand.length)]||systems[0];
    const sr=Hh*.5,sunS=off(sr*3.4,sr*3.4),sc=sunS.getContext('2d');
    if(typeof isBlackHole==='function'&&isBlackHole(sys)&&window.skyBlackHole){window.skyBlackHole(sc,sunS.width/2,sunS.height/2,sr*.55,R()*20,200,sys.id)}
    else if(typeof paintSystemSun==='function'){sc.save();sc.translate(sunS.width/2,sunS.height/2);try{paintSystemSun(sc,sys,sr)}catch(e){}sc.restore()}
    const list=sys.planets.slice(0,8),pl=[];let x=sr*1.9;
    list.forEach((p,i)=>{
     const pr=Hh*(.07+R()*.16),pad=1.5,sp=off(pr*2*pad,pr*2*pad),c=sp.getContext('2d');
     try{paintPlanet(c,sys,p,sp.width/2,sp.height/2,pr)}catch(e){}
     x+=pr*2.2+Hh*(.35+R()*.3);
     pl.push({sp,x,y:Hh*(.5+(R()-.5)*.36),pr,pad,bob:R()*6.28,spd:.05+R()*.08});x+=pr;
    });
    scene={mode:'system',sunS,sr,pl,end:x};
   }
  }catch(e){console.warn('sfondo menu',e)}
  const t0=performance.now(),dir=R()<.5?1:-1;
  const tri=p=>{const q=p%2;const u=q<1?q:2-q;return u*u*(3-2*u)};
  function frame(){
   if(!document.body.classList.contains('title-bg')){running=false;return}
   requestAnimationFrame(frame);if(document.hidden)return;
   const t=(performance.now()-t0)/1000,c=ctx2;
   c.fillStyle='#04060f';c.fillRect(0,0,W,Hh);
   const g=c.createLinearGradient(0,0,0,Hh);g.addColorStop(0,'#04060f');g.addColorStop(1,'#0b1224');c.fillStyle=g;c.fillRect(0,0,W,Hh);
   if(!scene)return;
   if(scene.mode==='galaxy'){
    const zm=1.05+.28*tri(t/70),ph=tri(t/55),px=(ph-.5)*(scene.gw-W*zm)*.8,py=Math.sin(t/23)*Hh*.12;
    c.drawImage(neb,-(t*3%W)*.3,0);c.drawImage(layers[0].t,0,0);
    c.save();c.translate(W/2,Hh/2);c.scale(zm,zm);c.rotate(Math.sin(t/60)*.05);c.drawImage(scene.g,-scene.gw/2+px*(dir),-scene.gh/2+py);c.restore();
    c.drawImage(layers[2].t,-(t*6%W),0);c.drawImage(layers[2].t,W-(t*6%W),0);
   }else{
    const span=Math.max(1,scene.end-W*.9),prog=tri(t/110),cx=prog*span*(dir>0?1:1),zm=1+.1*Math.sin(t/17),cyo=Math.sin(t/29)*Hh*.05;
    c.drawImage(neb,-((cx*.03)%(W*2)),0);
    for(const L of layers){const o=(cx*L.par)%W;c.drawImage(L.t,-o,0);c.drawImage(L.t,W-o,0)}
    c.save();c.translate(W/2,Hh/2+cyo);c.scale(zm,zm);c.translate(-W/2,-Hh/2);
    // orbite: grandi archi concentrici intorno alla stella
    c.strokeStyle='rgba(170,195,255,.12)';c.lineWidth=1.2;
    for(const p of scene.pl){c.beginPath();c.arc(-cx,Hh/2,p.x,0,6.283);c.stroke()}
    // stella
    const pulse=1+.012*Math.sin(t*1.7),sx=-cx-scene.sr*.2;
    c.save();c.translate(sx,Hh/2);c.scale(pulse,pulse);c.drawImage(scene.sunS,-scene.sunS.width/2,-scene.sunS.height/2);c.restore();
    c.save();c.globalCompositeOperation='lighter';const gl=c.createRadialGradient(sx,Hh/2,scene.sr*.8,sx,Hh/2,scene.sr*2.6);gl.addColorStop(0,'rgba(255,220,150,.20)');gl.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=gl;c.fillRect(sx-scene.sr*2.7,0,scene.sr*5.4,Hh);c.restore();
    for(const p of scene.pl){
     const x=p.x-cx*1+Math.sin(t*p.spd+p.bob)*6,y=p.y+Math.cos(t*p.spd*.8+p.bob)*Hh*.02;
     if(x<-p.pr*2||x>W+p.pr*2)continue;
     c.drawImage(p.sp,x-p.sp.width/2,y-p.sp.height/2);
    }
    c.restore();
    // pulviscolo in primo piano: dà la sensazione di viaggio
    for(const d of dust){const x=((d.x*W*1.4-cx*1.6*(.6+d.s*.3))%(W*1.4)+W*1.4)%(W*1.4)-W*.2,y=d.y*Hh;c.fillStyle='rgba(200,215,240,'+d.a+')';c.beginPath();c.arc(x,y,d.s*.8,0,6.283);c.fill()}
   }
   c.drawImage(vig,0,0);
  }
  if(!running){running=true;requestAnimationFrame(frame)}
  drawn=true;
 }
 const TITLE_KEYS=new Set(['title','newGame','showSaves','loadMenu','welcome']);
 const _open=openMenu;
 openMenu=function(key){
  const r=_open.apply(this,arguments);
  try{if(window.__menuHold===true&&TITLE_KEYS.has(key)){document.body.classList.add('title-bg');if(!drawn)paintBackdrop();else if(!running)paintBackdrop()}else document.body.classList.remove('title-bg')}catch(e){}
  return r;
 };
 if(window.__menuHold===true){try{paintBackdrop();document.body.classList.add('title-bg')}catch(e){console.warn(e)}}
 setInterval(()=>{if(window.__menuHold!==true&&document.body.classList.contains('title-bg'))document.body.classList.remove('title-bg')},400);
})();
