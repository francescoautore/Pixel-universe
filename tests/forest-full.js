()=>{
 const assert=(ok,t)=>{if(!ok)throw Error(t)};
 const click=(pattern,root=panel)=>{const b=[...root.querySelectorAll('button')].find(b=>!b.disabled&&pattern.test(b.textContent));assert(b,'Pulsante '+pattern);b.click()};
 const scenes=()=>{for(let i=0;novelSceneRun&&i<16;i++)click(/Salta la scena|Continua|▸/);assert(!novelSceneRun,'Scena bloccata')};
 const G=window.__globe, passed={};
 save=()=>true;
 window.__setInherit(false);beginNew('foresta');scenes();state.credits=650;state.drillOwned=true;
 for(let ch=0;ch<novelChapters.length;ch++){
  const chapter=novelChapters[ch],n=state.novel;
  assert(n.ch===ch,chapter.title);
  for(let i=0;i<chapter.steps.length;i++){
   const st=chapter.steps[i],name=(ch+1)+'.'+(i+1)+' '+st.type;
   assert(n.phase==='play'&&n.step===i,name+' stato iniziale');
   switch(st.type){
    case 'mine':secretProgress('mining',st.n);break;
    case 'earn':state.credits=n.base.credits+st.n;break;
    case 'wealth':state.credits=Math.max(state.credits,st.n);break;
    case 'jumpShip':if(!shipCanJump(state.ships[0])||shipTypes[state.ships[0].type].starter){
     const newShip=addFleetShip(modelIndex('Esplorazione',0));switchShip(state.ships.indexOf(newShip));close();
    }break;
    case 'discover':for(const system of systems){if(state.discovered.length>=n.need)break;if(!state.discovered.includes(system.id))discoverSystem(system.id,1)}break;
    case 'system':case 'point':case 'deliver':case 'battle':case 'wins':{
     const t=n.target;assert(t&&systems[t.system],name+' destinazione');
     if(st.target==='same')assert(n.lastTestTarget==null||t.system===n.lastTestTarget,name+' destinazione precedente');
     if(st.type==='battle'||st.type==='point'||st.type==='wins')assert(Number.isFinite(t.pos?.x)&&Number.isFinite(t.pos?.y),name+' segnale');
     if(st.type==='deliver'){assert(systems[t.system].planets.some(p=>!p.gone),name+' nessun mondo disponibile');state.cargo[st.good]=st.n}
     state.system=t.system;state.mode='system';
     if(t.pos){state.x=t.pos.x;state.y=t.pos.y}
     if(st.type==='battle'||st.type==='wins'){
      close();novelTick();assert(battle?.kind==='novel'&&!battle.result,name+' battaglia avviata');
      if(!Object.hasOwn(passed,'battle')&&st.type==='battle'){
       finishBattle('defeat');dismissBattle();state.playtime+=9001;close();state.x=t.pos.x;state.y=t.pos.y;novelTick();
       assert(battle?.kind==='novel'&&!battle.result,name+' nuovo tentativo dopo sconfitta');
      }
      finishBattle('victory');dismissBattle();
     }
     break;
    }
    case 'aid':secretProgress('aid',1);break;
    case 'fleet':while(state.ships.length<st.n)addFleetShip(modelIndex('Commercio',0));break;
    case 'planets':for(const p of activePlanets(systems[0])){if(state.owned.length>=st.n)break;const key='0:'+p.id;if(!state.owned.includes(key))state.owned.push(key)}break;
    case 'decode':novelPanel();panel.querySelectorAll('.decode-box .novel-choices button')[st.answer].click();break;
    case 'gate':novelPanel();click(/Apri il varco verso/);assert(G.galaxyOpen(2),'varco reale');break;
    case 'cross':G.intergalacticMenu();click(/Attraversa/);assert(G.galaxyCrossed(2),'attraversamento reale');break;
    case 'listen':{
     const home=systems.find(s=>s.race===st.race);assert(home,'specie '+st.race);state.system=home.id;
     for(let attempt=0;attempt<3&&!G.dgState().races[st.race].revealed;attempt++){state.day++;G.listenSilence()}
     break;
    }
    case 'truce':{
     const previous=Math.random;Math.random=()=>.01;
     G.intergalacticMenu();
     const card=[...panel.querySelectorAll('.dark-race')].find(el=>el.textContent.includes(G.raceOf(st.race).faction));
     assert(card,name+' contatto raggiungibile');click(/Minaccia/,card);Math.random=previous;break;
    }
    default:throw Error('Tipo non verificato '+st.type);
   }
   if(n.target&&st.target!=='same')n.lastTestTarget=n.target.system;
   novelTick();
   assert(n.step===i+1,name+' non avanza | '+JSON.stringify([novelProgressSafe(n),state.owned.length,n.target]));
   passed[st.type]=(passed[st.type]||0)+1;
  }
  assert(n.phase==='outro',chapter.title+' nessuna scena finale');scenes();
  if(chapter.choice){click(/^.*$/,panel.querySelector('.novel-choices'));scenes()}
  assert(n.diary.some(x=>x.ch===ch),chapter.title+' nessuna voce nel diario');
  if(ch<novelChapters.length-1){novelMissions();click(/Capitolo successivo/);scenes()}
 }
 assert(state.novel.done&&state.gameMode==='sandbox','finale');
 return {chapters:novelChapters.length,objectives:Object.values(passed).reduce((a,b)=>a+b,0),passed,ending:state.novel.ending};
 function novelProgressSafe(n){return n.phase==='play'?novelProgress():null}
}
