
/* ═══ v5.6 · Storia 2: obiettivi «vinci una battaglia» con scontro segnalato, protezione dai blocchi ═══ */
(function(){
 const nv=()=>state.novel;
 const forest=()=>nv()&&typeof novelCampaign==='function'&&novelCampaign()==='foresta';
 const cur=()=>{const n=nv();return n&&novelChapters[n.ch]?.steps[n.step]};
 const prevEnemy=()=>{const n=nv(),c=novelChapters[n.ch];for(let k=n.step-1;k>=0;k--)if(c.steps[k].enemy)return c.steps[k].enemy;return {name:'Incursori',count:2,hull:70,shield:20,power:11,color:'#9a8a8a'}};
 const _begin=novelBeginStep;
 novelBeginStep=function(){
  _begin.apply(this,arguments);
  const n=nv(),st=cur();
  if(st?.type==='wins'){
   // la vittoria richiesta ora ha un luogo: un segnale di battaglia nel sistema corrente
   const a=Math.random()*Math.PI*2,r=2600+Math.random()*900;
   n.target={system:state.system,pos:{x:Math.cos(a)*r,y:Math.sin(a)*r},winsFight:true};
   n.base.wins=state.battleWins||0;
  }
 };
 const _label=novelStepLabel;
 novelStepLabel=function(){
  const t=_label.apply(this,arguments),n=nv(),st=cur();
  if(st?.type==='wins'&&n.target?.winsFight)return t+' · 📍 scontro segnalato a '+(systems[n.target.system]?.name||'');
  return t;
 };
 const _done=novelStepDone;
 novelStepDone=function(){
  const n=nv(),st=cur();
  if(st?.type==='wins'){
   if(((state.battleWins||0)-(n.base?.wins||0))>=st.n)return true;
   const t=n.target;
   if(t?.winsFight&&state.mode==='system'&&state.system===t.system&&dist(state,t.pos)<110&&!(battle&&!battle.result)&&state.playtime>=(n.retryAt||0)&&!overlay.classList.contains('show')){
    const e=prevEnemy();
    deployBattle({kind:'novel',name:(typeof forestText==='function'?forestText(e.name):e.name)+' · rinforzi',count:Math.max(2,e.count-1),hull:Math.round(e.hull*.9),shield:Math.round(e.shield*.9),power:e.power,reward:150+n.ch*40,color:e.color,shipRole:'Pirata'});
   }
   return false;
  }
  if(forest()&&(st?.type==='listen'||st?.type==='truce')){
   // se la razza è stata cancellata l'obiettivo non sarebbe più raggiungibile
   try{const d=window.__globe?.dgState?.();if(d?.races?.[st.race]?.wiped){toast('Il silenzio di questa razza è ormai definitivo: la storia prosegue');return true}}catch(e){}
  }
  return _done.apply(this,arguments);
 };
 // salvataggi già fermi su un obiettivo «wins» senza segnale: aggiunge il segnale al caricamento
 const fixLoaded=()=>{try{const n=nv(),st=cur();if(n&&n.phase==='play'&&st?.type==='wins'&&!n.target?.winsFight){const a=Math.random()*Math.PI*2;n.target={system:state.system,pos:{x:Math.cos(a)*2800,y:Math.sin(a)*2800},winsFight:true}}}catch(e){}};
 if(typeof applySave==='function'){const _ap=applySave;applySave=function(){const r=_ap.apply(this,arguments);fixLoaded();return r}}
 setTimeout(fixLoaded,1500);
})();

/* ═══ v6.0 · Ylem appartiene alla Storia 1 (La Piega di Solaria): è il protagonista di quella storia nel futuro,
   e parla di pieghe, del padre Elia e di riavvolgere il tempo. Nella Storia 2 (La Foresta Nera) quelle frasi non
   hanno senso, quindi lì Ylem non compare più a caso. Resta nella Storia 1 e in modalità libera. ═══ */
(function(){
 if(typeof ylemPresent!=='function')return;
 const _yp=ylemPresent;
 ylemPresent=function(){
  try{if(state&&state.gameMode==='novel'&&state.novel&&state.novel.campaign==='foresta'){
   const st=novelChapters?.[state.novel.ch]?.steps?.[state.novel.step];
   if(!(state.novel.phase==='play'&&st&&st.type==='ylem'))return false}}catch(e){}
  return _yp.apply(this,arguments);
 };
})();
