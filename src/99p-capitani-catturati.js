/* Ufficiali catturati, dialoghi nella Fortezza e reclutamento mercantile. */
(function(){
 'use strict';
 const custody=window.__prisonerSystem;
 const residents=()=>custody.held().filter(p=>p.status==='held'&&!p.fortressLeft);
 const merchantSkill=p=>{
  if(!Number.isFinite(p.trade))p.trade=35+hash((p.seed||0)+107)%61;
  return window.captainTradeSkill(p);
 };
 function weakestMerchant(){
  ensureCrew();
  return state.ships.filter((s,i)=>i>0&&s.role==='Commercio'&&!s.escortLease&&s.crew?.members?.[0])
   .sort((a,b)=>window.captainTradeSkill(a.crew.members[0])-window.captainTradeSkill(b.crew.members[0]))[0];
 }
 function eligible(p,ship){
  return ship&&residents().includes(p)&&merchantSkill(p)>=65&&merchantSkill(p)>window.captainTradeSkill(ship.crew.members[0]);
 }
 function hire(p,expected){
  const ship=weakestMerchant();
  if(ship!==expected||!eligible(p,ship)){toast('L’incarico mercantile non è più disponibile');return false}
  const former=ship.crew.members[0].name;
  if(!confirm('Ingaggiare '+p.name+' al comando di '+ship.name+' al posto di '+former+'?'))return false;
  const captain={name:p.name,role:'Capitano',species:p.species,seed:p.seed,skill:p.skill,trade:merchantSkill(p),xp:0,battles:0};
  assignCaptainContract(ship,captain,'fleet:captured:'+p.id,0,0);
  p.status='done';p.fortressLeft=true;
  log('⚓ '+p.name+' prende il comando del mercantile '+ship.name+' al posto di '+former);
  toast('⚓ '+p.name+' ora comanda '+ship.name);
  save(0,false);
  return true;
 }
 function dossier(p){
  if(!residents().includes(p))return null;
  const trade=merchantSkill(p),sp=species[p.species],ship=weakestMerchant(),faction=custody.factionLabel(p);
  const origin=systems[p.system]?.name??'un sistema di frontiera';
  const background=[
   'Ho imparato a negoziare ai moli, contando ogni carico prima che arrivasse il cambio della guardia.',
   'Ho cominciato come navigatore di convogli. Le rotte che nessuno voleva fare mi hanno insegnato a trattare.',
   'Prima di comandare ho lavorato tra i banchi dei mercati orbitali. Mi ricordo ancora il prezzo del primo carico.'
  ][hash(p.seed||0)%3];
  return {name:p.name,trade,
   intro:'Sono '+p.name+', '+p.role.toLowerCase()+' di '+faction+'. Possiamo parlare della mia vita o della mia gente.',
   story:'Prima della cattura facevo parte di '+faction+'. Mi hai trovato nel sistema '+origin+(p.ship?', dopo lo scontro «'+p.ship+'».':'.')+' '+background,
   lore:sp?'La mia razza è '+sp.name+'. '+speciesLore(sp)+' Il nostro ambiente tipico è '+sp.habitat.toLowerCase()+' e la nostra cultura è '+sp.culture.toLowerCase()+'.':'Non ho ancora una scheda di specie negli archivi della tua flotta.',
   release:()=>custody.release(p),ransom:()=>custody.requestRansom(p),
   hire:eligible(p,ship)?{label:'Assumi su '+ship.name,run:()=>hire(p,ship)}:null};
 }
 window.__hostageCaptains={residents,dossier};
})();
