/* ═══ v6.5 · Regia delle storie: quello che succede si vede, nei luoghi veri del gioco ═══
   Le scene non sono più un pannello con un cielo finto: se sei nella Fortezza i personaggi sono lì in 3D (src/49,
   window.__fzStage), ti vengono incontro, parlano muovendo la bocca e la telecamera si gira verso chi parla; le scene
   ambientate a casa aprono la Fortezza da sole. Altrove i dialoghi scorrono sopra la mappa viva (sistema, battaglia,
   galassia) in un riquadro in basso, col volto animato. Le sfide nella Fortezza si giocano davvero: a ping pong contro
   Nara (o contro chi ti accompagna) al tavolo della galleria, a Neon Racer con Teo davanti al cabinato.
   La Storia 2 tiene il suo pannello (lingue aliene e traduttori). ═══ */
(function(){
 'use strict';
 if(typeof novelScene!=='function')return;
 const ST=()=>window.__fzStage;
 const fzOpen=()=>!!(window.fortressScene&&window.fortressScene());
 const fzIn=()=>fzOpen()&&ST()&&ST().inside();
 const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 const camp=()=>{try{return state.novel&&state.novel.campaign||'piega'}catch(e){return 'piega'}};
 const legacy=()=>camp()==='foresta';
 // chi parla da lontano (radio, ologramma, IA): non compare nella stanza
 const COMM=new Set(['ylem','fabbrica','ivo','velato','corvin','veth','altrove','padre','elia']);
 const present=(who,line)=>!(line&&line.via)&&who!=='diario'&&!COMM.has(who)&&typeof novelCast!=='undefined'&&!!novelCast[who];
 const css=document.createElement('style');css.textContent=`
.rg-box{position:fixed;left:8px;right:8px;bottom:12px;z-index:58;display:flex;gap:10px;align-items:flex-start;max-width:720px;margin:0 auto;padding:10px 12px;border:2px solid #4a7890;border-radius:12px;background:rgba(8,16,24,.9);color:#e8f2f8;font:14px/1.45 monospace;box-shadow:0 6px 24px #000a}
.rg-box.fz{position:absolute;border-color:#8a6a48;background:rgba(16,11,8,.88);color:#ffeedd;bottom:150px;z-index:6}
.rg-box .rg-av{flex:0 0 auto}.rg-box .rg-tx{flex:1;min-width:0}.rg-box b{display:block;color:#9fe0ff;margin-bottom:2px}.rg-box.fz b{color:#ffd9a8}
.rg-box .rg-where{font-size:11px;opacity:.7;margin-bottom:4px}.rg-box .rg-nar{font-style:italic;opacity:.92}
.rg-box .rg-btn{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.rg-box button{padding:7px 12px;border:1px solid #6a8aa0;border-radius:8px;background:#163042;color:#fff;font:13px monospace;cursor:pointer}
.rg-box.fz button{border-color:#8a6a48;background:#2a1d14}.rg-box .rg-opt{display:block;width:100%;text-align:left;margin-top:5px}
#fzHangar .rg-box,#dx .rg-box{bottom:auto;top:52px}#dx .rg-box{z-index:30}
#fortress.reading .rg-box,#fortress.photo .rg-box{display:none}`;document.head.appendChild(css);
 let box=null;
 const hgOn=()=>{try{return !!(window.__hangarStage&&window.__hangarStage.active()&&document.querySelector('#fzHangar.on'))}catch(e){return false}};
 function getBox(fz){
  const dx=window.__dxStage&&window.__dxStage.active(),hg=!dx&&hgOn();if(hg||dx)fz=true;
  const host=dx?window.__dxStage.host():hg?document.getElementById('fzHangar'):fz?document.getElementById('fortress'):document.body;
  if(!box||box.parentNode!==host||box.classList.contains('fz')!==!!fz){if(box)box.remove();box=document.createElement('div');box.className='rg-box'+(fz?' fz':'');host.appendChild(box)}
  box.style.display='flex';return box;
 }
 function hideBox(){if(box)box.style.display='none'}
 function where(){
  try{if(fzOpen()){const S=window.fortressScene();return '📍 Fortezza della solitudine · '+(S.env?.planet||'')}
   if(typeof battle!=='undefined'&&battle&&!battle.result)return '⚔ In battaglia';
   const sys=systems[state.system];return '📍 '+(sys?sys.name:'')+(state.mode==='galaxy'?' · mappa galattica':'')}catch(e){return ''}
 }
 const dur=t=>Math.min(9,1.2+String(t).length*.055);
 // ───── dove si recita ogni scena (luoghi veri del gioco) e chi è presente ─────
 // [luogo, presenti]: 'fortress' = Fortezza 3D, 'hangar' = hangar sotto la montagna, 'citadel' = hangar della Cittadella,
 // 'board' = a bordo (abbordaggio in prima persona). Le altre scene scorrono sopra la mappa viva.
 const H_=(...c)=>['hangar',c],F_=(...c)=>['fortress',c],C_=(...c)=>['citadel',c],B_=(...c)=>['board',c];
 const STAGES={
  figlio:{1:{intro:H_('teo'),outro:H_('teo')},2:{intro:H_('teo'),outro:F_('jun','teo')},3:{intro:F_('teo'),outro:H_('sela','teo')},
   4:{intro:C_('corvin','teoc','sela'),outro:H_('teoc')},5:{intro:C_('corvin','teoc'),outro:H_('teoc')},
   10:{after:{0:B_('velato','altrove','teoc')},outro:B_('altrove','teoc')},11:{intro:H_(),after:{1:H_('teoc','altrove')},outro:H_('teoc','altrove')},
   epi:{ritorno:F_('teoc'),trono:C_('teoc'),anello:F_()}},
  seme:{0:{outro:F_('nara')},1:{intro:F_('nara'),after:{0:H_('nara')},outro:H_('nara')},2:{intro:H_('nara'),after:{0:B_('nara')},outro:H_('nara')},
   3:{intro:H_('nara'),after:{0:B_('nara')},outro:F_('nara')},4:{intro:F_(),outro:H_('nara')},
   5:{intro:H_('nara'),outro:F_('nara','lira')},6:{intro:F_('nara'),outro:F_('nara')},7:{after:{2:B_('nara')},outro:B_('nara')},
   8:{intro:F_('nara'),outro:C_('corvin','nara')},9:{intro:F_('nara'),outro:H_('nara')},10:{intro:H_('nara'),after:{0:B_('veth','nara')},outro:B_('nara','veth')},
   epi:{any:F_('nara')}}
 };
 function specFor(lines,heading){
  try{const n=state.novel,T=STAGES[camp()];if(!T)return null;
   if(heading==='Epilogo'){const e=T.epi||{};return e[n.ending]||e.any||null}
   const c=novelChapters[n.ch],S=T[n.ch];if(!c||!S)return null;const f=lines&&lines[0];
   if(c.intro&&c.intro[0]===f)return S.intro||null;
   if(c.outro&&c.outro[0]===f)return S.outro||null;
   if(c.choice&&c.choice.options.some(o=>o.reply&&o.reply[0]===f))return S.outro||null;
   const i=c.steps.findIndex(st=>st.after&&st.after[0]===f);if(i>=0&&S.after)return S.after[i]||null;
  }catch(e){}return null;
 }
 const dxOn=()=>!!(window.__dxStage&&window.__dxStage.active());
 function place(){return dxOn()?'board':hgOn()?'hangar':fzIn()?'fortress':fzOpen()?'fortress-out':'map'}
 // il set aperto dalla regia si richiude a fine scena (se nessuna scena successiva lo usa)
 let V=null,closeT=0;
 function holdVenue(){clearTimeout(closeT)}
 function releaseVenue(){clearTimeout(closeT);closeT=setTimeout(()=>{if(!V||novelSceneRun||(box&&box.dataset.run==='choice'&&box.style.display!=='none'))return;
  try{if(V.kind==='hangar'||V.kind==='citadel')window.__hangarStage.closeVenue();
   else if(V.kind==='fortress'&&V.opened){const st=curStep();if(!st||!['fortress','party','arcade','hangar','launch'].includes(st.type))window.closeFortress&&window.closeFortress()}}catch(e){}V=null},900)}
 function openVenue(spec,cb){
  const kind=spec[0];holdVenue();
  if(kind==='board'){cb();return}
  if(kind==='hangar'&&hgOn()&&!window.__hangarStage.isVenue()){setTimeout(cb,50);return}
  if(kind==='hangar'||kind==='citadel'){if(!(V&&V.kind===kind&&window.__hangarStage.isVenue()&&window.__hangarStage.theme()===(kind==='citadel'?'citadel':'home'))){try{window.__hangarStage.venue(kind==='citadel'?'citadel':'home')}catch(e){}V={kind}}setTimeout(cb,250);return}
  if(kind==='fortress'){try{if(window.__hangarStage&&(window.__hangarStage.isVenue()||hgOn()))window.__hangarStage.closeAny()}catch(e){}
   if(fzOpen()&&!window.fortressScene()?.modules){ST().enter();if(!V||V.kind!=='fortress')V={kind,opened:false};cb();return}
   try{window.openHomeFortress&&window.openHomeFortress()}catch(e){}V={kind,opened:true};setTimeout(()=>{try{ST().enter()}catch(e){}cb()},700);return}
  cb();
 }
 // presenti all'inizio della scena: entrano tutti insieme, a ventaglio davanti a te
 function castAll(run){
  const spec=run.spec;if(!spec||!spec[1])return;const pl=place(),who=spec[1].filter(k=>!(k==='altrove'&&spec[1].includes('velato')));
  if(pl==='fortress')try{const S=window.fortressScene&&window.fortressScene();for(const q of (S&&S.people)||[]){const id=String(q.id);if(id.startsWith('st:')&&!who.includes(id.slice(3)))ST().remove(id.slice(3))}}catch(e){}
  for(const k of who){try{if(pl==='hangar')window.__hangarStage.actor(k,{});else if(pl==='fortress')cast(k);else if(pl==='board')window.__dxStage.actor(k)}catch(e){}}
 }
 function cast(who){const S=window.fortressScene();if(!S)return null;let p=ST().find(who);if(p)return p;
  const n=(S.people||[]).filter(q=>String(q.id).startsWith('st:')).length,side=[0,-.55,.55,-.95,.95][n%5];
  p=ST().actor(who,{side,dist:1.4+(n%2)*.25});return p}
 function isPresent(run,line){if(line.via||line.who==='diario')return false;const sp=run.spec;if(sp&&sp[1])return sp[1].includes(line.who)||(dxOn()&&!!(window.__dxStage.actor&&false));return present(line.who,line)}
 function speak(line,m){try{stopVoiceBroadcast()}catch(e){}try{if(!playNovelVoice(line,m)&&line.who!=='diario')speakCrew(line.text,m,false,false)}catch(e){}}
 function endRun(run){if(novelSceneRun!==run)return;novelSceneRun=null;hideBox();try{stopVoiceBroadcast();stopNovelVoice()}catch(e){}releaseVenue();try{run.done&&run.done()}catch(e){console.error(e)}}
 function show(run){
  if(novelSceneRun!==run){hideBox();return}
  const line=run.lines[run.i],m=novelMember(line.who),last=run.i>=run.lines.length-1,pl=place(),fz=pl!=='map';
  // v6.13: ciò che il testo racconta succede davvero — il gigante passa lungo le vetrate guardando la roccia
  if((line.cue==='giant'||/ombra enorme[^.]*\. Il gigante/.test(line.text))&&!run['giant'+run.i]){run['giant'+run.i]=1;try{if(pl==='fortress'||pl==='fortress-out')window.__fzGiantStory&&window.__fzGiantStory('n')}catch(e){}}
  if(isPresent(run,line)||(pl==='board'&&run.spec==null&&present(line.who,line))){try{const d=dur(line.text);
   if(pl==='hangar'){const HS=window.__hangarStage;HS.actor(line.who,line.pose==='lie'?{lie:true,xf:.5}:{});HS.talk(line.who,d)}
   else if(pl==='fortress'){cast(line.who);ST().lookAt(line.who);ST().talk(line.who,d)}
   else if(pl==='board'){const D=window.__dxStage;if(line.who==='altrove'&&((run.spec||[])[1]||[]).includes('velato'))D.swap('velato','altrove');D.actor(line.who);D.face(line.who);D.talk(line.who,d)}}catch(e){}}
  const b=getBox(fz),nar=line.who==='diario',comm=!isPresent(run,line)&&!nar;b.dataset.owner=run.id;b.dataset.run='';
  let av='';try{av=nar&&fz?'':talkingAvatar(crewPortrait(m),m,true,'',fz?54:64)}catch(e){}
  b.innerHTML='<div class="rg-av">'+av+'</div><div class="rg-tx">'+(run.i===0&&run.heading?'<div class="rg-where">'+esc(run.heading)+'</div>':'')+(run.i===0?'<div class="rg-where">'+esc(where())+'</div>':'')+
   '<b>'+(comm&&fz?'📡 ':'')+esc(nar?(fz?'Tu':m.name):m.name)+'</b><div class="'+(nar?'rg-nar':'')+'">'+esc(line.text)+'</div><div class="rg-btn"></div></div>';
  const bt=b.querySelector('.rg-btn');
  const mk=(t,fn)=>{const e=document.createElement('button');e.textContent=t;e.onclick=ev=>{ev.stopPropagation();fn()};bt.appendChild(e)};
  mk(last?'Continua ▸':'▸ '+(run.i+1)+'/'+run.lines.length,()=>{if(novelSceneRun!==run)return;if(!last){run.i++;show(run)}else endRun(run)});
  if(!last&&run.lines.length>1)mk('Salta la scena',()=>endRun(run));
  speak(line,m);
 }
 // le scene che cominciano a casa aprono la Fortezza
 function wantsHome(){try{const n=state.novel,c=novelChapters[n.ch];return n.phase==='intro'&&['fortress','party','arcade'].includes(c?.steps?.[0]?.type)}catch(e){return false}}
 const _scene=novelScene;
 novelScene=function(lines,done,mood,heading){
  if(legacy()||!lines||!lines.length)return _scene.apply(this,arguments);
  const run={id:String(Math.random()),lines,done,mood:mood||'solaria',heading:heading||'',i:0,rg:true,spec:specFor(lines,heading)};novelSceneRun=run;holdVenue();
  try{if(typeof close==='function')close()}catch(e){}
  let spec=run.spec;if(!spec&&wantsHome())spec=run.spec=['fortress',null];
  if(spec&&spec[0]==='board'&&!dxOn())run.spec=spec=null;
  const go=()=>{castAll(run);show(run)};
  if(spec)openVenue(spec,go);else{try{const st=curStep();if(window.__hangarStage&&(window.__hangarStage.isVenue()||(hgOn()&&!(st&&['hangar','launch'].includes(st.type)))))window.__hangarStage.closeAny()}catch(e){}if(V){try{if(V.kind==='hangar'||V.kind==='citadel')window.__hangarStage.closeVenue();else if(V.kind==='fortress'&&V.opened){const st=curStep();if(!st||!['fortress','party','arcade','hangar','launch'].includes(st.type))window.closeFortress&&window.closeFortress()}}catch(e){}V=null}show(run)}
  const watch=setInterval(()=>{if(novelSceneRun!==run){clearInterval(watch);if(box&&box.dataset.run!=='choice'&&box.dataset.owner===run.id)hideBox()}},400);
 };
 // la scelta di fine capitolo, nello stesso riquadro
 const _choice=novelChoice;
 novelChoice=function(){
  try{
   if(legacy())return _choice.apply(this,arguments);
   const n=state.novel,c=novelChapters[n.ch];if(!c||!c.choice)return _choice.apply(this,arguments);
   if(c.choice.options.some(o=>o.cost||o.need))return _choice.apply(this,arguments);
   try{if(typeof close==='function')close()}catch(e){}
   holdVenue();const b=getBox(place()!=='map');b.dataset.run='choice';
   b.innerHTML='<div class="rg-tx"><div class="rg-where">'+esc(c.title)+'</div><b>'+esc(c.choice.prompt)+'</b><div class="rg-btn" style="display:block"></div></div>';
   const bt=b.querySelector('.rg-btn');
   c.choice.options.forEach((o,i)=>{const e=document.createElement('button');e.className='rg-opt';e.textContent=o.label+(o.trait&&typeof novelTraits!=='undefined'?' · '+novelTraits[o.trait]+' +1':'');e.onclick=ev=>{ev.stopPropagation();b.dataset.run='';hideBox();novelPick(i)};bt.appendChild(e)});
  }catch(e){console.error(e);return _choice.apply(this,arguments)}
 };
 // ───── sfide nella Fortezza con chi ti accompagna ─────
 function curStep(){try{const n=state.novel;if(!n||n.phase!=='play')return null;return novelChapters[n.ch].steps[n.step]}catch(e){return null}}
 const partnerOf=st=>st&&(st.partner||(camp()==='seme'?'nara':camp()==='figlio'?'teo':null));
 const _arc=window.__fzArcade;
 window.__fzArcade=function(g){
  const st=curStep();
  if(st&&st.type==='arcade'&&(st.g??3)===g&&partnerOf(st)&&fzOpen()&&ST()){
   if(window.fortressScene()?.modules&&!window.openHomeFortress?.())return _arc?.apply(this,arguments);
   ST().enter();const who=partnerOf(st);
   if(g===3){
    const go=()=>{try{const p=cast(who);ST().talk(who,2.5,camp()==='seme'?'Al tavolo, comandante!':'Andiamo!')}catch(e){}
     const T=ST().spots().pong,door=ST().spots().door;try{const p=ST().find(who);if(p&&p.x>door[0])ST().walk(who,[[door[0]+.4,door[1]],[door[0]-.5,door[1]],[T.x+.2,T.z0-.45]],{yaw:0,act:'pong'})}catch(e){}
     setTimeout(()=>ST().pong(who,{to:5,quips:{win:camp()==='seme'?'Ah! Te l’avevo detto.':'Ho vinto io!',lose:camp()==='seme'?'Va bene, va bene. Rivincita un’altra volta.':'Uffa. Rivincita!'}},()=>{}),1200)};
    // niente volo attraverso i muri: si entra direttamente nella galleria, accanto al tavolo
    const S=window.fortressScene();if(S.level!==0||S.cam.x>-3.6){ST().camTo({x:-4.4,z:1.95,yaw:Math.PI,pitch:-.15,lvl:0});S.level=0;S.cam.y=1.62;S.cam.x=-4.4;S.cam.z=1.95;S.cam.yaw=Math.PI}go();
    return;
   }
   // cabinato: chi ti accompagna gioca davvero, tu guardi accanto a lui
   const A=ST().spots().arcade[g]||ST().spots().arcade[0];
   ST().camTo({x:A.x+.95,z:A.z+.55,yaw:-Math.PI/2-.55,pitch:-.12,lvl:1},()=>{
    const p=ST().actor(who,{lvl:1,x:A.x+.4,z:A.z+.9});if(p){ST().walk(who,[[A.x,A.z]],{yaw:-Math.PI/2,pose:'arcade',act:'play'})}
    const L=['Guarda, guarda!','Curva… curva!','Sì! Sorpasso!','Dai, dai, dai…','Record!'];let k=0;
    const tick=setInterval(()=>{if(!fzOpen()){clearInterval(tick);return}ST().talk(who,2,L[k]);k++;if(k>=L.length){clearInterval(tick);try{state.arcadePlays=state.arcadePlays||{};state.arcadePlays[g]=(state.arcadePlays[g]||0)+1}catch(e){}ST().pose(who,{pose:'stand',act:'talk'})}},2600);
   });
   return;
  }
  return _arc&&_arc.apply(this,arguments);
 };
 window.__regia={show:()=>box,present,COMM};
})();
