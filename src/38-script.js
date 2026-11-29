
(function(){
 const seen=i=>{const T=state.tactics=state.tactics||{};if(T[i])return false;T[i]=1;return true};
 window.tacticSeen=i=>!!(state.tactics&&state.tactics[i]);
 // Enciclopedia: nuova voce "Tattica di guerra", visibile solo dopo averla osservata
 const baseEntry=speciesEntry;
 speciesEntry=function(sp){
  const html=baseEntry.apply(this,arguments),i=civs.findIndex(c=>c.speciesId===sp.id);
  if(i<0||!window.civStyle||civs[i].dark&&false)return html;
  const known=window.tacticSeen(i),inf=known?window.civStyleInfo(i):null;
  const line=known?'<small>'+inf[0]+' Tattica di guerra: <b>'+inf[1]+'</b> · '+inf[2]+'</small>':'<small class="muted">⚔️ Tattica di guerra: ▒▒▒▒▒▒ · da osservare sui tuoi pianeti o su quelli altrui</small>';
  return html.replace(/<\/div>\s*$/,line+'</div>');
 };
 // battaglie contro una civiltà: ne osservi lo stile
 const baseDeploy=deployBattle;
 deployBattle=function(spec){const r=baseDeploy.apply(this,arguments);try{if(spec&&Number.isInteger(spec.enemy)&&spec.enemy>=0&&civs[spec.enemy]&&seen(spec.enemy))log('📖 Enciclopedia aggiornata: tattica di guerra di '+civs[spec.enemy].name)}catch(e){}return r};
 // guerre tra altre civiltà che hai modo di osservare (sistemi già scoperti)
 const baseDaily=daily;
 daily=function(){const r=baseDaily.apply(this,arguments);try{
  if(Math.random()>.06)return r;
  const disc=new Set(state.discovered||[]);
  const i=Math.floor(Math.random()*Math.min(civs.length,12)),c=civs[i];if(!c||window.tacticSeen(i))return r;
  const victims=[];systems.forEach(sy=>{if(!disc.has(sy.id))return;sy.planets.forEach(p=>{if(p.owner>=0&&p.owner!==i&&civs[p.owner])victims.push(p.owner)})});
  if(!victims.length)return r;
  const j=victims[Math.floor(Math.random()*victims.length)];
  seen(i);const st=window.civStyle(i);
  log('📖 Osservi '+c.name+' contro '+civs[j].name+': '+(st==='bio'?'epidemie e creature':st==='brute'?'assalti di forza bruta':'attacchi misti')+' · voce aggiornata in Enciclopedia');
 }catch(e){}return r};
})();
