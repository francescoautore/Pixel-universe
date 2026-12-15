/* ───────── v6.28 · Galassia viva ─────────
   2) Tre capitani rivali (presi dalle dinastie vere di src/77) vivono la loro partita: si spostano, colonizzano, perdono navi,
      si sposano, hanno figli, invecchiano, muoiono e lasciano un erede. Li incroci sulla mappa del sistema e si ricordano di te.
   3) Voci al bar: arrivando nei sistemi abitati senti raccontare le tue imprese, sempre più deformate col passare dei giorni.
   5) L'equipaggio parla fra sé: litigi, amori e scommesse sui tuoi errori, che si risolvono davvero.
   8) Radio Corvo: notiziario pirata con le cronache della galassia, le tue imprese e le dediche di chi hai conosciuto.
  11) Inviti: matrimoni, funerali, vari di navi, compleanni. Se ci vai conosci gente nuova; se manchi, se lo ricordano.
  15) Il tuo nome nei libri: nella biblioteca della Fortezza compaiono libri su di te scritti da chi hai incontrato, ciascuno a modo suo
      (e qualcuno mente). Qui anche i libri della Fossa, dell'Abisso, dei Vhel'Nur, della Linea Zero e delle cinque specie nuove.
   Registro delle imprese: state.deeds. API: window.__live */
(function(){
 'use strict';
 const TAU=Math.PI*2,hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const day=()=>state.day||0,pick=a=>a[Math.floor(Math.random()*a.length)],pickH=(a,h)=>a[h%a.length];
 const fmt=n=>Math.round(n).toLocaleString('it-IT'),sysName=si=>(systems[si]&&systems[si].name)||'un sistema senza nome';
 const esc2=s=>String(s).replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
 const B=(id,label,dis)=>'<button id="'+id+'"'+(dis?' disabled':'')+'>'+label+'</button>';
 const menu=(key,show,html,binds)=>{openMenu(key,show,html);for(const [id,fn] of Object.entries(binds||{})){const el=document.getElementById(id);if(el)el.onclick=fn}};
 const me=()=>{let n=null;try{n=window.__heroTest&&window.__heroTest.hero().name}catch(e){}try{n=n||state.ships[0].crew.members[0].name}catch(e){}return n||'il comandante'};
 const people=()=>{try{return window.dynastyPeople()||[]}catch(e){return []}};
 const realSys=()=>systems.map((s,i)=>i).filter(i=>systems[i]&&systems[i].planets&&systems[i].planets.length);
 // correzione: i tocchi intercettati dai moduli (Abisso, Fossa, leviatani…) lasciavano un «dito fantasma» in mapTouches
 // e da lì in poi la mappa non si spostava né si zoomava più. Qui lo si toglie sempre, dopo il gestore del gioco.
 for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,e=>{const id=e.pointerId;setTimeout(()=>{try{if(mapTouches.has(id)){mapTouches.delete(id)}if(mapTouches.size<2)mapGesture=null;if(!mapTouches.size)mapTapBlocked=false}catch(err){}},0)},true);
 const L=()=>{const s=state.live??={deeds:[],rivals:null,invites:[],contacts:[],radio:[],pairs:{},bets:[],lastRumor:0,said:{}};state.deeds=s.deeds;return s};

 /* ═════ registro delle imprese ═════ */
 function deed(t,s,si,extra){const D=L().deeds;D.unshift({d:day(),t,s,si:si==null?state.system:si,...(extra||{})});D.length=Math.min(40,D.length);
  // le scommesse dell'equipaggio si risolvono sui fatti
  try{for(const b of L().bets)if(!b.done&&b.on===t){b.done=day();b.win=true}}catch(e){}}
 const lastDeed=(f)=>L().deeds.find(d=>!f||f(d));
 if(typeof finishBattle==='function'){const _f=finishBattle;finishBattle=function(outcome){const b=battle;const r=_f.apply(this,arguments);
  try{if(b&&!b.__liveDone){b.__liveDone=1;const nm=b.name||'nemici',n=(b.enemies||[]).length||1;
   if(outcome==='victory')deed('win','ha sconfitto '+nm+' a '+sysName(state.system)+' ('+n+' navi)',state.system,{n,foe:nm});
   else if(outcome==='defeat')deed('lose','è stato battuto da '+nm+' a '+sysName(state.system),state.system,{n,foe:nm});
   else deed('flee','si è ritirato davanti a '+nm+' a '+sysName(state.system),state.system,{n,foe:nm})}}catch(e){}return r}}
 let snap=null;function scan(){try{const s={own:(state.owned||[]).length,pet:state.levPet&&state.levPet.name,kills:Object.values(state.levDead||{}).filter(d=>d.by==='player').length,arena:state.arena&&state.arena.end,cit:state.citadel&&state.citadel.owner,disc:(state.discovered||[]).length,cr:state.credits};
  if(snap){if(s.own>snap.own)deed('colony','ha fondato una colonia a '+sysName(state.system));if(s.pet&&!snap.pet)deed('pet','ha adottato un leviatano orfano, '+s.pet);
   if(s.kills>snap.kills)deed('kill','ha arpionato un leviatano');if(s.arena&&!snap.arena)deed('arena',s.arena==='free'?'ha liberato i leviatani della Fossa di Vetro':'ha comprato la Fossa di Vetro');
   if(s.cit==='player'&&snap.cit!=='player')deed('citadel','ha conquistato la Cittadella della Repubblica');if(s.disc>=snap.disc+5)deed('explore','ha esplorato '+(s.disc-snap.disc)+' sistemi in pochi giorni');
   if(s.cr>=snap.cr+40000)deed('rich','ha fatto '+fmt(s.cr-snap.cr)+' crediti in un colpo')}
  if(!snap||s.disc>=snap.disc+5||s.own!==snap.own||s.cr>=snap.cr+40000||s.kills!==snap.kills||s.pet!==snap.pet||s.arena!==snap.arena||s.cit!==snap.cit)snap=s}catch(e){}}

 /* ═════ 2 · i rivali ═════ */
 const PERS=[{k:'gentile',tag:'la rivale cortese',greet:['Che piacere vederti.','Ancora vivo, vedo. Ne sono felice, davvero.','Ti offro da bere, stavolta.']},
  {k:'cinico',tag:'il cinico',greet:['Oh. Tu.','Non ti facevo così testardo.','Guarda chi c’è: la mia concorrenza preferita.']},
  {k:'giovane',tag:'la giovane ambiziosa',greet:['Ti ho studiato, sai?','Un giorno ti supererò. Forse già quest’anno.','Lo dico a tutti che ti conosco.']}];
 function rivals(){const S=L();if(S.rivals&&S.rivals.length)return S.rivals;const P=people();if(!P.length)return [];
  const out=[],used=new Set();for(let k=0;out.length<3&&k<200;k++){const id=hs(918+k*31)%Math.min(50,P.length);if(used.has(id))continue;used.add(id);const p=P[id];
   out.push({id,name:p.name,house:p.house,org:p.org,si:p.home,rel:0,met:0,age:28+hs(id)%30,pers:out.length,ship:hs(id*7)%Math.max(1,shipTypes.length),alive:1,heir:0,log:[],talk:-1,born:day()})}
  S.rivals=out;return out}
 const rivalOf=id=>rivals().find(r=>r.id===id);
 function rlog(r,s){r.log.unshift({d:day(),s});r.log.length=Math.min(12,r.log.length);radioPush('📰 '+r.name+' ('+r.org+') '+s)}
 function rivalDay(r){if(!r.alive)return;const P=people()[r.id],h=Math.random();
  if(Math.random()<.35){const S=realSys(),near=S.filter(i=>Math.hypot(systems[i].x-systems[r.si].x,systems[i].y-systems[r.si].y)<2600);r.si=pick(near.length>1?near:S)}
  if(day()%30===0)r.age++;
  if(h<.06){const s=sysName(r.si);rlog(r,'ha fondato una colonia a '+s);if(P)P.assets++}
  else if(h<.1){rlog(r,'ha perso una nave contro i pirati a '+sysName(r.si));if(P)P.fleet=Math.max(0,P.fleet-1)}
  else if(h<.115&&!r.spouse){const o=pick(people());r.spouse=o.name;rlog(r,'ha sposato '+o.name+' della casa '+o.house);invite(r,'wedding')}
  else if(h<.13&&r.spouse&&(r.kids||[]).length<3){const n=pick(['Ilan','Mara','Teodor','Sefa','Oren','Lia','Kasimir','Noor']);(r.kids??=[]).push(n);rlog(r,'ha avuto un figlio: '+n)}
  else if(h<.15){r.launched=(r.launched||0)+1}// v6.44: niente più notizie né inviti per i vari delle navi
  else if(h<.16&&state.arena)rlog(r,pick(['ha vinto 8.000 crediti alla Fossa di Vetro','ha perso una fortuna alla Fossa di Vetro']));
  else if(h<.17){const d=lastDeed();if(d)rlog(r,'ha brindato a te dicendo che '+me()+' '+d.s)}
  // vecchiaia e successione
  if(r.age>70&&Math.random()<.004||r.age>85){const heir=(r.kids&&r.kids[0])||pick(['Ilan','Mara','Teodor','Sefa']);rlog(r,'è morto a '+r.age+' anni. Il comando passa a '+heir);invite(r,'funeral');
   r.name=heir+' '+(r.name.split(' ').slice(-1)[0]||'');r.age=24+Math.floor(Math.random()*8);r.heir++;r.kids=(r.kids||[]).slice(1);r.spouse=null;r.rel=Math.round(r.rel/2);r.met=0}}
 function rivalPos(r){const t=performance.now()/1000;let R=1500;try{for(const p of activePlanets(systems[r.si])){const q=planetPos(p);R=Math.max(R,Math.hypot(q.x,q.y))}}catch(e){}
  const a=(hs(r.id*13)%628)/100+t*.012*(r.id%2?1:-1),rr=R*(.55+(hs(r.id)%30)/100);return {x:Math.cos(a)*rr,y:Math.sin(a)*rr,a:a+(r.id%2?1:-1)*Math.PI/2}}
 const portrait=r=>{try{return crewPortraitImage({seed:hs(r.id*977+r.heir*13),name:r.name,role:'Capitano',species:0,skill:70})}catch(e){return ''}};
 function memoryLine(r){const p=PERS[r.pers].k,d=lastDeed(x=>day()-x.d<20);if(!d)return p==='cinico'?'Non ho sentito parlare di te. Stai invecchiando?':'Non fai parlare di te, ultimamente. Prudenza o noia?';
  const W={win:{gentile:'Ho saputo che hai '+d.s.replace(/^ha /,'')+'. Brava gente, i tuoi.',cinico:'Hai '+d.s.replace(/^ha /,'')+'. Fortuna, scommetto.',giovane:'Hai '+d.s.replace(/^ha /,'')+'! L’ho raccontato a tutto l’equipaggio.'},
   lose:{gentile:'Mi dispiace per '+sysName(d.si)+'. Capita a tutti.',cinico:'Mi hanno detto di '+sysName(d.si)+'. Hai ancora l’ammiraglia, almeno?',giovane:'A '+sysName(d.si)+' io avrei attaccato dal fianco.'},
   flee:{gentile:'Ritirarsi è una virtù.',cinico:'Ti ho visto scappare da '+esc2(d.foe||'')+'. Elegante.',giovane:'Scappare non è da te. Vero?'}};
  return (W[d.t]&&W[d.t][p])||({gentile:'Dicono che '+me()+' '+d.s+'. È vero?',cinico:'Dicono che '+me()+' '+d.s+'. Non ci credo finché non lo vedo.',giovane:'Ho sentito che '+me()+' '+d.s+'. Voglio sapere tutto.'})[p]}
 function talk(r){r.met=1;const P=PERS[r.pers],first=r.talk<0;
  const news=r.log[0]&&day()-r.log[0].d<12?'<p><i>Ultime notizie su '+esc2(r.name)+': '+esc2(r.log[0].s)+'.</i></p>':'';
  let html='<h2>'+esc2(r.name)+' · '+esc2(r.org)+'</h2>'+portrait(r)+'<p>Casa '+esc2(r.house)+' · '+P.tag+' · '+r.age+' anni'+(r.spouse?' · sposato con '+esc2(r.spouse):'')+(r.kids&&r.kids.length?' · figli: '+r.kids.join(', '):'')+'</p>'+
   '<p>«'+(first?'Finalmente ci conosciamo. Il mio nome gira quanto il tuo.':pickH(P.greet,day()+r.id))+' '+memoryLine(r)+'»</p>'+news+'<p>Rapporto: '+r.rel+' · '+window.__military.describeHouse(r.id)+'</p><div class="actions">';
  const today=r.talk===day(),races=L().race;
  html+=B('rvDrink','🥂 Offri da bere · 200 cr',today||state.credits<200)+B('rvRace','🏁 Sfida: chi arriva prima…',!!races)+B('rvFav','🤝 Chiedi un consiglio',r.rel<25||r.favor===day())+B('rvDuel','⚔️ Attacca la casata')+'</div>';
  menu('rival:'+r.id,()=>talk(r),html,{
   rvDrink:()=>{state.credits-=200;r.talk=day();r.rel=Math.min(100,r.rel+8);window.__politicalAI?.observe('npc:'+r.id,'goodwill');toast('🥂 '+r.name+': «'+pick(['Alla salute dei vivi.','A chi arriva secondo.','Che le stelle ci restino lontane.'])+'»');talk(r)},
   rvRace:()=>{const S=realSys().filter(i=>i!==state.system),dest=S.sort((a,b)=>Math.abs(Math.hypot(systems[a].x-systems[state.system].x,systems[a].y-systems[state.system].y)-6000)-Math.abs(Math.hypot(systems[b].x-systems[state.system].x,systems[b].y-systems[state.system].y)-6000))[0];
    const due=day()+3+Math.floor(Math.random()*3);L().race={rid:r.id,si:dest,due,start:day()};r.rel+=2;if(!state.discovered.includes(dest))try{discoverSystem(dest)}catch(e){}
    toast('🏁 '+r.name+': «Chi arriva prima a '+sysName(dest)+'. Io ci sarò al giorno '+due+'. Posta: 2.500 crediti.»');close()},
   rvFav:()=>{r.favor=day();const tips=[()=>{const a=window.__fossa;return a?'La Fossa di Vetro è a '+sysName(a.arenaSystem())+'. Non scommettere sul favorito quando la posta è alta.':null},
     ()=>{const a=window.__fossa;return a?'La Linea Zero ferma adesso a '+sysName(a.trainNow().si)+'.':null},
     ()=>{const S=realSys().filter(i=>!state.discovered.includes(i));if(!S.length)return null;const i=pick(S);discoverSystem(i);return 'C’è un sistema che non hai ancora visto: '+sysName(i)+'. Te l’ho segnato.'},
     ()=>{const l=window.__leviathans&&window.__leviathans().find(x=>['tessitrice','eco','cartografo','orologiaio','matrioska'].includes(x.k));return l?'A '+l.system+' c’è qualcosa che non è una balena. I miei lo chiamano «'+l.name+'».':null}];
    let s=null;for(const f of tips.sort(()=>Math.random()-.5)){s=f();if(s)break}toast('🤝 '+r.name+': «'+(s||'Non fidarti di Madama Sale.')+'»');talk(r)},
   rvDuel:()=>{
    if(!confirm('Attaccare la casata di '+r.name+'? Risponderà con la propria flotta.'))return;
    r.rel=Math.max(-100,r.rel-25);
    window.__military.attackHouse(r.id,rivalPos(r));
   }})}

 // la gara
 function checkRace(){const R=L().race;if(!R)return;const r=rivalOf(R.rid);if(!r){L().race=null;return}
  if(state.system===R.si&&day()<=R.due){state.credits+=2500;r.rel+=6;window.__politicalAI?.observe('npc:'+r.id,'goodwill');deed('race','ha battuto '+r.name+' nella corsa fino a '+sysName(R.si));toast('🏁 Sei arrivato prima di '+r.name+' a '+sysName(R.si)+' · +2.500 cr');rlog(r,'ha perso una corsa contro '+me());r.si=R.si;L().race=null}
  else if(day()>R.due){state.credits=Math.max(0,state.credits-2500);toast('🏁 '+r.name+' è arrivato prima a '+sysName(R.si)+' · −2.500 cr');rlog(r,'ha vinto una corsa contro '+me());r.si=R.si;L().race=null}}

 /* ═════ 11 · inviti ═════ */
 const KIND={wedding:['💍','il matrimonio di'],funeral:['🕯️','il funerale nella casa di'],launch:['🚀','il varo della nuova nave di'],birthday:['🎂','il compleanno di']};
 function invite(r,kind){if(!(window.__opt?window.__opt('invites'):true))return;const S=L();if(S.invites.some(v=>!v.done&&v.rid===r.id))return;const si=r.si,d=day()+2+Math.floor(Math.random()*4);
  S.invites.push({rid:r.id,kind,si,d,host:r.name});toast(KIND[kind][0]+' Invito: '+KIND[kind][1]+' '+r.name+' a '+sysName(si)+', giorno '+d);try{log(KIND[kind][0]+' Invito a '+sysName(si)+' per il giorno '+d)}catch(e){}
  try{if(!state.discovered.includes(si))discoverSystem(si)}catch(e){}}
 function checkInvites(){const S=L();S.invites=S.invites.filter(v=>v.kind!=='launch');for(const v of S.invites){if(v.done)continue;
  if(state.system===v.si&&day()>=v.d&&day()<=v.d+1){v.done='went';party(v);return}
  if(day()>v.d+1){v.done='missed';const r=rivalOf(v.rid);if(r){r.rel=Math.max(-100,r.rel-10);r.missed=(r.missed||0)+1}}}
  S.invites=S.invites.filter(v=>!v.done||day()-v.d<30)}
 function party(v){const r=rivalOf(v.rid),P=people(),guests=[0,1,2].map(k=>P[hs(v.d*31+v.rid+k*97)%P.length]).filter(Boolean),[ic,what]=KIND[v.kind];
  const scene={wedding:'Un hangar trasformato in sala da ballo, fiori coltivati in idroponica, un’orchestra che suona male ma con entusiasmo.',funeral:'Una stiva vuota, candele elettriche, un ritratto troppo giovane. Nessuno sa bene cosa dire.',launch:'La nave nuova luccica sotto i fari. C’è una bottiglia legata a una corda, e tutti aspettano.',birthday:'Una torta a gravità zero che nessuno riesce a tagliare.'}[v.kind];
  let html='<h2>'+ic+' '+what[0].toUpperCase()+what.slice(1)+' '+esc2(v.host)+'</h2>'+(r?portrait(r):'')+'<p>'+scene+'</p><p>«'+(r&&r.missed?'Sei venuto, stavolta. Me lo ricorderò.':'Sei venuto davvero! Non ci speravo.')+'»</p><h3>Ospiti</h3><div class="actions">';
  const binds={};guests.forEach((g,i)=>{const id='pg'+i;html+=B(id,'💬 '+g.name+' · '+g.org);binds[id]=()=>{const S=L();if(!S.contacts.some(c=>c.id===g.id))S.contacts.push({id:g.id,name:g.name,org:g.org,house:g.house,met:day(),at:v.kind});
    const lines=['Ti conosco di fama. Non ti facevo così basso.','Se un giorno passi da '+sysName(g.home)+', il primo giro lo offro io.','Lo sai che '+(r?r.name:'il padrone di casa')+' parla sempre di te?','Ho una nave che non uso. Magari un giorno ne parliamo.'];
    toast('💬 '+g.name+': «'+pick(lines)+'»');if(r)r.rel+=2}});
  html+=B('pgToast','🥂 Fai un brindisi')+'</div>';binds.pgToast=()=>{if(r){r.rel=Math.min(100,r.rel+10)}state.credits+=v.kind==='launch'?1500:0;deed('party','ha brindato '+(v.kind==='funeral'?'alla memoria':'')+' a '+what+' '+v.host);toast(v.kind==='funeral'?'🕯️ Alzi il bicchiere. Qualcuno piange, qualcuno ride: va bene così.':'🥂 Il tuo brindisi fa ridere tutti'+(v.kind==='launch'?'. Ti regalano una quota del primo viaggio · +1.500 cr':''));close()};
  menu('party',()=>party(v),html,binds)}

 /* ═════ 3 · voci al bar ═════ */
 function deform(d){const age=day()-d.d,lv=Math.min(4,Math.floor(age/5)),n=d.n||1,who=pick([me(),'quel comandante, '+me(),'uno che si fa chiamare '+me()]);
  const grow=k=>Math.round(k*Math.pow(2.5,lv)),beast=pickH(['un leviatano','un drago','tre leviatani insieme','una cosa grande come una luna'],lv+d.d),place=lv>=2?sysName((d.si+lv*7)%systems.length):sysName(d.si);
  const T={win:['ha sconfitto '+grow(n)+' navi a '+place+(lv>=3?', da solo, con il motore spento':''),'ha fatto scappare '+(d.foe||'i nemici')+(lv>=2?' solo guardandoli':'')],
   lose:['ha perso a '+place+(lv>=2?', ma dicono che l’abbia fatto apposta':''),'è stato battuto a '+place+(lv>=3?' e poi è tornato a pagare da bere ai vincitori':'')],
   flee:['è scappato da '+place+(lv>=2?' così in fretta che il salto lo ha portato in un’altra galassia':'')],
   pet:['si è portato a casa '+beast+(lv>=2?' e lo fa dormire in salotto':'')],kill:['ha arpionato '+beast+(lv>=2?' a mani nude':'')],
   arena:['ha '+(state.arena&&state.arena.end==='free'?'aperto tutte le gabbie della Fossa':'comprato la Fossa con un sacco di monete false')+(lv>=2?', e Madama Sale lo cerca ancora':'')],
   colony:['ha fondato una colonia a '+place+(lv>=2?' su un pianeta che prima non c’era':'')],race:[d.s.replace(/^ha /,'ha ')+(lv>=2?', guidando all’indietro':'')]};
  return who+' '+pick(T[d.t]||[d.s+(lv>=2?', e poi è sparito per tre giorni':'')])}
 function rumor(){if(!(window.__opt?window.__opt('chatter'):true))return;const S=L();if(Date.now()-S.lastRumor<180000||!S.deeds.length)return;let inhab=false;try{inhab=systems[state.system].planets.some(p=>!p.gone&&p.population>0)}catch(e){}if(!inhab||Math.random()>.45)return;
  S.lastRumor=Date.now();const d=pick(S.deeds.slice(0,8));bubble('🍺 Al bar di '+sysName(state.system),'«Dicono che '+deform(d)+'.»')}

 /* ═════ 5 · l'equipaggio parla fra sé ═════ */
 const crew=()=>{const out=[];try{for(const s of state.ships)for(const m of (s.crew&&s.crew.members)||[])out.push({m,ship:s.name})}catch(e){}return out};
 function chatter(){const C=crew();if(C.length<2)return;const S=L(),i=Math.floor(Math.random()*C.length);let j=Math.floor(Math.random()*(C.length-1));if(j>=i)j++;
  const a=C[i].m,b=C[j].m,key=[a.name,b.name].sort().join('|'),pr=S.pairs[key]??={kind:pickH(['litigio','amore','amicizia','scommessa'],hs(key.length*31+a.name.charCodeAt(0))),st:0};
  const d=lastDeed(),pet=state.levPet&&state.levPet.name,cr=state.credits,here=sysName(state.system);let lines;
  // le scommesse risolte prima di tutto
  const bet=S.bets.find(x=>x.done&&!x.paid);if(bet){bet.paid=1;bubble('🗨️ '+bet.a+' e '+bet.b,'«Paga, '+bet.b+'. Te l’avevo detto che il capo '+({lose:'si sarebbe fatto battere',flee:'sarebbe scappato',kill:'avrebbe arpionato qualcosa',pet:'si sarebbe preso un altro animale'}[bet.on]||'ci avrebbe sorpreso')+'.» · «Venti crediti. Contento?»');return}
  if(pr.kind==='scommessa'&&!S.bets.some(x=>!x.done)&&Math.random()<.6){const on=pick(['lose','flee','win']);S.bets.push({a:a.name,b:b.name,on,d:day()});
   lines=['«Venti crediti che il capo '+({lose:'si fa battere',flee:'scappa',win:'vince'}[on])+' alla prossima battaglia.» · «Andata.»']}
  else if(pr.kind==='litigio'){pr.st++;lines=[pr.st<3?'«Hai di nuovo lasciato i calzini nel condotto di ventilazione.» · «Non sono miei. Ci sono tre persone a bordo con quei calzini.»':pr.st<6?'«Non ti parlo.» · «Lo stai facendo adesso.»':'«…va bene, scusa per i calzini.» · «Erano miei, comunque.»']}
  else if(pr.kind==='amore'){pr.st++;lines=[pr.st<3?'«Il turno di notte con te passa più in fretta.» · «Perché dormi.»':pr.st<6?'«Quando atterriamo a '+here+', ceniamo insieme?» · «Se il capo non ci fa saltare via prima.»':'«Dovremmo dirlo al capo.» · «Il capo lo sa. Il capo sa sempre tutto.»']}
  else lines=['«Hai visto quanti crediti abbiamo? '+fmt(cr)+'.» · «E io dormo ancora in una cuccetta da un metro e mezzo.»',
   d?'«È vero che il capo '+d.s+'?» · «C’ero. È andata peggio di come la raccontano.»':'«È tutto troppo tranquillo.» · «Non dirlo ad alta voce.»',
   pet?'«'+pet+' mi ha guardato dal finestrino, oggi.» · «Ti vuole bene.» · «Mi vuole mangiare.»':'«Prima o poi ci prendiamo un leviatano anche noi.» · «Con quale stiva?»',
   '«Sai cosa mi manca? La pioggia.» · «Su '+here+' piove acido.» · «Va bene lo stesso.»'];
  bubble('🗨️ '+a.name+' e '+b.name,pick(lines))}

 /* ═════ 8 · Radio Corvo ═════ */
 function radioPush(s){const R=L().radio;R.unshift({d:day(),s});R.length=Math.min(30,R.length)}
 function bulletin(){const S=L(),news=[];try{const E=(ledger=>ledger&&ledger.events)(window.__dynLedger&&window.__dynLedger());if(E)news.push(...E.slice(0,1))}catch(e){}
  const fresh=S.radio.filter(x=>day()-x.d<4).slice(0,2).map(x=>x.s);news.push(...fresh);
  const d=lastDeed(x=>day()-x.d<6);if(d)news.push('🎙️ Si dice in giro che '+deform(d)+'.');
  try{const tn=window.__fossa&&window.__fossa.trainNow();if(tn)news.push('🚂 La Linea Zero è in transito a '+sysName(tn.si)+'.')}catch(e){}
  const C=S.contacts.concat(rivals().filter(r=>r.met&&r.rel>10).map(r=>({name:r.name})));if(C.length&&Math.random()<.6){const c=pick(C);news.push('💌 Una dedica per '+me()+' da '+c.name+': «'+pick(['Ti offro un giro la prossima volta.','Non farti ammazzare prima della mia festa.','Ho ancora il tuo bicchiere.','Mi hai insegnato a non scommettere sul favorito.'])+'»')}
  const inv=S.invites.find(v=>!v.done);if(inv)news.push('📅 Ricordiamo: '+KIND[inv.kind][1]+' '+inv.host+' a '+sysName(inv.si)+', giorno '+inv.d+'.');
  if(!news.length)news.push(pick(['Niente da segnalare. Il che, nella galassia, è una notizia.','Le balene cantano a nord. Saltate leggeri.','Madama Sale smentisce tutto. Come sempre.']));
  bubble('📻 Radio Corvo',news.slice(0,3).join(' · '),true)}
 function radioMenu(){const R=L().radio;menu('radio',radioMenu,'<h2>📻 Radio Corvo</h2><p>Trasmette da una stazione che nessuno ha mai trovato. Tutti dicono di non ascoltarla.</p>'+(R.length?R.slice(0,14).map(x=>'<p>G'+x.d+' · '+esc2(x.s)+'</p>').join(''):'<p>Per ora solo fruscio.</p>')+'<div class="actions">'+B('rdOff',state.live.radioOff?'🔊 Riaccendi la radio':'🔇 Spegni la radio')+'</div>',{rdOff:()=>{state.live.radioOff=!state.live.radioOff;radioMenu()}})}

 /* ═════ fumetto in sovrimpressione ═════ */
 let el=null,hideT=0;function bubble(title,text,isRadio){if(isRadio&&L().radioOff)return;if(!el){el=document.createElement('div');el.id='pu-live';
   el.style.cssText='position:fixed;left:10px;right:10px;bottom:178px;max-width:420px;margin:0 auto;z-index:60;background:rgba(8,12,22,.86);border:1px solid rgba(160,200,255,.35);border-radius:12px;padding:8px 12px;color:#dfe8f5;font:12px/1.4 system-ui,sans-serif;transition:opacity .5s;opacity:0;pointer-events:auto';
   document.body.appendChild(el);el.onclick=()=>{el.style.opacity=0;el.style.pointerEvents='none';if(el.dataset.radio==='1')radioMenu()}}
  el.dataset.radio=isRadio?'1':'0';el.innerHTML='<b style="color:#9fd0ff">'+esc2(title)+'</b><br>'+esc2(text);el.style.opacity=1;el.style.pointerEvents='auto';clearTimeout(hideT);hideT=setTimeout(()=>{el.style.opacity=0;el.style.pointerEvents='none'},isRadio?15000:11000)}

 /* ═════ ritmo ═════ */
 let lastDay=-1,nextChat=Date.now()+420000,nextRadio=Date.now()+150000;
 const free=()=>{try{if(!state||!state.ships)return false;if(battle&&!battle.result)return false;if(window.__screenCovered&&window.__screenCovered())return false;const p=document.getElementById('panel');return !(p&&!p.classList.contains('hidden')&&p.offsetParent)}catch(e){return false}};
 setInterval(()=>{try{if(!state||!state.ships||!systems)return;L();scan();
  if(day()!==lastDay){if(lastDay>=0)for(const r of rivals())rivalDay(r);lastDay=day();checkRace();checkInvites();
   if(Math.random()<.05&&!L().invites.some(v=>!v.done)){const r=pick(rivals().filter(x=>x.alive));if(r)invite(r,'birthday')}}
  if(!free())return;
  // v6.48: commenti dell'equipaggio di nuovo attivi, al massimo uno ogni 7 minuti
  if(Date.now()>nextChat){nextChat=Date.now()+420000;if((window.__opt?window.__opt('chatter'):true))chatter()}
  else if(Date.now()>nextRadio){nextRadio=Date.now()+220000+Math.random()*90000;if((window.__opt?window.__opt('radio'):true))bulletin()}}catch(e){}},2000);
 if(typeof jump==='function'){const _j=jump;jump=function(id){const from=state.system;const r=_j.apply(this,arguments);try{if(state.system!==from){checkRace();checkInvites();setTimeout(rumor,6000)}}catch(e){}return r}}

 /* ═════ i rivali sulla mappa ═════ */
 const marks=[];
 if(typeof draw==='function'){const _d=draw;draw=function(){_d.apply(this,arguments);marks.length=0;
  try{const t=performance.now()/1000;
   if(state.mode==='system'){const cam=systemCameraCenter(),z=state.zoom;ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
    for(const r of rivals()){if(r.si!==state.system||!r.alive||(battle&&!battle.result&&battle.dynastyId===r.id))continue;const p=rivalPos(r),sx=(p.x-cam.x)*z+W/2,sy=(p.y-cam.y)*z+H/2,s=Math.max(14,60*z*Math.min(4,typeof shipClassScale==='function'?shipClassScale(r.ship)||1:1));if(sx<-80||sy<-80||sx>W+80||sy>H+80)continue;
     let spr=null;try{spr=spriteForShip({type:r.ship,name:r.org})}catch(e){}
     ctx.save();ctx.translate(sx,sy);ctx.rotate(p.a+Math.PI/2);if(spr)ctx.drawImage(spr,-s/2,-s*.58,s,s*1.17);else{ctx.fillStyle='#e0c070';ctx.beginPath();ctx.moveTo(0,-s/2);ctx.lineTo(s/3,s/2);ctx.lineTo(-s/3,s/2);ctx.fill()}ctx.restore();
     window.__territoryMarkers?.famousShip(ctx,sx,sy-s*.7,r);
     marks.push({r,x:sx,y:sy,rad:Math.max(28,s),wx:p.x,wy:p.y})}
    ctx.restore()}
   else if(state.mode==='galaxy'){const z=state.galaxyZoom,ox=W/2-state.galaxyX*z,oy=H/2-state.galaxyY*z;ctx.save();ctx.font='12px sans-serif';ctx.textAlign='center';
    for(const v of L().invites){if(v.done)continue;const s=systems[v.si];if(s)ctx.fillText(KIND[v.kind][0],ox+s.x*z,oy+s.y*z-12)}
    const R=L().race;if(R&&systems[R.si]){const s=systems[R.si];ctx.fillText('🏁',ox+s.x*z+12,oy+s.y*z-12)}ctx.restore()}
  }catch(e){}}}
 try{let dn=null;C.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY}},true);C.addEventListener('pointerup',e=>{const d0=dn;dn=null;if(!d0||Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10||state.mode!=='system')return;if(battle&&!battle.result)return;
  const b=C.getBoundingClientRect(),sx=e.clientX-b.left,sy=e.clientY-b.top;for(const m of marks){if(Math.hypot(m.x-sx,m.y-sy)>m.rad)continue;e.stopImmediatePropagation();
   if(Math.hypot(m.wx-state.x,m.wy-state.y)>900){toast('👤 '+m.r.name+' · avvicinati per chiamarlo');return}talk(m.r);return}},true)}catch(e){}

 /* ═════ 15 · libri: il tuo nome, le storie in sospeso, le specie nuove ═════ */
 function aboutYou(k){const S=L(),D=S.deeds;if(D.length<2)return null;const R=rivals(),authors=[...R.filter(r=>r.met).map(r=>({n:r.name,v:PERS[r.pers].k})),...S.contacts.map(c=>({n:c.name,v:'ospite'})),{n:'Madama Sale',v:'sale'},{n:'un Vhel’Nur senza nome',v:'vhel'},{n:'il capotreno della Linea Zero',v:'treno'}];
  const a=authors[k%authors.length],d1=D[k%D.length],d2=D[(k+3)%D.length];const lie=x=>deform(x);
  const V={gentile:['Ho conosciuto '+me()+' prima che diventasse famoso.','Racconto la verità: '+me()+' '+d1.s+'.','E poi '+d2.s+'. Non so se sia stato coraggio o fortuna. Forse è la stessa cosa.','Se leggi questo libro, '+me()+', il primo giro è mio.'],
   cinico:['Questo libro non è un elogio.','Tutti dicono che '+me()+' '+lie(d1).replace(me(),'').trim()+'. Io c’ero quasi: è andata diversamente.','La verità è che '+d2.s+', e basta. Il resto lo hanno inventato al bar.','Lo scrivo perché qualcuno deve pur ricordare com’è andata davvero.'],
   giovane:['Ho cominciato a volare per colpa di '+me()+'.','A sedici anni ho sentito alla Radio Corvo che '+lie(d1)+'. Ci ho creduto, e mi sono arruolato.','Poi ho scoperto che '+d1.s+'. Era meno epico. Era meglio.','Un giorno sarò io quello di cui si racconta al bar.'],
   ospite:['Ci siamo conosciuti a una festa.','Parlava poco, ascoltava molto. Dicono che '+lie(d1)+'.','Io so solo che '+d2.s+', e che quella sera ha lasciato la mancia ai musicisti.','Non tutti i comandanti si ricordano dei nomi. Questo sì.'],
   sale:['Memorie di una signora d’affari, capitolo che non avrei voluto scrivere.','Gli ho venduto un dente e la verità sulla Fossa. Non avrei dovuto fare né l’una né l’altra cosa.','Dicono che '+lie(d1)+'. Io dico che è un pessimo scommettitore.','Il banco vince sempre. Quasi.'],
   vhel:['Noi non scriviamo libri. Questo è un’eccezione.','L’umano che chiamano '+me()+' '+d1.s+'. Lo abbiamo osservato dalle nostre navi-seme.','Ha l’odore '+(Object.values(state.levDead||{}).some(x=>x.by==='player')?'dell’ambra rubata.':'del mare che non ha mai visto.'),'Lo perdoniamo. O lo perdoneremo. Per noi è uguale.'],
   treno:['Registro dei passeggeri, voce senza numero.',me()+'. Biglietto pagato, sempre. Bagaglio: troppo.','Ha raccontato che '+lie(d1)+'. Gli altri passeggeri ci hanno creduto. Io ho timbrato il biglietto.','Fermata successiva: quella che sceglierà.']};
  const P=V[a.v]||V.gentile;return {g:'racconti',m:'quill',live:1,title:pick(['Il comandante ','Storia vera di ','Contro ','Quella volta con ','Le bugie su '])+me(),author:a.n,pages:P}}
 function pendingBook(k){const A=window.__fossa;const si=A?A.arenaSystem():0;const T=[
  {g:'avvenimenti',title:'La Fossa di Vetro',author:'Anonimo, scritto su un biglietto di scommessa',pages:['Nel cranio di un leviatano morto, ai margini di '+sysName(si)+', c’è un’arena. La chiamano la Fossa di Vetro perché l’acqua nella cavità è nera e liscia come uno specchio.','Madama Sale la gestisce da quarant’anni. Si entra con un dente di leviatano, si scommette con lei, e il banco vince sempre: quando sul favorito si punta forte, il favorito perde.','I leviatani non muoiono, lì dentro. Combattono finché uno non prende otto morsi, poi si ritira. È per questo che nessuno chiude la Fossa: non c’è sangue da denunciare.','Il campione si chiama Pietra Viva. È un geode di novemila anni e non combatte più. Vuole solo un cristallo vivo, e qualcuno che lo ascolti.']},
  {g:'misteri',title:'L’Abisso che sogna',author:'Osservatorio di Kesh, note mai pubblicate',pages:['Una delle galassie vicine non è una galassia. Le stelle sono le macchie della sua pelle, i bracci della spirale sono il suo corpo, e nel nucleo c’è un occhio.','Respira una volta ogni mille anni. Nel suo respiro si sentono i nomi delle stelle che ancora non conosciamo.','Chi gli offre ambra trova le proprie navi ronzare come nuove. Chi gli chiede un sogno si sveglia con una rotta in testa.','Non sappiamo se sia vivo. Sappiamo che, quando lo guardi abbastanza a lungo, ti guarda anche lui.']},
  {g:'creature',title:'I figli della Spina',author:'Un Vhel’Nur, dettato a un interprete',pages:['Noi Vhel’Nur eravamo leviatani. Milioni di anni fa i nostri antenati scesero su un pianeta e scelsero di diventare piccoli per poterci vivere.','Non costruiamo navi: le coltiviamo. Il nautilo nuota con i tentacoli, il seme rema con le ciglia, la lanterna porta un’esca di luce davanti alla bocca. Ogni nave è un leviatano che non è mai nato.','Seppelliamo l’ambra dei leviatani uccisi sotto alberi di corallo. Odiamo i balenieri come si odia chi scava nelle tombe.','A chi si fida di noi insegniamo la lingua dei leviatani. Non è difficile: bisogna solo smettere di parlare.']},
  {g:'racconti',title:'Linea Zero',author:'Il capotreno',pages:['Il treno non ha binari. Corre tra le stelle con una coda di cometa e si ferma dove vuole, per novanta secondi, poi riparte.','Si sale con il biglietto, anche se la propria nave non ha il motore a salto. Si scende dove si è pagato. Quello che succede in mezzo non è affare di nessuno.','Una passeggera viaggia da trecento anni e non è mai scesa. Un bambino Vhel’Nur regala denti di leviatano. Nel vagone dei bagagli smarriti c’è sempre una valigia uguale alla tua.','Il capotreno non ha volto. Chiede il biglietto due volte. La seconda, controlla qualcosa che non è il biglietto.']}];
  const b=T[k%T.length];return {...b,m:b.g==='creature'?'eye':'quill',live:1}}
 function speciesBook(k){const SPS=(window.__levSpecies||[]).filter(s=>s.rare);if(!SPS.length)return null;const s=SPS[k%SPS.length],where=(window.__leviathans?window.__leviathans():[]).filter(l=>l.k===s.k).slice(0,3).map(l=>l.system);
  return {g:'creature',m:'eye',lev:1,live:1,title:'Specie misteriose: '+s.n,author:pickH(['Bestiario del Cartografo Cieco','Naturalisti di Kesh','Un baleniere pentito','Archivio dei Vhel’Nur'],k),pages:[
   s.n+'. '+s.char[0].toUpperCase()+s.char.slice(1)+'. Si nutre di '+s.diet+'. Può vivere '+s.life.toLocaleString('it-IT')+' anni.',
   'Comportamento: '+s.beh+'.','Ciclo della vita: '+s.cycle,'Amore: '+s.mate+'. Prole: '+s.prole+'.',
   s.lore+' '+(where.length?'Avvistamenti: '+where.join(', ')+'.':'Nessun avvistamento certo da queste parti.')]}}
 if(typeof window.fortressLoreBooks==='function'){const _fl=window.fortressLoreBooks;window.fortressLoreBooks=function(seed,count,skip){const out=_fl.apply(this,arguments);
  try{const seen=new Set(skip||[]),titles=new Set(out.map(b=>b.title)),extra=[];const COL=[[90,62,43],[43,74,90],[74,43,90],[58,90,43],[90,43,51]];
   for(let k=0;k<3;k++){const b=aboutYou(k+Math.abs(seed|0));if(b)extra.push(b)}for(let k=0;k<4;k++){const b=pendingBook(k);extra.push(b)}for(let k=0;k<6;k++){const b=speciesBook(k+Math.abs(seed|0)*5);if(b)extra.push(b)}
   let slot=3;for(const b of extra){if(!b||seen.has(b.title)||titles.has(b.title))continue;titles.add(b.title);b.col=Array.isArray(b.col)?b.col:COL[hs(b.title.length*7)%COL.length];b.lore=1;if(slot<out.length){out[slot]=b;slot+=3}else break}}catch(e){}
  return out}}

 window.__live={L,deed,rivals,talk,invite,party,bulletin,chatter,rumor,deform,radioMenu,aboutYou,speciesBook,pendingBook,rivalDay};
})();
