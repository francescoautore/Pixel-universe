/* v6.57 · Crisi galattiche di fine partita.
   Con almeno 20 pianeti, 40 navi da guerra oppure 800.000 crediti, la prima crisi può iniziare dopo tre ore di gioco.
   Dopo la conclusione si attendono altre tre ore. Le crisi sono singole e non si ripetono consecutivamente.
   · 🛸 La Marea Grigia (invasione): una Nave-madre arriva dal bordo della galassia e ogni 2 giorni occupa un sistema
     più vicino ai tuoi. Nei sistemi occupati la popolazione cala e le tue colonie non rendono. Battaglie per liberarli
     (kind 'crisisInv'); distrutta la Nave-madre (kind 'crisisCore') la flotta si ritira. Anche le fazioni liberano sistemi.
   · ☣️ La Febbre Cinerea (epidemia): si diffonde tra sistemi vicini, la popolazione cala del 2% al giorno.
     Raccogli campioni in 3 sistemi infetti → sintetizza la cura (15.000 cr) → distribuiscila sistema per sistema.
   · ⚔️ La Guerra dei Due Soli: le due fazioni più forti e più ostili si fanno guerra, i pianeti di confine cambiano padrone.
     Puoi schierarti (battaglie 'crisisWar' contro la flotta nemica), mediare (20.000 cr e visita alle due capitali),
     o vendere armi a entrambi. Chi vince prende pianeti; se hai vinto con lui ti regala un pianeta.
   Stato in state.crisis, state.crisisNextPlaytime e state.crisisHist. Si spegne in Opzioni (__opt('crises')).
   API window.__crisis: start(k), power(), panel(), end(). */
(function(){
 'use strict';
 const day=()=>state.day||0,esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const sysName=si=>(systems[si]&&systems[si].name)||'?',fac=i=>(civs[i]&&civs[i].name)||'?';
 const home=si=>{try{return typeof galaxyOfSystem!=='function'||galaxyOfSystem(si)<0}catch(e){return true}};
 const dist=(a,b)=>Math.hypot(systems[a].x-systems[b].x,systems[a].y-systems[b].y);
 const on=()=>!window.__opt||window.__opt('crises');
 const owned=()=>state.owned||[];
 const ownedSys=()=>[...new Set(owned().map(k=>+String(k).split(':')[0]))].filter(si=>systems[si]);
 const R=()=>Math.random();
 const pick=a=>a[Math.floor(R()*a.length)];
 function say(t){try{toast(t)}catch(e){}try{log(t)}catch(e){}}
 function reveal(si){try{if(!(state.discovered||[]).includes(si))discoverSystem(si)}catch(e){}}
 /* v6.58 · soglie: almeno 20 pianeti, oppure 40 navi da guerra, oppure 800.000 crediti */
 function warships(){let war=0;try{for(const s of state.ships||[]){const f=shipTypes[s.type]&&shipTypes[s.type].family;if(f==='Militare'||f==='Portaerei')war++}}catch(e){}return war}
 function power(){return {planets:owned().length,war:warships(),credits:state.credits||0}}
 function eligible(){const p=power();return p.planets>=20||p.war>=40||p.credits>=800000}
 const intervalMs=3*60*60*1000;
 const clock=()=>Math.max(0,Number(state.playtime)||0);
 function remaining(){
  if(!Number.isFinite(state.crisisNextPlaytime))state.crisisNextPlaytime=clock()+intervalMs;
  return Math.max(0,state.crisisNextPlaytime-clock());
 }
 function waitingText(){
  if(!on())return 'Le crisi sono disattivate nelle opzioni.';
  if(!eligible())return 'Soglie per le crisi: '+progressText()+'.';
  const minutes=Math.ceil(remaining()/60000);
  return minutes?'Prossima crisi tra '+Math.floor(minutes/60)+' h '+(minutes%60)+' min di gioco.':'La prossima crisi è imminente.';
 }
 function progressText(){const p=power();return 'pianeti '+p.planets+'/20 · navi da guerra '+p.war+'/40 · crediti '+Math.round(p.credits/1000)+'k/800k (ne basta uno)'}
 const RATIO=window.__enemyScale&&window.__enemyScale.RATIO;if(RATIO){RATIO.crisisInv=.7;RATIO.crisisCore=.95;RATIO.crisisWar=.6}
 const capOf=()=>{const o=ownedSys();return o.length?o[0]:state.system};
 const C=()=>state.crisis;
 /* ═════ avvio ═════ */
 const NAMES={inv:'🛸 La Marea Grigia',plague:'☣️ La Febbre Cinerea',war:'⚔️ La Guerra dei Due Soli'};
 function start(k){
  if(C()||!on()||!eligible()||remaining()>0)return false;const last=(state.crisisHist||[]).slice(-1)[0];
  k=k||pick(['inv','plague','war'].filter(x=>!last||x!==last.k));
  const homeSys=systems.map((s,i)=>i).filter(i=>systems[i]&&home(i)&&systems[i].planets);
  if(k==='inv'){
   const cap=capOf();const far=homeSys.filter(i=>!ownedSys().includes(i)).sort((a,b)=>dist(b,cap)-dist(a,cap)).slice(0,6);if(!far.length)return false;
   const o=pick(far);state.crisis={k,start:day(),origin:o,held:{[o]:4},freed:0,coreAlive:true,next:day()+2,lost:0};reveal(o);
   say('🛸 Dal bordo della galassia è arrivata una flotta sconosciuta: la Marea Grigia ha occupato '+sysName(o)+' e avanza verso i tuoi mondi');
  }else if(k==='plague'){
   const inh=homeSys.filter(i=>systems[i].planets.some(p=>!p.gone&&p.population>500));if(!inh.length)return false;
   const near=inh.sort((a,b)=>dist(a,state.system)-dist(b,state.system)).slice(3,14);const o=pick(near.length?near:inh);
   state.crisis={k,start:day(),inf:{[o]:day()},cured:{},samples:[],cure:false,deaths:0};reveal(o);
   say('☣️ A '+sysName(o)+' è comparsa una febbre che trasforma i polmoni in cenere. Si sta già diffondendo');
  }else{
   const live=civs.map((c,i)=>i).filter(i=>civs[i]&&systems.some(s=>s.planets&&s.planets.some(p=>p.owner===i&&!p.gone)));
   const cnt=i=>systems.reduce((n,s)=>n+(s.planets||[]).filter(p=>p.owner===i&&!p.gone).length,0);
   const top=live.sort((a,b)=>cnt(b)-cnt(a)).slice(0,5);if(top.length<2)return false;
   let best=null,bv=1e9;for(let x=0;x<top.length;x++)for(let y=x+1;y<top.length;y++){const v=(civs[top[x]].relations&&civs[top[x]].relations[top[y]])||0;if(v<bv){bv=v;best=[top[x],top[y]]}}
   const [a,b]=best;state.crisis={k,start:day(),a,b,ws:0,side:null,med:null,sold:0,flips:0};
   try{civs[a].state=civs[b].state='Guerra';civs[a].relations[b]=civs[b].relations[a]=-100}catch(e){}
   say('⚔️ '+fac(a)+' e '+fac(b)+' sono entrate in guerra. Tutta la galassia trattiene il fiato: da che parte starai?');
  }
  C().seen=0;tagColonies();save(0,false);return true;
 }
 function end(outcome,text){const c=C();if(!c)return;state.crisisHist=state.crisisHist||[];state.crisisHist.push({k:c.k,from:c.start,to:day(),outcome});
  state.crisis=null;state.crisisNextPlaytime=clock()+intervalMs;tagColonies();say(text);try{window.__live&&window.__live.deed('crisis',text,state.system)}catch(e){}try{save(0,false)}catch(e){}}
 /* ═════ un giorno di crisi ═════ */
 function nearestFree(from,except){let best=-1,bd=1e9;const cap=capOf();
  for(let i=0;i<systems.length;i++){if(!systems[i]||!home(i)||except[i]!=null||i===from)continue;const d=dist(from,i);if(d>5200)continue;const v=d+dist(i,cap)*.6;if(v<bd){bd=v;best=i}}return best}
 function pop(si,f){let lost=0;for(const p of systems[si].planets||[]){if(p.gone||!(p.population>100))continue;const d=Math.floor(p.population*f);p.population-=d;lost+=d}return lost}
 function stepDay(){
  const c=C();if(!c)return;
  if(c.k==='inv'){
   for(const si of Object.keys(c.held))c.lost+=pop(+si,.03);
   if(c.coreAlive&&day()>=c.next){c.next=day()+2;const fronts=Object.keys(c.held).map(Number);let target=-1,tf=-1,bd=1e9;
    for(const f of fronts){const t=nearestFree(f,c.held);if(t>=0){const d=dist(t,capOf());if(d<bd){bd=d;target=t;tf=f}}}
    if(target>=0&&Object.keys(c.held).length<14){c.held[target]=3+Math.floor(R()*3);reveal(target);
     const mine=ownedSys().includes(target);say((mine?'🚨 ':'🛸 ')+'La Marea Grigia ha occupato '+sysName(target)+(mine?': i tuoi coloni non rispondono più':''))}}
   // senza la Nave-madre le flotte rimaste si ritirano, un sistema al giorno
   if(!c.coreAlive){const h=Object.keys(c.held);if(h.length){const si=+pick(h);delete c.held[si];say('🛸 La Marea Grigia abbandona '+sysName(si))}}
   // le fazioni non stanno a guardare
   if(R()<.22){const h=Object.keys(c.held).map(Number).filter(si=>si!==c.origin);if(h.length){const si=pick(h);const owners=[...new Set((systems[si].planets||[]).map(p=>p.owner).filter(o=>o>=0&&civs[o]))];
    if(owners.length){delete c.held[si];say('🛡️ La flotta di '+fac(owners[0])+' ha liberato '+sysName(si)+' dalla Marea Grigia')}}}
   if(!c.coreAlive&&Object.keys(c.held).length===0)end('vinta','🌅 L’ultima nave della Marea Grigia è sparita oltre il bordo della galassia. La crisi è finita: '+c.freed+' sistemi liberati da te');
   else if(day()-c.start>75)end('ritirata','🛸 La Marea Grigia si ritira da sola, sazia. Si contano '+Math.round(c.lost/1000)+' mila morti');
  }else if(c.k==='plague'){
   const inf=Object.keys(c.inf).map(Number);
   for(const si of inf)c.deaths+=pop(si,.02);
   if(inf.length<16)for(const si of inf){if(R()<.33){const cand=[];for(let i=0;i<systems.length;i++){if(!systems[i]||!home(i)||c.inf[i]!=null||c.cured[i])continue;if(dist(si,i)<2600&&(systems[i].planets||[]).some(p=>!p.gone&&p.population>200))cand.push(i)}
    if(cand.length){const t=pick(cand);c.inf[t]=day();reveal(t);if(ownedSys().includes(t))say('☣️ La Febbre Cinerea è arrivata su un tuo mondo, a '+sysName(t))}}}
   if(c.cure&&R()<.4){const h=Object.keys(c.inf).map(Number);if(h.length){const si=pick(h);delete c.inf[si];c.cured[si]=1}}
   if(!Object.keys(c.inf).length)end(c.cure?'curata':'spenta',c.cure?'💉 La Febbre Cinerea è stata sconfitta grazie alla tua cura. La galassia non lo dimenticherà':'☣️ La Febbre Cinerea si è spenta da sola');
   else if(day()-c.start>55)end('spenta','☣️ La Febbre Cinerea si spegne da sola dopo aver ucciso '+Math.round(c.deaths/1000)+' mila persone');
  }else if(c.k==='war'){
   // un pianeta di confine cambia padrone ogni giorno o quasi
   const fa=civs[c.a],fb=civs[c.b];if(!fa||!fb){end('finita','⚔️ La guerra si è spenta');return}
   const sa=(fa.fleetStrength||40)*(c.side==='a'?1.35:1)*(1+c.ws/250),sb=(fb.fleetStrength||40)*(c.side==='b'?1.35:1)*(1-c.ws/250);
   if(R()<.75){const aWins=R()<sa/(sa+sb),from=aWins?c.b:c.a,to=aWins?c.a:c.b;
    const ps=[];for(let si=0;si<systems.length;si++){const s=systems[si];if(!s||!s.planets||!home(si))continue;for(const p of s.planets)if(p.owner===from&&!p.gone&&!owned().includes(si+':'+p.id))ps.push([si,p])}
    if(ps.length){const [si,p]=pick(ps);p.owner=to;c.flips++;c.ws+=aWins?6:-6;try{civs[to].history.unshift('G'+day()+': Conquistato '+p.name)}catch(e){}if(state.system===si||c.flips%3===1)say('⚔️ '+fac(to)+' ha strappato '+p.name+' ('+sysName(si)+') a '+fac(from))}}
   if(c.med&&c.med.a&&c.med.b){endWar('pace');return}
   if(c.ws>=100)endWar('a');else if(c.ws<=-100)endWar('b');else if(day()-c.start>50)endWar('armistizio');
  }
  tagColonies();
 }
 function endWar(how){const c=C();try{civs[c.a].state=civs[c.b].state='Pace';civs[c.a].relations[c.b]=civs[c.b].relations[c.a]=-30}catch(e){}
  if(how==='pace'){try{state.rep[c.a]=(state.rep[c.a]||0)+15;state.rep[c.b]=(state.rep[c.b]||0)+15}catch(e){}state.credits+=10000;
   end('pace','🕊️ Grazie alla tua mediazione '+fac(c.a)+' e '+fac(c.b)+' hanno firmato la pace. Ti ricompensano con 10.000 cr');return}
  if(how==='armistizio'){end('armistizio','⚔️ '+fac(c.a)+' e '+fac(c.b)+' sono esauste: armistizio dopo '+(day()-c.start)+' giorni di guerra');return}
  const win=how==='a'?c.a:c.b,lose=how==='a'?c.b:c.a;let gift='';
  if(c.side===how){const ps=[];for(let si=0;si<systems.length;si++){const s=systems[si];if(!s||!s.planets)continue;for(const p of s.planets)if(p.owner===win&&!p.gone&&p.population>0)ps.push([si,p])}
   if(ps.length){ps.sort((x,y)=>dist(x[0],capOf())-dist(y[0],capOf()));const [si,p]=ps[0];p.owner=-1;const key=si+':'+p.id;if(!owned().includes(key))state.owned.push(key);gift=' Per ringraziarti ti cedono '+p.name+' ('+sysName(si)+').'}
   try{state.rep[win]=(state.rep[win]||0)+25}catch(e){}state.credits+=25000;gift+=' E 25.000 cr.'}
  end('vinta da '+fac(win),'⚔️ '+fac(win)+' ha vinto la Guerra dei Due Soli contro '+fac(lose)+'.'+gift)}
 /* le tue colonie nei sistemi colpiti rendono meno */
 function tagColonies(){try{const c=C();for(const [key,col] of Object.entries(state.colonies||{})){if(!col)continue;delete col.crisisCut;if(!c)continue;const si=+String(key).split(':')[0];
  if(c.k==='inv'&&c.held[si]!=null)col.crisisCut=1;else if(c.k==='plague'&&c.inf[si]!=null)col.crisisCut=.4}}catch(e){}}
 if(typeof colonyRevenue==='function'){const _r=colonyRevenue;colonyRevenue=function(col){const v=_r.apply(this,arguments);try{if(col&&col.crisisCut&&C())return Math.round(v*(1-col.crisisCut))}catch(e){}return v}}
 /* ═════ azioni del giocatore ═════ */
 function fight(kind){const c=C(),si=state.system;
  if(kind==='core'){deployBattle({kind:'crisisCore',crisisSi:si,enemy:-1,shipRole:'Militare',npcSeed:7,color:'#9fe8c8',count:4,hull:600,shield:120,power:60,reward:30000,name:'Nave-madre della Marea Grigia'});return}
  if(kind==='inv'){const n=c.held[si]||3;deployBattle({kind:'crisisInv',crisisSi:si,enemy:-1,shipRole:'Militare',npcSeed:si%97,color:'#9fe8c8',count:n,hull:180,shield:40,power:30,reward:2500*n,name:'Marea Grigia'});return}
  if(kind==='war'){const foe=c.side==='a'?c.b:c.a;deployBattle({kind:'crisisWar',crisisSi:si,enemy:foe,shipRole:'Militare',npcSeed:foe%97,count:4,hull:150,shield:35,power:26,reward:6000,name:'Flotta di '+fac(foe)})}
 }
 if(typeof finishBattle==='function'){const _f=finishBattle;finishBattle=function(outcome){const b=battle,done=!b||b.result;const r=_f.apply(this,arguments);
  try{const c=C();if(!done&&b&&c&&outcome==='victory'){
   if(b.kind==='crisisInv'&&c.k==='inv'){delete c.held[b.crisisSi];c.freed++;const owners=[...new Set((systems[b.crisisSi].planets||[]).map(p=>p.owner).filter(o=>o>=0))];for(const o of owners)state.rep[o]=(state.rep[o]||0)+5;
    say('🛡️ Hai liberato '+sysName(b.crisisSi)+' dalla Marea Grigia'+(c.coreAlive?' · la Nave-madre resta a '+sysName(c.origin):''));tagColonies()}
   else if(b.kind==='crisisCore'&&c.k==='inv'){c.coreAlive=false;delete c.held[c.origin];c.freed++;for(const si of Object.keys(c.held))if(R()<.5)delete c.held[si];
    say('💥 La Nave-madre della Marea Grigia è esplosa! Le sue flotte perdono la rotta e cominciano a ritirarsi');try{window.__levTrophy&&window.__levTrophy({k:'crisis',name:'Nave-madre della Marea Grigia'})}catch(e){}}
   else if(b.kind==='crisisWar'&&c.k==='war'){c.ws+=c.side==='a'?20:-20;say('⚔️ La tua vittoria sposta la guerra: '+wsText(c))}}}catch(e){}return r}}
 function wsText(c){const v=Math.round(c.ws);return v===0?'equilibrio':(v>0?fac(c.a):fac(c.b))+' in vantaggio ('+Math.abs(v)+'/100)'}
 window.__crisisAct=(a)=>{const c=C();if(!c)return;const si=state.system;
  if(a==='fight')fight('inv');else if(a==='core')fight('core');else if(a==='warfight')fight('war');
  else if(a==='sample'){if(!c.samples.includes(si)){c.samples.push(si);say('🧪 Campioni raccolti a '+sysName(si)+' ('+c.samples.length+'/3)')}panel()}
  else if(a==='synth'){if((state.credits||0)<15000){toast('Servono 15.000 cr per sintetizzare la cura');return}state.credits-=15000;c.cure=true;say('⚗️ I tuoi laboratori hanno sintetizzato la cura della Febbre Cinerea! Portala nei sistemi infetti; anche le fazioni cominceranno a usarla');panel()}
  else if(a==='cure'){const n=(systems[si].planets||[]).filter(p=>!p.gone&&p.population>0).length,cost=600*Math.max(1,n);if((state.credits||0)<cost){toast('Servono '+cost+' cr per distribuire la cura qui');return}
   state.credits-=cost;delete c.inf[si];c.cured[si]=1;const owners=[...new Set((systems[si].planets||[]).map(p=>p.owner).filter(o=>o>=0))];for(const o of owners)state.rep[o]=(state.rep[o]||0)+4;say('💉 Hai curato '+sysName(si)+' · restano '+Object.keys(c.inf).length+' sistemi infetti');tagColonies();panel()}
  else if(a==='sideA'||a==='sideB'){c.side=a==='sideA'?'a':'b';const me=c.side==='a'?c.a:c.b,foe=c.side==='a'?c.b:c.a;state.rep[me]=(state.rep[me]||0)+20;state.rep[foe]=(state.rep[foe]||0)-35;
   say('⚔️ Ti sei schierato con '+fac(me)+'. '+fac(foe)+' ti considera un nemico');panel()}
  else if(a==='mediate'){if((state.credits||0)<20000){toast('Servono 20.000 cr per aprire i negoziati');return}state.credits-=20000;c.med={a:false,b:false};say('🕊️ Hai aperto i negoziati: ora visita le capitali, '+sysName(civs[c.a].capital)+' e '+sysName(civs[c.b].capital));panel()}
  else if(a==='sell'){if(day()-(c.soldDay||-9)<2){toast('I compratori torneranno fra qualche giorno');return}c.soldDay=day();const g=3000+Math.floor(R()*3000);state.credits+=g;c.sold+=g;
   for(const o of [c.a,c.b])state.rep[o]=(state.rep[o]||0)-3;c.start+=2;say('💰 Hai venduto armi alla guerra: +'+g+' cr. La guerra durerà più a lungo');panel()}
 };
 /* ═════ pannello ═════ */
 function bar(v,max,col){const k=Math.max(0,Math.min(1,v/max));return '<div style="height:8px;background:#ffffff18;border-radius:4px;margin:4px 0 10px"><div style="height:8px;width:'+Math.round(k*100)+'%;background:'+col+';border-radius:4px"></div></div>'}
 const B=(a,t)=>'<button onclick="__crisisAct(\''+a+'\')">'+t+'</button>';
 function panel(){const c=C();
  if(!c){openMenu('crisis',panel,'<h2>🔥 Crisi galattiche</h2><p class="muted">Nessuna crisi in corso. '+waitingText()+'</p>'+hist());return}
  const si=state.system;let h='<h2>'+NAMES[c.k]+'</h2><p class="muted">Giorno '+(day()-c.start+1)+' della crisi.</p>';
  if(c.k==='inv'){const held=Object.keys(c.held).map(Number);
   h+='<p>Una flotta senza bandiera, grigia come la cenere, avanza dal bordo della galassia verso i tuoi mondi. Dove arriva, i pianeti smettono di rispondere.</p>'+
    '<p><b>Sistemi occupati: '+held.length+'</b> · liberati da te: '+c.freed+(c.coreAlive?' · Nave-madre a <b>'+esc(sysName(c.origin))+'</b>':' · Nave-madre distrutta')+'</p>'+bar(held.length,14,'#7fe0b8')+
    '<p class="muted">'+held.slice(0,12).map(s=>esc(sysName(s))+(ownedSys().includes(s)?' 🏠':'')).join(' · ')+'</p>';
   if(c.held[si]!=null){h+=si===c.origin&&c.coreAlive?'<p>🚨 La Nave-madre è qui, protetta dalla sua scorta.</p><div class="chips">'+B('core','💥 Attacca la Nave-madre')+'</div>':'<p>🚨 La Marea Grigia occupa questo sistema con '+c.held[si]+' navi.</p><div class="chips">'+B('fight','⚔️ Libera '+esc(sysName(si)))+'</div>'}
   else h+='<p class="muted">Vai in un sistema occupato per combattere. Distruggere la Nave-madre ferma l’avanzata.</p>';
  }else if(c.k==='plague'){const inf=Object.keys(c.inf).map(Number);
   h+='<p>Una febbre che comincia con la tosse e finisce in cenere. Passa da un sistema all’altro con i mercantili.</p><p><b>Sistemi infetti: '+inf.length+'</b> · curati: '+Object.keys(c.cured).length+' · morti: '+Math.round(c.deaths/1000)+' mila</p>'+bar(inf.length,16,'#c9e05a')+
    '<p class="muted">'+inf.slice(0,12).map(s=>esc(sysName(s))+(ownedSys().includes(s)?' 🏠':'')).join(' · ')+'</p>';
   if(!c.cure){h+='<p>🧪 Campioni raccolti: <b>'+c.samples.length+'/3</b> (uno per sistema infetto).</p>';const acts=[];
    if(c.inf[si]!=null&&!c.samples.includes(si)&&c.samples.length<3)acts.push(B('sample','🧪 Raccogli campioni qui'));
    if(c.samples.length>=3)acts.push(B('synth','⚗️ Sintetizza la cura (15.000 cr)'));
    h+=acts.length?'<div class="chips">'+acts.join('')+'</div>':'<p class="muted">Vai in un sistema infetto per raccogliere i campioni.</p>'}
   else{h+='<p>💉 La cura è pronta.</p>';if(c.inf[si]!=null){const n=(systems[si].planets||[]).filter(p=>!p.gone&&p.population>0).length;h+='<div class="chips">'+B('cure','💉 Distribuisci la cura qui ('+(600*Math.max(1,n))+' cr)')+'</div>'}else h+='<p class="muted">Vai in un sistema infetto per distribuirla.</p>'}
  }else if(c.k==='war'){const A=civs[c.a],Bc=civs[c.b];
   h+='<p><b>'+esc(A.name)+'</b> contro <b>'+esc(Bc.name)+'</b>. I pianeti di confine passano di mano ogni giorno.</p><p>Fronte: '+wsText(c)+' · pianeti conquistati: '+c.flips+'</p>'+
    '<div style="display:flex;gap:6px;align-items:center"><small>'+esc(A.name)+'</small><div style="flex:1">'+bar(50+c.ws/2,100,'#ff9a5a')+'</div><small>'+esc(Bc.name)+'</small></div>';
   if(!c.side&&!c.med){h+='<p>Puoi schierarti (chi vince con te ti regala un pianeta), mediare la pace, o approfittarne.</p><div class="chips">'+B('sideA','🚩 Con '+esc(A.name))+B('sideB','🚩 Con '+esc(Bc.name))+B('mediate','🕊️ Media la pace (20.000 cr)')+B('sell','💰 Vendi armi a entrambi')+'</div>'}
   else if(c.med){h+='<p>🕊️ Negoziati aperti: capitale di '+esc(A.name)+' ('+esc(sysName(A.capital))+') '+(c.med.a?'✅':'⏳')+' · capitale di '+esc(Bc.name)+' ('+esc(sysName(Bc.capital))+') '+(c.med.b?'✅':'⏳')+'</p>'}
   else{const foe=c.side==='a'?c.b:c.a,foeHere=(systems[si].planets||[]).some(p=>p.owner===foe&&!p.gone);
    h+='<p>Sei con <b>'+esc(fac(c.side==='a'?c.a:c.b))+'</b>.</p>'+(foeHere?'<div class="chips">'+B('warfight','⚔️ Attacca la flotta di '+esc(fac(foe)))+'</div>':'<p class="muted">Vai in un sistema con pianeti di '+esc(fac(foe))+' per combattere la sua flotta.</p>')}
   if(c.side!==null||c.med)h+='<div class="chips">'+B('sell','💰 Vendi armi')+'</div>';
  }
  openMenu('crisis',panel,h+hist());
 }
 function hist(){const H=state.crisisHist||[];if(!H.length)return '';return '<h3 style="margin-top:14px">Crisi passate</h3>'+H.slice(-5).reverse().map(x=>'<div class="line"><span>'+NAMES[x.k]+'<small>giorni '+x.from+'–'+x.to+' · '+esc(x.outcome)+'</small></span></div>').join('')}
 /* ═════ pulsante, mappa, arrivi ═════ */
 let badge=null;
 function syncBadge(){const c=C(),show=!!c&&(state.mode==='system'||state.mode==='galaxy')&&!(window.__screenCovered&&window.__screenCovered());
  if(!badge){badge=document.createElement('button');badge.id='crisisBadge';badge.type='button';badge.style.cssText='position:fixed;left:calc(8px + var(--safe-left,0px));top:140px;z-index:3;background:#3a1420;border-color:#c0506a;min-height:32px;display:none';badge.onclick=()=>panel();document.body.appendChild(badge)}
  badge.style.display=show?'block':'none';if(show){const t=NAMES[c.k].split(' ')[0]+' Crisi';if(badge.textContent!==t)badge.textContent=t}}
 if(typeof drawGalaxy==='function'){const _g=drawGalaxy;drawGalaxy=function(){const r=_g.apply(this,arguments);try{const c=C();if(c){const z=state.galaxyZoom,ox=W/2-state.galaxyX*z,oy=H/2-state.galaxyY*z,t=performance.now()/1000;
  const mark=(si,col,ico)=>{const s=systems[si];if(!s)return;const x=ox+s.x*z,y=oy+s.y*z;ctx.globalAlpha=.35+.25*Math.sin(t*3+si);ctx.strokeStyle=col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,13+3*Math.sin(t*2+si),0,7);ctx.stroke();ctx.globalAlpha=1;ctx.fillText(ico,x,y-16)};
  ctx.save();ctx.font='13px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff';
  if(c.k==='inv'){for(const si of Object.keys(c.held))mark(+si,'#7fe0b8',+si===c.origin&&c.coreAlive?'🛸':'👾')}
  else if(c.k==='plague'){for(const si of Object.keys(c.inf))mark(+si,'#c9e05a','☣️')}
  else if(c.k==='war'){try{mark(civs[c.a].capital,'#ff9a5a','⚔️');mark(civs[c.b].capital,'#ff9a5a','⚔️')}catch(e){}}
  ctx.restore()}}catch(e){}return r}}
 function arrived(){const c=C();if(!c)return;const si=state.system;
  if(c.k==='war'&&c.med){if(civs[c.a].capital===si&&!c.med.a){c.med.a=true;say('🕊️ '+fac(c.a)+' accetta di trattare')}if(civs[c.b].capital===si&&!c.med.b){c.med.b=true;say('🕊️ '+fac(c.b)+' accetta di trattare')}if(c.med.a&&c.med.b){endWar('pace');return}}
  const hot=(c.k==='inv'&&c.held[si]!=null)||(c.k==='plague'&&c.inf[si]!=null&&(!c.cure?!c.samples.includes(si)&&c.samples.length<3:true));
  if(hot)setTimeout(()=>{try{if(!(battle&&!battle.result))panel()}catch(e){}},1400)}
 if(typeof jump==='function'){const _j=jump;jump=function(){const from=state.system;const r=_j.apply(this,arguments);try{if(state.system!==from)arrived()}catch(e){}return r}}
 /* ═════ orologio ═════ */
 let lastSave=null,lastDay=-1;
 setInterval(()=>{try{
  if(!state||!systems||!state.ships||window.__menuHold)return;
  syncBadge();
  if(state!==lastSave){lastSave=state;lastDay=day()}
  const advanced=day()>lastDay;
  lastDay=day();
  if(C()){if(advanced)stepDay();return}
  if(on()&&eligible()&&remaining()===0&&!(battle&&!battle.result))start();
 }catch(e){console.warn('crisi',e)}},2500);
 window.__crisis={start,power,eligible,panel,end:(o)=>end(o||'annullata','Crisi annullata'),step:stepDay};
 /* pulsante nel centro di comando */
 if(typeof openMenu==='function'){const _om=openMenu;openMenu=function(id,fn,html){if(typeof html==='string'&&html.includes('<div class="command-footer">'))html=html.replace('<div class="command-footer">','<div class="command-footer"><button onclick="__crisis.panel()">🔥 Crisi</button>');const a=[...arguments];a[2]=html;return _om.apply(this,a)}}
})();
