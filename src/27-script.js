
(function(){
 const RACES=[
  {id:'veliari',name:'Veliari',tone:'benefica',color:'#8fe3c8',aggression:6,trade:60,science:90,text:'Pacifici cultori di spore luminose; condividono la loro scienza.'},
  {id:'aurelith',name:'Aurelith',tone:'benefica',color:'#ffd98a',aggression:10,trade:80,science:70,text:'Esseri di cristallo che cantano; commerciano armonie e gemme.'},
  {id:'korund',name:'Korund',tone:'neutrale',color:'#b0a79a',aggression:35,trade:50,science:55,text:'Costruttori di pietra, lenti e ostinati; lasciano in pace chi li lascia in pace.'},
  {id:'oumi',name:'Oumi',tone:'neutrale',color:'#9ec3ff',aggression:25,trade:75,science:45,text:'Nomadi delle nebbie, vendono passaggi e segreti.'},
  {id:'nyxari',name:'Nyxari',tone:'malefica',color:'#c04bff',aggression:92,trade:15,science:60,text:'Ombre ribelli: odiano ogni impero e attaccano senza avvisare.'},
  {id:'skarn',name:'Skarn',tone:'malefica',color:'#ff6a4a',aggression:97,trade:10,science:35,text:'Sciame famelico che cresce in fretta e divora i vicini.'}
 ];
 const raceById=id=>RACES.find(r=>r.id===id);
 const poiNow=()=>{state.poi=state.poi||{};state.arks=state.arks||[];return state.poi};
 function sites(si,pi){
  const p=systems[si].planets[pi];if(p.solar||p.atmosphereOnly)return [];
  const r=k=>rand(si*7919+pi*104729+k*31+5),out=[];
  const pos=k=>({lat:(r(k+40)*2-1)*.8,lon:r(k+50)*2*Math.PI-Math.PI});
  const empty=p.population<=0&&p.owner<0;
  if(r(1)<.45)out.push({id:'ruins',icon:'🏛️',name:'Rovine degli Antichi',text:'Reperti venduti a collezionisti.',...pos(1)});
  if(r(3)<.32)out.push({id:'beacon',icon:'📡',name:'Faro abbandonato',text:'Riattivato, rivela le stelle vicine.',...pos(3)});
  if(r(4)<.4)out.push({id:'cache',icon:'🧰',name:'Cache di un esploratore perduto',text:'Crediti e merci di un equipaggio scomparso.',...pos(4)});
  if(r(5)<.38)out.push({id:'sanct',icon:'🧬',name:'Santuario di specie endemiche',text:'Fondi di ricerca; se il pianeta è tuo, crescita.',...pos(5)});
  if(r(6)<(empty?.42:.08))out.push({id:'ark',icon:'🛸',name:'Capsula di una civiltà perduta',text:'Un’arca dormiente: portala su un pianeta vuoto e pianta la.',...pos(6)});
  return out;
 }
 const done=(key,id)=>!!(state.poi&&state.poi[key+':'+id]);
 function claim(si,pi,id){
  const p=systems[si].planets[pi],key=si+':'+pi;poiNow();if(done(key,id))return;
  const r=Math.random();let msg='';
  if(id==='ruins'){const c=300+Math.floor(r*900);state.credits+=c;msg='Reperti antichi venduti: +'+c+' cr'}
  else if(id==='beacon'){const s=systems[si],near=systems.filter(x=>!state.discovered.includes(x.id)).sort((a,b)=>dist(a,s)-dist(b,s)).slice(0,3);near.forEach(x=>state.discovered.push(x.id));msg=near.length?'Faro attivo: scoperti '+near.map(x=>x.name).join(', '):'Conosci già la zona'}
  else if(id==='cache'){const g=1+Math.floor(r*(state.cargo.length-1)),free=Math.max(0,state.capacity-cargoTotal()),n=Math.min(free,6+Math.floor(r*8)),c=100+Math.floor(r*300);state.credits+=c;if(n>0)state.cargo[g]+=n;msg='Cache aperta: +'+c+' cr'+(n>0?' e '+n+' '+(goods[g]||'merci'):'')}
  else if(id==='sanct'){const c=250+Math.floor(r*450),mine=state.owned.includes(key);state.credits+=c;if(mine)p.population+=400;msg='Dati sul santuario: +'+c+' cr'+(mine?' · popolazione in crescita':'')}
  else if(id==='ark'){const race=RACES[Math.floor(r*RACES.length)];state.arks.push(race.id);msg='Arca recuperata: contiene una razza dimenticata (ignota finché non la pianti)'}
  if(window.relicLoot&&id!=='ark'&&id!=='beacon')msg+=window.relicLoot('planet',si*100+pi,id);
  state.poi[key+':'+id]=1;save(0,false);updateUI();toast(msg);surfaceMenu();
 }
 function plant(si,pi){
  const p=systems[si].planets[pi];poiNow();
  if(!state.arks.length){toast('Non hai arche a bordo');return}
  if(p.population>0||p.owner>=0||state.owned.includes(si+':'+pi)){toast('Serve un pianeta vuoto');return}
  const race=raceById(state.arks.shift());
  const id=typeof createNation==='function'?createNation(si,pi,-1):-1;if(id<0){state.arks.unshift(race.id);toast('Impossibile piantare qui');return}
  const c=civs[id];(state.relPlanted=state.relPlanted||{})[race.id]={civ:id,last:state.day};Object.assign(c,{name:'Popolo '+race.name,color:race.color,aggression:race.aggression,trade:race.trade,science:race.science,government:race.tone==='malefica'?'Orda ribelle':race.tone==='benefica'?'Concordia':'Clan',culture:race.text,lostRace:race.id,tone:race.tone});
  const rel=race.tone==='malefica'?-70:race.tone==='benefica'?55:5;
  civs.forEach((o,j)=>{if(j!==id){c.relations[j]=rel;o.relations=o.relations||[];o.relations[id]=race.tone==='malefica'?-60:rel}});
  state.rep=state.rep||[];state.rep[id]=rel;
  p.population=300;p.owner=id;
  log('🛸 La razza dimenticata dei '+race.name+' ('+race.tone+') risorge su '+p.name);toast('🛸 '+race.name+' ('+race.tone+') iniziano a crescere su '+p.name);
  save(0,false);updateUI();surfaceMenu();
 }
 window.exploreSites=sites;window.exploreClaim=claim;window.explorePlant=plant;window.lostRaces=RACES;
 // segnali visibili sul globo, in zone remote
 window.__surfaceMarks=function(proj,c,t,F){
  try{if(surfacePlanet===null)return;const si=surfaceSystem,pi=surfacePlanet,key=si+':'+pi;
   for(const s of sites(si,pi)){if(done(key,s.id))continue;const cl=Math.cos(s.lat),q=proj([cl*Math.cos(s.lon),Math.sin(s.lat),cl*Math.sin(s.lon)]);if(q.c<.12)continue;
    const pulse=.5+.5*Math.sin(t*3+s.lon*5),rr=F(6)+pulse*F(4);
    c.save();c.strokeStyle='rgba(255,226,140,'+(.9-pulse*.4).toFixed(2)+')';c.lineWidth=F(1.5);c.beginPath();c.arc(q.x,q.y,rr,0,2*Math.PI);c.stroke();
    c.fillStyle='#0b1622e0';c.beginPath();c.arc(q.x,q.y,F(7),0,2*Math.PI);c.fill();c.font=F(10)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s.icon,q.x,q.y+F(1));c.restore()}
  }catch(e){}
 };
 const baseMenu=surfaceMenu;
 surfaceMenu=function(){
  baseMenu.apply(this,arguments);
  try{
   if(surfacePlanet===null||surfaceBattle)return;
   const si=surfaceSystem,pi=surfacePlanet,key=si+':'+pi,el=$('surfaceInfo'),p=systems[si].planets[pi];if(!el)return;
   poiNow();const list=sites(si,pi),empty=p.population<=0&&p.owner<0&&!state.owned.includes(key);
   if(!list.length&&!(state.arks.length&&empty))return;
   const box=document.createElement('div');box.id='exploreSites';box.style.cssText='margin:8px 0;padding:6px;border:1px solid #3d5a6a;background:#0b1622cc';
   box.innerHTML='<div style="font-size:11px;opacity:.8;margin-bottom:4px">🔎 Segnali in zone remote del pianeta (sul globo)'+(state.arks.length?' · 🛸 Arche a bordo: '+state.arks.length:'')+'</div>'+
    list.map(s=>{const d=done(key,s.id);return '<button type="button" data-poi="'+s.id+'"'+(d?' disabled':'')+' style="display:block;width:100%;text-align:left;margin:3px 0">'+s.icon+' '+s.name+(d?' · esplorato':'')+'<small style="display:block;opacity:.7">'+s.text+'</small></button>'}).join('')+
    (state.arks.length&&empty?'<button type="button" id="plantArk" style="display:block;width:100%;text-align:left;margin:3px 0">🌱 Pianta un’arca su questo pianeta vuoto</button>':'');
   el.appendChild(box);
   box.querySelectorAll('[data-poi]').forEach(b=>b.onclick=()=>claim(si,pi,b.dataset.poi));
   const pb=$('plantArk');if(pb)pb.onclick=()=>plant(si,pi);
  }catch(e){console.warn('explore',e)}
 };
})();
