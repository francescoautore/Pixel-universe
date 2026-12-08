(function(){
 const forms={umano:'Umano',androide:'Androide',stellare:'Stellare'};
 const adult=180, esc=escapeBattleText;
 const family=()=>state.family??={house:'Nova',form:'umano',courts:{},children:[],notes:[]};
 const commander=()=>window.__heroTest.hero();
 function note(text){const f=family();f.notes.unshift('G'+state.day+' · '+text);f.notes.length=Math.min(8,f.notes.length)}
 function commit(){save(0,false)}
 window.familyIdentity=function(back=window.familyMenu){
  const f=family(),h=commander();
  let selected=Object.hasOwn(forms,f.form)?f.form:'umano';
  const portraits={
   umano:{...h,species:3,role:'Capitano',seed:hash(SEED+4242),name:'Comandante'},
   androide:{species:99,role:'Capitano',seed:hash(SEED+4243),name:'Androide'},
   stellare:{species:97,role:'Capitano',seed:hash(SEED+4244),name:'Stellare'}
  };
  function paint(){
   const img=$('familyPreview');
   img.src=crewPortrait(portraits[selected]);img.alt='Anteprima avatar '+forms[selected];
  }
  const html='<h2>Avatar e dinastia</h2><img id="familyPreview" width="144" height="144" style="display:block;max-width:100%;height:auto;image-rendering:pixelated;margin:12px auto;border:1px solid #517b94">'+
   '<div class="line"><label>Nome avatar <input id="familyHero" maxlength="24"></label><label>Nome dinastia <input id="familyHouse" maxlength="24"></label></div>'+
   '<label>Forma <select id="familyForm">'+Object.entries(forms).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label>'+
   '<div class="chips">'+btn('Conferma identità',()=>{
    h.name=$('familyHero').value.trim().slice(0,24)||h.name;f.house=$('familyHouse').value.trim().slice(0,24)||f.house;
    f.form=selected;commit();back();
   })+'</div>';
  openMenu('familyIdentity',()=>window.familyIdentity(back),html);
  $('familyHero').value=h.name;$('familyHouse').value=f.house;$('familyForm').value=selected;
  $('familyForm').onchange=e=>{selected=e.target.value;paint()};paint();
 };
 function visit(p){
  const f=family(),r=f.courts[p.id]??={bond:0,day:-1};
  if(f.partner!=null||r.day===state.day)return;
  r.bond=Math.min(100,r.bond+25);r.day=state.day;note('Incontro con '+p.name+' della casa '+p.house);commit();window.familyMenu();
 }
 function marry(p){
  const f=family();
  if(f.partner!=null||f.courts[p.id]?.bond<75)return;
  f.partner=p.id;f.bond=75;f.wed=state.day;note('Unione con '+p.name+' della casa '+p.house);
  improvePlayerStanding(systems[p.home].owner,5);commit();window.familyMenu();
 }
 window.familyCourtButton=p=>state.gameMode==='sandbox'&&p.id<50&&family().partner==null?
  btn('Incontra '+esc(p.name),()=>visit(p)):'';
 function child(f){
  if(f.partner==null||f.pending||f.children.length>=5||f.bond<65)return;
  const name=$('childName').value.trim().slice(0,24)||['Alba','Teo','Mira','Noa','Sol'][f.children.length];
  f.pending={name,due:state.day+12};note('La famiglia si prepara ad accogliere '+name);commit();window.familyMenu();
 }
 function educate(c,naval){
  if(c.lessonDay===state.day||state.day-c.born>=adult)return;
  c.lessonDay=state.day;const k=naval?'naval':'civic';c[k]=Math.min(30,c[k]+5);
  note(c.name+' studia '+(naval?'navigazione':'amministrazione'));commit();window.familyMenu();
 }
 function assign(c){
  if(state.day-c.born<adult)return;
  ensureCrew();initGov();
  const id=800+c.id,staff=state.governance.staff;
  const aboard=state.ships.some(s=>s.crew.members.some(m=>m.familyChild===c.id));
  const cities=state.owned.map(k=>btn('Nomina su '+esc(govPlanetName(k)),()=>{
   if(aboard||!state.owned.includes(k))return;
   if(!staff.some(s=>s.id===id))staff.push({id,name:c.name+' '+family().house,skill:55+c.civic,loyalty:95,honesty:90,ambition:50,wage:3});
   note(c.name+' governa '+govPlanetName(k));governorAssign(k,id);
  })).join('');
  const ships=state.ships.filter(s=>!s.escortLease).map(s=>btn('Arruola su '+esc(s.name),()=>{
   if(!state.ships.includes(s)||aboard||staff.some(o=>o.id===id))return;
   const pilot=s.crew.members[1];
   if(!pilot||pilot.familyChild!=null){toast('Il posto di pilota è già assegnato a un familiare');return}
   if(!confirm('Sostituire il pilota '+pilot.name+' con '+c.name+'?'))return;
   s.crew.members[1]={seed:hash(id*559),role:pilot.role,name:c.name+' '+family().house,species:raceChoice()?.id??3,skill:55+c.naval,xp:0,battles:0,familyChild:c.id};
   note(c.name+' pilota '+s.name);commit();window.familyMenu();
  })).join('');
  openMenu('familyCareer',()=>assign(c),'<h2>'+esc(c.name)+'</h2>'+
   (aboard?'<p>In servizio nell’equipaggio.</p>':cities+(staff.some(s=>s.id===id)?'':ships))+btn('Famiglia',window.familyMenu));
 }
 window.familyMenu=function(){
  if(state.gameMode!=='sandbox'){toast('Le dinastie giocabili sono disponibili in Sandbox');return}
  const f=family(),people=window.dynastyPeople(),p=people[f.partner];
  let html='<h2>Casa '+esc(f.house)+'</h2><p>'+esc(commander().name)+' · '+forms[f.form]+'</p>'+btn('Modifica avatar e dinastia',()=>window.familyIdentity());
  if(!p){
   html+='<h3>Alleanze dinastiche</h3>'+Object.entries(f.courts).map(([id,r])=>{const mate=people[id];return '<div class="line"><span>'+esc(mate.name)+' · Affinità '+r.bond+'%</span>'+
    (r.day!==state.day?btn('Incontra',()=>visit(mate)):'')+(r.bond>=75?btn('Proponi unione',()=>marry(mate)):'')+'</div>'}).join('')+
    btn('Scopri le altre dinastie',()=>window.dynastyMenu());
  }else{
   html+='<h3>Unione con '+esc(p.name)+'</h3><p>Casa alleata '+esc(p.house)+' · Legame '+f.bond+'%</p>'+
    (f.together!==state.day?btn('Trascorrete del tempo insieme',()=>{f.together=state.day;f.bond=Math.min(100,f.bond+12);note('Tempo trascorso insieme');commit();window.familyMenu()}):'')+
    (f.pending?'<p>'+esc(f.pending.name)+' arriverà al giorno '+f.pending.due+'.</p>':f.children.length<5&&f.bond>=65?
     '<label>Nome del figlio <input id="childName" maxlength="24"></label>'+btn('Allarga la famiglia',()=>child(f)):'');
  }
  for(const c of f.children){
   const age=state.day-c.born,years=Math.min(18,Math.floor(age/10));
   html+='<div class="line"><span>'+esc(c.name)+'<small>'+(age>=adult?'Adulto':years+' anni')+' · Navigazione '+c.naval+' · Amministrazione '+c.civic+'</small></span>'+
    (age>=adult?btn('Incarichi',()=>assign(c)):c.lessonDay===state.day?'':btn('Navigazione',()=>educate(c,true))+btn('Amministrazione',()=>educate(c,false)))+'</div>';
  }
  openMenu('family',window.familyMenu,html+f.notes.map(t=>'<p class="muted">'+esc(t)+'</p>').join(''));
 };
 const tickFamily=daily;
 daily=function(){
  const result=tickFamily.apply(this,arguments),f=state.family;
  if(state.gameMode!=='sandbox'||!f||f.partner==null)return result;
  if(f.pending&&state.day>=f.pending.due){const {name,due}=f.pending;f.children.push({id:f.children.length,name,born:due,naval:0,civic:0});f.pending=null;note(name+' è nato nella casa '+f.house);toast(name+' entra nella famiglia');commit()}
  if(state.day%10===0&&state.day-(f.together??f.wed)>=10)f.bond=Math.max(0,f.bond-4);
  for(const c of f.children)if(state.day-c.born===adult){note(c.name+' è adulto e può ricevere un incarico');toast(c.name+' può ricevere un incarico')}
  return result;
 };
})();
