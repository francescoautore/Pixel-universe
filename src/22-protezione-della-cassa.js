
/* Pixel Universe · protezione della cassa: i crediti non possono più diventare NaN. */
(function(){
'use strict';
const KEY='pu_lastCredits',MIN_REPAIR=20000;
let lastGood=650,guarded=null;
function remembered(){try{const v=JSON.parse(localStorage.getItem(KEY)||'null');return v&&Number.isFinite(v.c)?v:null}catch(e){return null}}
function fromSaves(){
 // Cerca nei salvataggi del browser l'ultimo valore valido dei crediti.
 let best=null;
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!/^pu_(auto|.*_slot)/.test(k||''))continue;
  try{const d=parseGameSave(decodeGameSave(localStorage.getItem(k)));const st=d?.state;
   if(st&&Number.isFinite(st.credits)&&st.day<=state.day&&(!best||st.day>best.d))best={c:st.credits,d:st.day}}catch(e){}}
 return best;
}
function repairMarkets(){
 try{for(const sys of systems)for(const p of sys.planets||[]){
  if(Array.isArray(p.stock))for(let g=0;g<goods.length;g++)if(!Number.isFinite(p.stock[g]))p.stock[g]=0;
 }}catch(e){}
 try{for(const sh of state.ships||[]){const c=sh.tradeCargo;if(c){c.qty=Number(c.qty)||0;c.cost=Number(c.cost)||0;if(c.qty<=0)sh.tradeCargo=null}
  if(!Number.isFinite(sh.earnings))sh.earnings=0}}catch(e){}
 try{if(Array.isArray(state.cargo))for(let g=0;g<state.cargo.length;g++)if(!Number.isFinite(state.cargo[g]))state.cargo[g]=0}catch(e){}
}
function install(){
 if(!state||guarded===state)return;
 const raw0=state.credits;let value=raw0==null||raw0===''?NaN:Number(raw0);
 if(!Number.isFinite(value)){
  const rec=remembered()||fromSaves();
  value=Math.max(MIN_REPAIR,rec?rec.c:0);
  setTimeout(()=>toast('Cassa riparata: '+Math.floor(value).toLocaleString('it-IT')+' cr'),600);
 }
 repairMarkets();
 Object.defineProperty(state,'credits',{configurable:true,enumerable:true,
  get(){return value},
  set(v){const n=v==null?NaN:Number(v);if(Number.isFinite(n)){value=n;lastGood=n}else{if(value<MIN_REPAIR){value=MIN_REPAIR;setTimeout(()=>toast('Cassa riparata: '+MIN_REPAIR.toLocaleString('it-IT')+' cr'),0)}console.warn('[Pixel Universe] Valore crediti non valido ignorato:',v,new Error().stack)}}});
 lastGood=value;guarded=state;
}
install();
setInterval(()=>{install();try{if(Number.isFinite(state.credits))localStorage.setItem(KEY,JSON.stringify({c:state.credits,d:state.day}))}catch(e){}},500);
const _apply=applySave;
applySave=function(data){_apply(data);guarded=null;install()};
})();
