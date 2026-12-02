
/* Pixel Universe · esportazione automatica nella cartella «Pixel Universe Salvataggi» a ogni salvataggio manuale. */
(function(){
'use strict';
const FOLDER='Pixel Universe Salvataggi';
const inApp=!!window.AndroidGame||!!window.__pixelApk||/PixelUniverseApp/.test(navigator.userAgent);
const canPick=typeof window.showDirectoryPicker==='function'&&!inApp; // v5.9.11: non nell'app Android
let dirHandle=null,folderName='';
function idb(){return new Promise((ok,ko)=>{const r=indexedDB.open('pu_fs',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
async function idbGet(k){const db=await idb();return new Promise(ok=>{const t=db.transaction('h').objectStore('h').get(k);t.onsuccess=()=>ok(t.result||null);t.onerror=()=>ok(null)})}
async function idbSet(k,v){const db=await idb();return new Promise(ok=>{const t=db.transaction('h','readwrite');t.objectStore('h').put(v,k);t.oncomplete=()=>ok(true);t.onerror=()=>ok(false)})}
const ready=(async()=>{try{if(canPick){dirHandle=await idbGet('dir');folderName=dirHandle?.name||''}}catch(e){dirHandle=null}})();
async function pickFolder(){
 // L'utente sceglie la posizione (es. memoria interna); dentro viene creata la cartella del gioco.
 const base=await window.showDirectoryPicker({id:'pixeluniverse',mode:'readwrite',startIn:'documents'});
 dirHandle=await base.getDirectoryHandle(FOLDER,{create:true});
 folderName=base.name+'/'+FOLDER;
 await idbSet('dir',dirHandle);
 return dirHandle;
}
async function permitted(h){
 if(!h?.queryPermission)return true;
 if(await h.queryPermission({mode:'readwrite'})==='granted')return true;
 return await h.requestPermission({mode:'readwrite'})==='granted';
}
function fileName(slot){
 const mode=state.saveMode||'partita';
 return 'PixelUniverse_'+mode+'_'+(slot>0?'slot'+slot:'auto')+'.pus';
}
function download(name,data){
 const url=URL.createObjectURL(new Blob([data],{type:'application/octet-stream'}));
 const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),4000);
}
async function exportToFolder(slot,choose=false){
 const data=encodeGameSave(snapshot()),name=fileName(slot);
 if(canPick){
  try{
   await ready;
   if(!dirHandle||choose)await pickFolder();
   else if(!await permitted(dirHandle))await pickFolder();
   const fh=await dirHandle.getFileHandle(name,{create:true});
   const w=await fh.createWritable();await w.write(data);await w.close();
   toast('💾 Salvato ed esportato in '+(folderName||FOLDER)+'/'+name);
   return true;
  }catch(e){
   if(e?.name==='AbortError'){toast('💾 Salvato in memoria · esportazione annullata');return false}
   console.warn('[Pixel Universe] Cartella non disponibile, uso il download',e);
  }
 }
 // Senza accesso alle cartelle: se il browser permette di scegliere un file, la prima volta lo scegli
 // e dalle volte successive viene sovrascritto lo stesso file invece di crearne uno nuovo.
 if(typeof window.showSaveFilePicker==='function'&&!inApp){
  try{
   const key='file:'+name;let fh=await idbGet(key);
   if(fh&&!await permitted(fh))fh=null;
   if(!fh){fh=await window.showSaveFilePicker({id:'pixeluniverse',suggestedName:name,startIn:'documents',
     types:[{description:'Salvataggio Pixel Universe',accept:{'application/octet-stream':['.pus']}}]});try{await idbSet(key,fh)}catch(e){}}
   const w=await fh.createWritable();await w.write(data);await w.close();
   toast('💾 Salvato · aggiornato il file '+fh.name);
   return true;
  }catch(e){
   if(e?.name==='AbortError'){toast('💾 Salvato in memoria · esportazione annullata');return false}
   console.warn('[Pixel Universe] Selezione file non disponibile, uso il download',e);
  }
 }
 // Ultima possibilità: download nella cartella Download (il browser non permette di sovrascrivere).
 download(name,data);
 toast('💾 Salvato · file esportato nella cartella Download (questo browser non permette di sovrascriverlo)');
 return true;
}
window.exportSaveToFolder=exportToFolder;
const _save=save;
save=function(slot=0,notify=true){
 const ok=_save(slot,notify);
 // Solo il pulsante «Salva» degli slot esporta il file; gli autosalvataggi restano interni.
 if(ok&&notify&&slot>0&&localStorage.getItem('pu_autoExport')!=='0')exportToFolder(slot).catch(e=>console.error(e));
 return ok;
};
const _showSaves=showSaves;
showSaves=function(){
 _showSaves();
 try{
  const on=localStorage.getItem('pu_autoExport')!=='0';
  const box=document.createElement('div');box.className='chips';
  const info=document.createElement('p');info.className='muted';
  info.textContent=on?(canPick?('Ogni salvataggio viene esportato in: '+(folderName?folderName:'(scegli la cartella al primo salvataggio)')):(typeof window.showSaveFilePicker==='function'?'Al primo salvataggio di ogni slot scegli dove mettere il file: dopo verrà aggiornato sempre lo stesso file.':'Ogni salvataggio viene esportato come file nella cartella Download (questo browser non permette di creare cartelle né di sovrascrivere i file).')):'Esportazione automatica disattivata.';
  const t=document.createElement('button');t.type='button';t.textContent=on?'📁 Esportazione automatica: ON':'📁 Esportazione automatica: OFF';
  t.onclick=()=>{localStorage.setItem('pu_autoExport',on?'0':'1');showSaves()};
  box.appendChild(t);
  if(canPick){const c=document.createElement('button');c.type='button';c.textContent='📂 Scegli cartella';
   c.onclick=async()=>{try{await pickFolder();toast('Cartella: '+folderName);showSaves()}catch(e){if(e?.name!=='AbortError')toast('Impossibile usare quella cartella')}};box.appendChild(c)}
  const h=panel.querySelector('h2');h?.after(box);h?.after(info);
 }catch(e){}
};
ready.then(()=>{});
})();
