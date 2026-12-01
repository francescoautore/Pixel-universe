/* ═══ v5.9 · Stazioni orbitali dei pianeti posseduti ═══
   Ogni pianeta del giocatore ha una stazione che gli orbita intorno (si costruisce da sola alla presa del pianeta).
   Toccandola si apre la stazione:
   - Consiglio di governo: le persone che governano il pianeta (governatore, ministro del commercio, comandante della guarnigione).
   - Arruolamento: tesoriere (mercanteggio di tutta la flotta), mercante di rotta (guadagni delle rotte commerciali nella galassia),
     capo della sicurezza (difese della stazione), comandante di pattuglia (forza delle pattuglie).
   - Difese (torrette laser, batterie missilistiche, generatore di scudi) e corvette di pattuglia che le girano intorno.
   - Capitani della flotta: livello di combattimento e capacità di mercanteggiare di ciascun capitano.
   Nelle guerre la stazione può essere assalita: se le difese non bastano perde integrità e alla fine viene distrutta
   (resta il relitto, si può ricostruire). Se sei nel sistema durante l'assedio puoi intervenire con la flotta. */
(function(){
 const TAU=Math.PI*2,esc=s=>String(s??'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
 const DEF={laser:{name:'Torrette laser',icon:'🔫',cost:6000,pow:8,max:5},missili:{name:'Batterie missilistiche',icon:'🚀',cost:9000,pow:12,max:5},scudo:{name:'Generatore di scudi',icon:'🛡️',cost:11000,pow:10,max:5}};
 const PATROL_COST=7000,PATROL_MAX=6,PATROL_UPKEEP=12,REBUILD=25000,BASE_HP=120;
 const ROLES={
  tesoriere:{name:'Responsabile tesoriere',icon:'💰',fee:8000,wage:25,desc:'Mercanteggia per tutta la flotta: prezzi migliori in acquisto e vendita, in ogni sistema.'},
  mercante:{name:'Mercante di rotta',icon:'🧭',fee:7000,wage:20,desc:'Tratta i contratti delle tue navi commerciali nella galassia: più guadagni dalle rotte.'},
  sicurezza:{name:'Capo della sicurezza',icon:'🛡️',fee:6000,wage:18,desc:'Organizza le difese: la stazione resiste meglio agli assalti.'},
  pattuglia:{name:'Comandante di pattuglia',icon:'🛰️',fee:6500,wage:18,desc:'Addestra le corvette: pattuglie più efficaci contro gli assalitori.'}
 };
 const given=()=>typeof crewGiven!=='undefined'?crewGiven:['Ari','Sena','Ivo','Lira','Mara','Orin'];
 const family=()=>typeof crewFamily!=='undefined'?crewFamily:['Solis','Venn','Neri','Marek'];
 const H=n=>typeof hash==='function'?hash(n):(Math.imul(n|0,2654435761)>>>0);
 const myRace=()=>{try{return raceChoice()?.id??3}catch(e){return 3}};
 const person=(seed,role)=>({seed,role,name:given()[H(seed)%given().length]+' '+family()[H(seed+39)%family().length],species:H(seed+7)%5===0?H(seed+11)%Math.max(1,(typeof species!=='undefined'?Math.min(8,species.length):1)):myRace(),skill:45+H(seed+23)%50,xp:0,battles:0});
 function store(){return state.orbStations??={}}
 function keyOf(si,p){return si+':'+p.id}
 function planetOf(key){const [si,pi]=key.split(':').map(Number);return {si,p:systems[si]?.planets?.[pi]}}
 function station(key,create=true){
  const all=store();let st=all[key];
  if(!st&&create&&state.owned.includes(key)){
   const seed=H(key.split(':').reduce((a,b)=>a*131+Number(b),7)+(state.day||0));
   st=all[key]={seed,hp:BASE_HP,def:{laser:1,missili:0,scudo:0},patrols:1,staff:{},council:[person(seed+1,'Governatore'),person(seed+2,'Ministro del commercio'),person(seed+3,'Comandante della guarnigione')],destroyed:false,siege:null,born:state.day};
   const {p}=planetOf(key);if(p){try{log('🛰️ Stazione orbitale attiva intorno a '+p.name)}catch(e){}try{toast('🛰️ Una stazione orbitale ora orbita intorno a '+p.name)}catch(e){}}
  }
  return st||null;
 }
 const maxHp=st=>BASE_HP+st.def.scudo*30+(st.staff.sicurezza?20:0);
 function defensePower(st,key){
  let d=10;for(const k in DEF)d+=(st.def[k]||0)*DEF[k].pow;
  d+=st.patrols*9*(st.staff.pattuglia?1+st.staff.pattuglia.skill/200:1);
  if(st.staff.sicurezza)d*=1+st.staff.sicurezza.skill/250;
  try{const n=defenseNeed(key);if(n)d+=n.existing*.5}catch(e){}
  return Math.round(d);
 }
 window.stationDefensePower=k=>{const st=station(k,false);return st?defensePower(st,k):0};
 /* ── capitani: livello di combattimento e mercanteggio ── */
 function captainOf(ship){try{ensureCrew()}catch(e){}return ship?.crew?.members?.[0]||null}
 function tradeSkill(m){if(!m)return 0;if(!Number.isFinite(m.trade))m.trade=25+H((m.seed|0)+5)%50;return Math.min(100,Math.round(m.trade))}
 function combatLevel(m){if(!m)return 1;const sk=typeof crewSkill==='function'?crewSkill(m):m.skill;return Math.max(1,Math.min(10,1+Math.floor((sk-40)/6)+Math.floor((m.battles||0)/8)))}
 window.captainCombatLevel=combatLevel;window.captainTradeSkill=tradeSkill;
 function staffAll(role){const out=[];for(const k in store()){const st=store()[k];if(!st.destroyed&&st.staff[role])out.push(st.staff[role])}return out}
 // bonus di mercanteggio della flotta (frazione): capitano dell'ammiraglia + tesorieri (max +15%)
 function fleetTradeBonus(){
  let b=0;const cap=captainOf(state.ships[0]);if(cap)b+=(tradeSkill(cap)-50)/1000;  // ±5%
  b+=Math.min(.1,staffAll('tesoriere').reduce((a,s)=>a+.02+s.skill/2500,0));        // fino a +10%
  return Math.max(-.05,Math.min(.15,b));
 }
 function galaxyTradeBonus(){return Math.min(.25,staffAll('mercante').reduce((a,s)=>a+.05+s.skill/1000,0))}
 window.fleetTradeBonus=fleetTradeBonus;
 const _ptq=playerTradeQuote;
 playerTradeQuote=function(system,stock,good,base){
  const q=_ptq.apply(this,arguments),k=fleetTradeBonus();
  return {buy:Math.max(1,Math.floor(q.buy*(1-k))),sell:Math.max(1,Math.floor(q.sell*(1+k)))};
 };
 if(typeof advanceShipMissions==='function'){const _asm=advanceShipMissions;advanceShipMissions=function(){
  const before=state.credits,r=_asm.apply(this,arguments);
  try{const gain=state.credits-before,k=galaxyTradeBonus();if(gain>0&&k>0){const extra=Math.round(gain*k);state.credits+=extra;state.galaxyTradeExtra=(state.galaxyTradeExtra||0)+extra}}catch(e){}
  return r}}
 /* ── giornata: stipendi, crescita dei capitani, riparazioni, assalti in guerra ── */
 const _daily=daily;
 daily=function(){
  const r=_daily.apply(this,arguments);
  try{dailyStations()}catch(e){console.error(e)}
  return r;
 };
 function dailyStations(){
  for(const key of state.owned)station(key);           // ogni pianeta posseduto ha la sua stazione
  let wages=0;
  for(const key of Object.keys(store())){
   const st=store()[key];
   if(!state.owned.includes(key)){delete store()[key];continue}
   if(st.destroyed)continue;
   for(const r in st.staff)wages+=ROLES[r]?.wage||0;
   wages+=st.patrols*PATROL_UPKEEP;
   if(!st.siege&&st.hp<maxHp(st))st.hp=Math.min(maxHp(st),st.hp+Math.ceil(maxHp(st)*.04));
   warDay(key,st);
  }
  if(wages){state.credits=Math.max(0,state.credits-wages)}
  // i capitani imparano a mercanteggiare commerciando; i tesorieri li formano
  const teach=staffAll('tesoriere').length?.12:.05;
  for(const sh of state.ships){const c=captainOf(sh);if(c)c.trade=Math.min(100,tradeSkill(c)+teach+(sh.role==='Commercio'?.08:0))}
 }
 function warDay(key,st){
  let n=null;try{n=defenseNeed(key)}catch(e){}
  const {p,si}=planetOf(key);if(!p)return;
  if(st.siege){
   // assedio in corso: ogni giorno l'assalitore colpisce finché non viene respinto
   const atk=st.siege.power*(.75+((H(state.day*31+st.seed)%50)/100)),def=defensePower(st,key);
   if(def>=atk){log('🛰️ La stazione di '+p.name+' respinge l’assalto di '+st.siege.name);toast('🛰️ '+p.name+': assalto respinto');st.siege=null;return}
   const dmg=Math.max(4,Math.round((atk-def)*.9));st.hp-=dmg;
   if(st.patrols>0&&H(state.day+st.seed)%3===0){st.patrols--;log('🛰️ Una corvetta di pattuglia di '+p.name+' è stata abbattuta')}
   if(st.hp<=0)destroy(key,st,st.siege.name);
   else{log('🛰️ Stazione di '+p.name+' sotto assedio ('+st.siege.name+') · integrità '+Math.max(0,st.hp)+'/'+maxHp(st));toast('⚠️ Stazione di '+p.name+' sotto assedio · integrità '+Math.max(0,st.hp))}
   if(st.siege&&--st.siege.days<=0){log('🛰️ '+st.siege.name+' si ritira da '+p.name);st.siege=null}
   return;
  }
  if(!n||n.threat<18)return;
  const roll=H(state.day*733+si*97+p.id*13+st.seed)%100;
  if(roll>=Math.min(22,Math.round(n.threat/4)))return;   // le guerre portano assalti, non tutti i giorni
  const [name]=n.reports.slice().sort((a,b)=>b[1]-a[1])[0]||['Assalitori'];
  let faction=-1;try{const own=systems[si].owner;if(name.includes(civs[own]?.name))faction=own}catch(e){}
  st.siege={name,power:Math.round(n.threat*.9),days:3+H(state.day+si)%3,faction,since:state.day};
  log('⚔️ '+name+' assalta la stazione orbitale di '+p.name+'!');toast('⚔️ '+name+' assalta la stazione di '+p.name);
  try{if(typeof playSfx==='function')playSfx('alarm')}catch(e){}
 }
 function destroy(key,st,by){
  const {p}=planetOf(key);st.destroyed=true;st.hp=0;st.siege=null;st.patrols=0;st.staff={};st.def={laser:0,missili:0,scudo:0};st.wreckDay=state.day;
  log('💥 La stazione orbitale di '+(p?.name||key)+' è stata distrutta'+(by?' da '+by:''));toast('💥 Stazione di '+(p?.name||key)+' distrutta');
  try{if(typeof playSfx==='function')playSfx('defeat')}catch(e){}
  if(p&&planetOf(key).si===state.system)boomAt.push({key,t0:performance.now()});
 }
 window.destroyOrbitalStation=(key,by)=>{const st=station(key,false);if(st&&!st.destroyed)destroy(key,st,by)};
 window.siegeOrbitalStation=(key,power=60,name='Flotta nemica')=>{const st=station(key);if(st&&!st.destroyed)st.siege={name,power,days:4,faction:-1,since:state.day}};
 /* ── posizione e disegno sulla mappa ── */
 function geom(p,x,y,r){
  const k=keyOf(state.system,p),st=store()[k],t=state.playtime/1000,ph=((st?.seed||p.id*77)%628)/100;
  const a=ph+t*.05,R=r*1.55+30,S=Math.max(48,r*.55);
  return {x:x+Math.cos(a)*R,y:y+Math.sin(a)*R*.92,S,a};
 }
 const geoCache=new Map();window.__stationGeo=geoCache;
 const sprites={};
 function hubSprite(){
  if(sprites.hub)return sprites.hub;
  const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');
  const R=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
  // pannelli solari
  for(const sd of [-1,1]){const x0=sd<0?4:66;R(x0,44,26,8,'#25324a');for(let i=0;i<6;i++)R(x0+1+i*4,45,3,6,i%2?'#3f6fb0':'#5a8fd6');R(sd<0?30:62,46,4,4,'#8a93a3')}
  // raggi
  R(46,14,4,68,'#7d8794');R(14,46,68,4,'#7d8794');
  // mozzo
  c.fillStyle='#b8c0cc';c.beginPath();c.arc(48,48,13,0,TAU);c.fill();c.fillStyle='#8e98a8';c.beginPath();c.arc(48,48,9,0,TAU);c.fill();
  R(44,36,8,3,'#dfe6ef');R(46,44,4,8,'#2b3646');R(47,45,2,2,'#9fe7ff');
  // antenna
  R(47,2,2,12,'#c8ced8');R(45,2,6,2,'#e9eef5');
  cv.lights=[[48,3],[5,48],[91,48]];return sprites.hub=cv;
 }
 function ringSprite(broken){
  const id=broken?'ringB':'ring';if(sprites[id])return sprites[id];
  const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');
  for(let i=0;i<120;i++){const a=i/120*TAU;
   if(broken&&(Math.sin(a*3+1)>.55||Math.sin(a*7)>.8))continue;
   const x=48+Math.cos(a)*38,y=48+Math.sin(a)*38;
   c.fillStyle=broken?'#3b3f47':(i%10===0?'#e6edf6':i%2?'#99a3b2':'#aeb7c4');c.fillRect(Math.round(x-2.5),Math.round(y-2.5),5,5);
   if(!broken&&i%15===0){c.fillStyle='#ffd27a';c.fillRect(Math.round(x-1),Math.round(y-1),2,2)}
  }
  if(!broken)for(let i=0;i<6;i++){const a=i/6*TAU+.26;c.fillStyle='#6b7482';c.fillRect(Math.round(48+Math.cos(a)*38-4),Math.round(48+Math.sin(a)*38-4),8,8);c.fillStyle='#9fe7ff';c.fillRect(Math.round(48+Math.cos(a)*38-1),Math.round(48+Math.sin(a)*38-1),2,2)}
  return sprites[id]=cv;
 }
 const boomAt=[];window.__boomAt=boomAt;
 function paintStation(c,p,x,y,r){
  const key=keyOf(state.system,p),st=station(key);if(!st)return;
  const g=geom(p,x,y,r),t=state.playtime/1000,z=state.zoom,S=g.S;
  geoCache.set(key,{x:g.x,y:g.y,S,t:performance.now()});
  c.save();c.imageSmoothingEnabled=false;
  // tratteggio dell'orbita della stazione
  c.strokeStyle='rgba(150,200,255,.12)';c.lineWidth=1/z;c.setLineDash([4/z,6/z]);c.beginPath();c.ellipse(x,y,r*1.55+30,(r*1.55+30)*.92,0,0,TAU);c.stroke();c.setLineDash([]);
  if(st.destroyed){
   // relitto: anello spezzato e rottami alla deriva
   c.save();c.translate(g.x,g.y);c.rotate(t*.02);c.globalAlpha=.85;c.drawImage(ringSprite(true),-S/2,-S/2,S,S);c.restore();
   for(let i=0;i<9;i++){const a=i*.7+t*.03*(i%2?1:-1),d=S*(.15+.08*i);c.fillStyle=i%3?'#4a4f58':'#6b5a48';c.fillRect(g.x+Math.cos(a)*d-S*.03,g.y+Math.sin(a)*d-S*.02,S*.06,S*.04)}
  }else{
   c.save();c.translate(g.x,g.y);c.rotate(t*.25);c.drawImage(ringSprite(false),-S/2,-S/2,S,S);c.restore();
   c.save();c.translate(g.x,g.y);c.rotate(g.a+Math.PI/2);c.drawImage(hubSprite(),-S/2,-S/2,S,S);
   // luci di posizione lampeggianti
   if(Math.sin(t*3)>.2){c.fillStyle='rgba(255,90,90,.95)';for(const [lx,ly] of hubSprite().lights)c.fillRect((lx-48)/96*S-1.5/z,(ly-48)/96*S-1.5/z,3/z,3/z)}
   c.restore();
   // torrette: punti sull'anello, sparano durante l'assedio
   const tur=st.def.laser+st.def.missili;for(let i=0;i<tur;i++){const a=i/Math.max(1,tur)*TAU+t*.25,tx=g.x+Math.cos(a)*S*.4,ty=g.y+Math.sin(a)*S*.4;c.fillStyle=i<st.def.laser?'#ff8a8a':'#ffd27a';c.fillRect(tx-1.6/z,ty-1.6/z,3.2/z,3.2/z)}
   if(st.def.scudo>0){c.strokeStyle='rgba(130,210,255,'+(.12+.05*st.def.scudo+(st.siege?.15*Math.abs(Math.sin(t*6)):0)).toFixed(2)+')';c.lineWidth=(1+st.def.scudo*.4)/z;c.beginPath();c.arc(g.x,g.y,S*.62,0,TAU);c.stroke()}
   // corvette di pattuglia in orbita intorno alla stazione
   for(let i=0;i<st.patrols;i++){const a=t*.5+i/st.patrols*TAU,R=S*.95+(i%2)*S*.12,px=g.x+Math.cos(a)*R,py=g.y+Math.sin(a)*R*.8,ang=a+Math.PI;
    try{const spr=npcSprite(3,'#7fd6ff','Pattuglia',i+(st.seed%7));const w=Math.max(10,S*.22);c.save();c.translate(px,py);c.rotate(ang);c.drawImage(spr,-w/2,-w*.55,w,w*1.1);c.restore()}catch(e){c.fillStyle='#9fe7ff';c.fillRect(px-2,py-2,4,4)}}
   if(st.siege)paintSiege(c,st,g,t,z);
   // barra di integrità
   const hp=Math.max(0,st.hp)/maxHp(st);if(hp<1||st.siege){const w=S*.8;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(g.x-w/2,g.y+S*.62,w,4/z);c.fillStyle=hp>.5?'#7fe39a':hp>.25?'#ffd27a':'#ff7a6a';c.fillRect(g.x-w/2,g.y+S*.62,w*hp,4/z)}
  }
  // nome
  if(z>.18){c.font=Math.round(10/z)+'px monospace';c.textAlign='center';c.fillStyle=st.destroyed?'#c98a7a':st.siege?'#ffb48a':'#bfe8ff';c.fillText(st.destroyed?'Relitto stazione':st.siege?'⚠ Stazione sotto assedio':'🛰 Stazione',g.x,g.y-S*.62)}
  // esplosione della distruzione
  for(let i=boomAt.length-1;i>=0;i--){const b=boomAt[i];if(b.key!==key)continue;const k=(performance.now()-b.t0)/3000;if(k>1){boomAt.splice(i,1);continue}
   c.save();c.globalCompositeOperation='lighter';const gr=c.createRadialGradient(g.x,g.y,0,g.x,g.y,S*(.5+k*2));gr.addColorStop(0,'rgba(255,240,200,'+(1-k).toFixed(2)+')');gr.addColorStop(.4,'rgba(255,140,60,'+(.7*(1-k)).toFixed(2)+')');gr.addColorStop(1,'rgba(255,80,30,0)');c.fillStyle=gr;c.beginPath();c.arc(g.x,g.y,S*(.5+k*2),0,TAU);c.fill();c.restore()}
  c.restore();
 }
 function paintSiege(c,st,g,t,z){
  const n=Math.min(5,2+Math.floor(st.siege.power/40)),S=g.S;
  for(let i=0;i<n;i++){
   const a=-t*.18+i/n*TAU,R=S*1.7+(i%2)*S*.3,ex=g.x+Math.cos(a)*R,ey=g.y+Math.sin(a)*R,ang=Math.atan2(g.y-ey,g.x-ex)+Math.PI/2;
   try{const spr=npcSprite(st.siege.faction??-1,'#f4927b','Militare',i);const w=Math.max(12,S*.3);c.save();c.translate(ex,ey);c.rotate(ang);c.drawImage(spr,-w/2,-w*.55,w,w*1.1);c.restore()}catch(e){}
   // colpi verso la stazione e risposta delle torrette
   const ph=(t*1.3+i*.37)%1;
   if(ph<.18){c.strokeStyle='rgba(255,120,90,'+(1-ph/.18).toFixed(2)+')';c.lineWidth=1.4/z;c.beginPath();c.moveTo(ex,ey);c.lineTo(g.x+Math.cos(a)*S*.35,g.y+Math.sin(a)*S*.35);c.stroke()}
   const ph2=(t*1.7+i*.53)%1;
   if(ph2<.12&&st.def.laser>0){c.strokeStyle='rgba(140,240,255,'+(1-ph2/.12).toFixed(2)+')';c.lineWidth=1.2/z;c.beginPath();c.moveTo(g.x+Math.cos(a)*S*.4,g.y+Math.sin(a)*S*.4);c.lineTo(ex,ey);c.stroke()}
   if(ph<.06){c.fillStyle='rgba(255,220,160,.9)';c.beginPath();c.arc(g.x+Math.cos(a)*S*.35,g.y+Math.sin(a)*S*.35,S*.06,0,TAU);c.fill()}
  }
 }
 const _flag=paintMapPlanetFlag;
 paintMapPlanetFlag=function(c,p,x,y,r){
  const res=_flag.apply(this,arguments);
  try{if(state.mode==='system'&&ownedPlanet(state.system,p))paintStation(c,p,x,y,r)}catch(e){console.error(e)}
  return res;
 };
 // ombra della stazione (direzione opposta alla stella), come pianeti e navi
 const _extra=window.drawExtraSystemShadows;
 window.drawExtraSystemShadows=function(view){
  try{if(_extra)_extra(view)}catch(e){}
  for(const p of activePlanets(current())){if(!ownedPlanet(state.system,p))continue;const st=store()[keyOf(state.system,p)];if(!st)continue;
   const q=planetPos(p),r=p.size*systemPlanetScale,g=geom(p,q.x,q.y,r);drawSystemShadow(g.x,g.y,g.S*(st.destroyed?.25:.42),false,view)}
 };
 /* ── tocco sulla stazione ── */
 const _sel=selectSystemContact;
 selectSystemContact=function(point){
  try{for(const [key,g] of geoCache){if(performance.now()-g.t>1500)continue;const [si]=key.split(':').map(Number);if(si!==state.system)continue;
   if(Math.hypot(point.x-g.x,point.y-g.y)<g.S*.6+14/state.zoom){stationMenu(key);return true}}}catch(e){}
  return _sel.apply(this,arguments);
 };
 /* ── menu della stazione ── */
 function portrait(m){try{return crewPortraitImage(m)}catch(e){return ''}}
 function candidates(st,role){
  st.cand??={};const c=st.cand[role];if(c&&c.day>state.day-20)return c.list;
  const list=[0,1,2].map(i=>{const m=person(st.seed+role.length*977+i*31+(state.day/20|0)*7,ROLES[role].name);m.skill=40+H(st.seed+i*13+role.length+(state.day/20|0))%58;return m});
  st.cand[role]={day:state.day,list};return list;
 }
 function stationMenu(key){
  const {p,si}=planetOf(key);const st=station(key);if(!st||!p){toast('Nessuna stazione');return}
  const here=si===state.system,cr=v=>fleetCredits(v);
  let h='<h2>🛰️ Stazione orbitale di '+esc(p.name)+'</h2>';
  if(st.destroyed){
   h+='<p>💥 La stazione è stata distrutta'+(st.wreckDay!=null?' il giorno '+st.wreckDay:'')+'. Restano il relitto e i rottami in orbita.</p>'+
    '<div class="chips">'+btn('🔧 Ricostruisci · '+cr(REBUILD),()=>{if(state.credits<REBUILD){toast('Servono '+cr(REBUILD));return}state.credits-=REBUILD;Object.assign(st,{destroyed:false,hp:BASE_HP,def:{laser:1,missili:0,scudo:0},patrols:1,staff:{},siege:null});log('🛰️ Stazione di '+p.name+' ricostruita');save(0,false);updateUI();stationMenu(key)})+'</div>';
   openMenu('orbStation:'+key,()=>stationMenu(key),h);return;
  }
  const dp=defensePower(st,key);let threat=0;try{threat=defenseNeed(key)?.threat||0}catch(e){}
  h+='<p>Integrità <b>'+Math.max(0,st.hp)+'/'+maxHp(st)+'</b> · Potenza difensiva <b>'+dp+'</b> · Minaccia nella zona <b>'+threat+'</b></p>';
  if(st.siege){h+='<p style="color:#ffb48a">⚔️ Sotto assedio: <b>'+esc(st.siege.name)+'</b> (forza '+st.siege.power+'). '+(here?'La tua flotta è nel sistema: puoi intervenire.':'Raggiungi il sistema per intervenire con la flotta.')+'</p>';
   if(here)h+='<div class="chips">'+btn('⚔️ Difendi la stazione',()=>defend(key))+'</div>'}
  // consiglio
  h+='<h3>🏛️ Consiglio di governo</h3>';
  let gov=null;try{initGov();const id=state.governance.assignments[key];gov=state.governance.staff.find(s=>s.id===id)}catch(e){}
  h+=st.council.map((m,i)=>'<div class="line personnel-card">'+portrait(m)+'<span><b>'+esc(i===0&&gov?gov.name:m.name)+'</b><small>'+esc(m.role)+(i===0&&gov?' · nominato dal Consiglio imperiale':'')+' · competenza '+(i===0&&gov?gov.skill:m.skill)+'</small></span></div>').join('');
  if(typeof governorPlanetMenu==='function')h+='<div class="chips">'+btn('Nomina il governatore',()=>governorPlanetMenu(key))+'</div>';
  // personale arruolabile
  h+='<h3>🧑‍✈️ Personale della stazione</h3><p class="muted">Il personale lavora per tutta la flotta. Stipendio giornaliero automatico.</p>';
  for(const [role,R] of Object.entries(ROLES)){
   const cur=st.staff[role];
   if(cur){h+='<div class="line personnel-card">'+portrait(cur)+'<span><b>'+R.icon+' '+esc(cur.name)+'</b><small>'+R.name+' · competenza '+cur.skill+' · '+R.wage+' cr/giorno<br>'+R.desc+'</small></span>'+btn('Congeda',()=>{delete st.staff[role];save(0,false);stationMenu(key)})+'</div>';continue}
   h+='<p><b>'+R.icon+' '+R.name+'</b> <small class="muted">· '+R.desc+'</small></p>';
   h+=candidates(st,role).map((m,i)=>{const fee=Math.round(R.fee*(.6+m.skill/100));return '<div class="line personnel-card">'+portrait(m)+'<span><b>'+esc(m.name)+'</b><small>Competenza '+m.skill+' · ingaggio '+cr(fee)+' · '+R.wage+' cr/giorno</small></span>'+btn('Arruola',()=>{if(state.credits<fee){toast('Servono '+cr(fee));return}state.credits-=fee;st.staff[role]={...m,role:R.name};st.cand[role].list.splice(i,1);log('🛰️ '+m.name+' arruolato come '+R.name+' su '+p.name);save(0,false);updateUI();stationMenu(key)})+'</div>'}).join('');
  }
  // difese
  h+='<h3>🛡️ Difese</h3>';
  for(const [k,d] of Object.entries(DEF)){const lv=st.def[k]||0,cost=Math.round(d.cost*(1+lv*.5));
   h+='<div class="line"><span><b>'+d.icon+' '+d.name+' · '+lv+'/'+d.max+'</b><small>+'+d.pow+' potenza difensiva per livello'+(k==='scudo'?' · +30 integrità':'')+'</small></span>'+(lv<d.max?btn('Potenzia · '+cr(cost),()=>{if(state.credits<cost){toast('Servono '+cr(cost));return}state.credits-=cost;st.def[k]=lv+1;if(k==='scudo')st.hp+=30;save(0,false);updateUI();stationMenu(key)}):'<b>Max</b>')+'</div>'}
  // pattuglie
  h+='<h3>🛰️ Pattuglie · '+st.patrols+'/'+PATROL_MAX+' corvette</h3><p class="muted">Le corvette girano intorno alla stazione e intercettano gli assalitori. Mantenimento '+PATROL_UPKEEP+' cr/giorno ciascuna.</p><div class="chips">'+
   (st.patrols<PATROL_MAX?btn('+ Corvetta · '+cr(PATROL_COST),()=>{if(state.credits<PATROL_COST){toast('Servono '+cr(PATROL_COST));return}state.credits-=PATROL_COST;st.patrols++;save(0,false);updateUI();stationMenu(key)}):'')+
   (st.patrols>0?btn('− Congeda una corvetta',()=>{st.patrols--;save(0,false);stationMenu(key)}):'')+
   (st.hp<maxHp(st)?btn('🔧 Ripara · '+cr((maxHp(st)-st.hp)*40),()=>{const c=(maxHp(st)-st.hp)*40;if(state.credits<c){toast('Servono '+cr(c));return}state.credits-=c;st.hp=maxHp(st);save(0,false);updateUI();stationMenu(key)}):'')+'</div>';
  // capitani
  h+=captainsHtml();
  openMenu('orbStation:'+key,()=>stationMenu(key),h);
 }
 window.orbitalStationMenu=stationMenu;
 function captainsHtml(){
  const fb=fleetTradeBonus(),gb=galaxyTradeBonus();
  let h='<h3>⚓ Capitani della flotta</h3><p class="muted">Mercanteggio della flotta: <b>'+(fb>=0?'+':'')+(fb*100).toFixed(1)+'%</b> sui prezzi (capitano dell’ammiraglia + tesorieri) · Rotte galattiche: <b>+'+(gb*100).toFixed(0)+'%</b> (mercanti di rotta)</p>';
  h+='<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:11px"><tr style="color:#ffe7a8"><th style="text-align:left">Nave</th><th style="text-align:left">Capitano</th><th>Combattimento</th><th>Mercanteggio</th></tr>';
  for(const sh of state.ships){const c=captainOf(sh);if(!c)continue;let rk='';try{rk=serviceRank(c)}catch(e){}
   h+='<tr><td>'+esc(sh.name)+'</td><td>'+esc(c.name)+'<br><small style="opacity:.7">'+esc(rk)+'</small></td><td style="text-align:center">⚔️ Lv '+combatLevel(c)+'</td><td style="text-align:center">💰 '+tradeSkill(c)+'</td></tr>'}
  return h+'</table></div>';
 }
 window.fleetCaptainsHtml=captainsHtml;
 function defend(key){
  const st=station(key,false),{p}=planetOf(key);if(!st?.siege||!p)return;
  if(typeof battle!=='undefined'&&battle&&!battle.result){toast('Sei già in battaglia');return}
  const pw=st.siege.power,f=st.siege.faction,color=f>=0&&civs[f]?civs[f].color:'#f4927b';
  try{close()}catch(e){}
  deployBattle({kind:'stationDefense',stationKey:key,enemy:f,name:st.siege.name+' · assedio di '+p.name,color,count:Math.min(5,2+Math.floor(pw/40)),
   hull:40+Math.round(pw*.6),shield:12+Math.round(pw*.18),power:8+Math.round(pw*.16),reward:Math.round(400+pw*12),shipRole:'Militare',npcSeed:7});
 }
 // esito della difesa: vittoria = assedio rotto, sconfitta = la stazione subisce un colpo pesante
 const _fin=finishBattle;
 finishBattle=function(outcome){
  const b=typeof battle!=='undefined'?battle:null,r=_fin.apply(this,arguments);
  try{if(b&&b.kind==='stationDefense'&&b.stationKey){const st=station(b.stationKey,false),{p}=planetOf(b.stationKey);if(st&&!st.destroyed){
   if(outcome==='victory'){st.siege=null;st.hp=Math.min(maxHp(st),st.hp+20);log('🛰️ Assedio di '+p.name+' spezzato dalla tua flotta');toast('🛰️ Stazione di '+p.name+' salva!')}
   else if(outcome==='defeat'){st.hp-=40;if(st.hp<=0)destroy(b.stationKey,st,st.siege?.name)}
   save(0,false)}}}catch(e){console.error(e)}
  return r;
 };
 // pulsante nella scheda del pianeta posseduto
 const _loc=showLocation;
 showLocation=function(a){
  const r=_loc.apply(this,arguments);
  try{const p=a?.p;if(p&&ownedPlanet(state.system,p)){const key=keyOf(state.system,p),st=station(key);const box=document.createElement('div');
   box.innerHTML='<div class="chips">'+btn(st?.destroyed?'🛰️ Relitto della stazione':st?.siege?'⚠️ Stazione sotto assedio':'🛰️ Stazione orbitale',()=>stationMenu(key))+'</div>';
   panel.querySelector('.chips')?.after(...box.childNodes)}}catch(e){}
  return r;
 };
 // capitano: livello di combattimento e mercanteggio anche negli ordini della nave
 if(typeof shipOrders==='function'){const _so=shipOrders;shipOrders=function(i){const r=_so.apply(this,arguments);
  try{const c=captainOf(state.ships[i]);if(c){const box=document.createElement('p');box.className='muted';box.innerHTML='⚓ Capitano '+esc(c.name)+' · ⚔️ combattimento Lv '+combatLevel(c)+' · 💰 mercanteggio '+tradeSkill(c)+'/100';panel.querySelector('h2')?.after(box)}}catch(e){}
  return r}}
 // le stazioni compaiono subito anche nelle partite già avviate
 setTimeout(()=>{try{if(state?.owned)for(const k of state.owned)station(k)}catch(e){}},1500);
})();
