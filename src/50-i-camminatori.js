
/* ═══ v5.7 · I Camminatori: amici della pace, custodi dell'equilibrio.
   Nessun nuovo menu: parlano quando vogliono o quando li tocchi, con un linguaggio a tessere.
   Leggono lo stato del gioco e sanno cosa andrebbe fatto. Più sei pacifico, più aiutano; meno lo sei, più tacciono. ═══ */
(function(){
 const W0=()=>state.walker;
 const here=()=>{const w=W0();return !!w&&w.phase==='visit'&&w.sys===state.system};
 const G=()=>window.__globe||{};
 const pick=(arr,seed)=>arr[Math.abs(Math.floor(seed))%arr.length];
 let rngSeed=Date.now()%9973;const rnd=()=>{rngSeed=(rngSeed*16807)%2147483647;return rngSeed/2147483647};
 /* ── registro delle azioni: le battaglie di difesa non pesano, le aggressioni sì ── */
 const ledger=()=>state.peaceLedger??={harm:0,mercy:0};
 if(typeof finishBattle==='function'){const _f=finishBattle;finishBattle=function(outcome){const b=battle;try{if(b&&outcome==='victory'){const L=ledger();
  if(b.kind==='orbital')L.harm+=6;else if(b.kind==='contact')L.harm+=2;else if(['pirate','novel','frontierDefense','base'].includes(b.kind))L.mercy+=.5}}catch(e){}return _f.apply(this,arguments)}}
 /* ── quanto sei pacifico (0..100), calcolato dai dati della partita ── */
 function peace(){
  try{
   const L=ledger(),e=typeof expansion==='function'?expansion():{counts:{}},w=W0(),d=G().dgState?.();
   const bioMine=Object.values(state.bioWar||{}).filter(r=>r&&r.source==='player').length;
   const conquests=Object.keys(state.orbitalWins||{}).length,occup=Object.keys(state.occupations||{}).length;
   let p=55+Math.min(18,(e.counts?.aid||0)*2)+Math.min(16,(state.novel?.traits?.compassione||0)*3)+Math.min(10,(w?.reson||0)*.12)+Math.min(8,L.mercy*.4)
    -Math.min(30,(state.wanted||0)*1.5)-conquests*5-occup*3-bioMine*14-(d?.broadcasts||0)*14-L.harm*1.2
    -(w?.scornedUntil>state.day?40:0);
   return Math.max(0,Math.min(100,Math.round(p)));
  }catch(e){return 55}
 }
 window.walkerPeace=peace;
 window.walkerDim=()=>{const p=peace();return p<30?.5:p<50?.2:0};
 /* ── ciò che vedono: preoccupazioni ordinate per gravità ── */
 function concerns(){
  const out=[],sysName=i=>systems[i]?.name||'un sistema lontano',d=G().dgState?.();
  try{ // colpi nel buio in arrivo
   if(d?.strikes?.length){for(const st of d.strikes){const own=state.owned.find(k=>+k.split(':')[0]===st.system);const days=Math.max(0,st.day-state.day);
    out.push({k:'strike',sev:own?100:70,sys:st.system,days,own,txt:{obs:['Tra '+days+' giorni una lama del buio cadrà su '+sysName(st.system)+'.','Qualcuno nel buio ha preso la mira: '+sysName(st.system)+', fra '+days+' giorni.'],
     rec:own?['Se puoi, sposta la tua gente. Se non puoi, chiedimi di vegliare.','Non rispondere colpendo: nasconditi, poi ricostruisci.']:['Non è tuo, ma è vivo. Avvisa chi ci abita, se puoi.']}})}}
   if(d&&typeof inDark==='function'?inDark():false){}
   if(d&&d.exposure>55&&typeof isDarkSystem==='function'&&isDarkSystem(state.system))out.push({k:'exposure',sev:85,txt:{obs:['La tua voce nel buio è alta: '+Math.round(d.exposure)+' su cento.','Qui ogni motore acceso è un grido. Il tuo grida forte.'],rec:['Spegni ciò che non serve. Ascolta prima di parlare.','Attiva il silenzio e lascia che il buio si dimentichi di te.']}});
  }catch(e){}
  try{ // epidemie sui tuoi mondi
   for(const [k,r] of Object.entries(state.bioWar||{})){if(!r)continue;const [si,pi]=k.split(':').map(Number),p=systems[si]?.planets?.[pi];if(!p)continue;
    if(state.owned.includes(k)&&r.source!=='player')out.push({k:'bio',sev:90,txt:{obs:['Su '+p.name+' qualcosa di piccolo divora i tuoi.','Un morbo cammina su '+p.name+', e non l’hai portato tu.'],rec:['Prepara il controceppo nel laboratorio biologico, prima che arrivi alle città.','Isola le città, poi cura. La fretta qui è misericordia.']}});
    if(r.source==='player')out.push({k:'bioMine',sev:95,txt:{obs:['Su '+p.name+' hai liberato una morte che non sa fermarsi.'],rec:['Richiamala. Il controceppo esiste: usalo, e lascia che quel mondo respiri.']}})}
  }catch(e){}
  try{ // le tue mani
   const p=peace();if(p<45)out.push({k:'hands',sev:80,txt:{obs:['Le tue mani pesano più delle tue navi.','Hai posato troppe ultime tessere per prime.'],rec:['Soccorri qualcuno che non può pagarti.','Restituisci ciò che hai preso. L’equilibrio ha buona memoria.']}});
   if((state.wanted||0)>0)out.push({k:'wanted',sev:50,txt:{obs:['Ti cercano: '+state.wanted+' segni sul tuo nome.'],rec:['Smetti di prendere ciò che non è tuo, e il nome tornerà leggero.']}});
  }catch(e){}
  try{ // i malvagi: il più aggressivo tra chi fa guerra
   const rel=expansion().relations;let worst=null;
   civs.forEach((c,i)=>{if(!c||c.frontierKey==='eclisse')return;const foes=factionsAtWar(i,rel);if(!foes.length)return;const score=(c.aggression||0)+foes.length*12;if(!worst||score>worst.score)worst={i,c,foes,score}});
   if(worst&&(worst.c.aggression||0)>55){const v=civs[worst.foes[0]];out.push({k:'evil',sev:60,txt:{obs:[''+worst.c.name+' affila coltelli contro '+(v?.name||'i più deboli')+'.','In '+worst.c.name+' c’è chi ha fame di mondi altrui.'],rec:['Rafforza '+(v?.name||'chi subisce')+' con il commercio e i trattati: un popolo sazio non si spezza.','Non essere la lama di '+worst.c.name+'. Se toccano i tuoi, sii lo scudo, e fermati lì.']}})}
  }catch(e){}
  try{ // nidi di predoni vicini
   const near=pirateBases().filter(b=>!b.defeated&&b.threat>55).map(b=>({b,d:Math.hypot(systems[b.system].x-systems[state.system].x,systems[b.system].y-systems[state.system].y)})).sort((a,b)=>a.d-b.d)[0];
   if(near&&near.d<900)out.push({k:'pirates',sev:55,sys:near.b.system,txt:{obs:['A '+sysName(near.b.system)+' un nido di predoni ingrassa: minaccia '+near.b.threat+'.'],rec:['Proteggi le rotte dei mercanti. Se devi colpire il nido, colpisci quello, non chi ci abita intorno.']}});
  }catch(e){}
  try{ // il filo della storia
   if(typeof novelActive==='function'&&novelActive()&&state.novel.phase==='play'){const lab=novelStepLabel();if(lab)out.push({k:'story',sev:45,txt:{obs:['Il tuo filo passa da qui: '+lab.replace(/^📖\s*/,'')+'.'],rec:['Non correre. Ma non fermarti.','Ogni passo giusto pesa più di cento passi veloci.']}})}
  }catch(e){}
  try{ // relitti non recuperati
   if(state.wreckFields?.[state.system])out.push({k:'wrecks',sev:12,txt:{obs:['Qui galleggia ciò che resta di uno scontro.'],rec:['Raccogli ciò che serve ai vivi. Lascia in pace il resto.']}});
  }catch(e){}
  if(!out.length)out.push({k:'calm',sev:0,txt:{obs:['Oggi nulla trema.','Il disegno regge, per ora.'],rec:['Usa la quiete per costruire, non per accumulare.','Guarda le stelle: anche loro, a volte, si riposano.']}});
  return out.sort((a,b)=>b.sev-a.sev);
 }
 window.walkerConcerns=concerns;
 /* ── linguaggio a tessere ── */
 const OPEN={alta:['Ascolta.','Ho camminato fin qui per te.','Il filo ha tremato, e ti ho trovato.','Una tessera manca.','Siediti nella luce un momento.'],
  media:['Una tessera.','Guarda dove guardo io.','Il vuoto mi ha portato questo.'],bassa:['…','Poco.']};
 const CLOSE={alta:['La pace è la luce che non si spende.','La lama è l’ultima tessera: tienila in fondo al sacchetto.','L’equilibrio non chiede vincitori.','Chi protegge senza odiare cammina con noi.'],
  media:['Il disegno si chiude piano.','Prima la parola.'],bassa:['']};
 function compose(c,p,n){
  const lvl=p>=70?'alta':p>=45?'media':'bassa',s=rnd()*1000+n*7;
  const parts=[pick(OPEN[lvl],s),pick(c.txt.obs,s+3)];
  if(p>=40)parts.push(pick(c.txt.rec,s+5));
  if(p>=60&&rnd()<.6)parts.push(pick(CLOSE[lvl],s+9));
  return parts.filter(Boolean).join(' ');
 }
 /* ── aiuto concreto, solo a chi è in pace ── */
 function help(c){
  const w=W0();if(!w)return '';
  if((w.aidDay||-99)+6>state.day)return '';
  const d=G().dgState?.();let msg='';
  if(c.k==='strike'&&c.own&&d){d.protected??=[];if(!d.protected.includes(c.own)){d.protected.push(c.own);msg='Mi metterò io tra la lama e quel mondo.'}}
  else if(c.k==='exposure'&&d){d.exposure=Math.max(0,d.exposure-25);msg='Ho steso le ali sulla tua scia: per un po’ il buio ti sentirà meno.'}
  else if(c.k==='pirates'&&c.sys!=null){if(!state.discovered.includes(c.sys))state.discovered.push(c.sys);msg='Ora sai dove si trova il nido. Fanne buon uso.'}
  else{w.reson=Math.min(100,(w.reson||0)+6);msg=''}
  if(msg){w.aidDay=state.day;log('✧ Il Camminatore ti ha aiutato: '+msg);try{save(0,false)}catch(e){}}
  return msg;
 }
 /* ── fumetto sotto la colomba, leggermente trasparente ── */
 let bubble=null,lastSpoke=performance.now(),idx=0;
 // v6.1 · parla solo quando lo tocchi: si apre una finestrella con la sua figura nella luce e le parole sotto
 const pcss=document.createElement('style');pcss.textContent=`#walkerPop{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(300px,86vw);z-index:90;display:none;background:rgba(8,10,24,.92);border:1px solid rgba(255,236,190,.45);border-radius:14px;padding:10px 12px 12px;color:#fff3d6;font:13px/1.45 monospace;text-align:center;box-shadow:0 0 40px rgba(255,240,200,.18)}
#walkerPop.on{display:block}#walkerPop canvas{display:block;margin:0 auto 6px;width:200px;height:200px}#walkerPop p{margin:0 0 10px}#walkerPop .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}`;document.head.appendChild(pcss);
 const pop=document.createElement('div');pop.id='walkerPop';pop.innerHTML='<canvas width="400" height="400"></canvas><p></p><div class="row"></div>';document.body.appendChild(pop);
 let popRaf=0;
 function anim(){const cv=pop.querySelector('canvas'),c=cv.getContext('2d'),t=performance.now()/1000;c.clearRect(0,0,400,400);c.fillStyle='#05060f';c.fillRect(0,0,400,400);
  try{if(window.walkerArt)window.walkerArt(c,200,350,260,t);else if(window.drawWalkerFigure){c.save();c.filter='blur(7px)';c.globalAlpha=.75;window.drawWalkerFigure(c,200,350,260,t,1,{cone:false});c.restore()}}catch(e){}
  if(pop.classList.contains('on'))popRaf=requestAnimationFrame(anim)}
 function say(text){
  pop.querySelector('p').textContent=text;const row=pop.querySelector('.row');row.innerHTML='';
  const b=(lab,fn)=>{const x=document.createElement('button');x.textContent=lab;x.onclick=e=>{e.stopPropagation();fn()};row.appendChild(x)};
  b('Ascolta ancora',()=>speak(true));if(window.walkerMenu)b('Altro',()=>{closePop();window.walkerMenu()});b('Chiudi',closePop);
  pop.classList.add('on');cancelAnimationFrame(popRaf);popRaf=requestAnimationFrame(anim);lastSpoke=performance.now();
 }
 function closePop(){pop.classList.remove('on');cancelAnimationFrame(popRaf)}
 function speak(byClick){
  const w=W0();if(!w)return;
  const p=peace(),list=concerns();
  if(p<30){if(byClick)say('(La luce si volge altrove. Silenzio.)');return}
  const c=byClick?list[idx++%Math.min(list.length,3)]:list[0];
  let text=compose(c,p,idx);
  if(byClick&&p>=70){const h=help(c);if(h)text+=' '+h}
  if(byClick)w.reson=Math.min(100,(w.reson||0)+1);
  say(text);
 }
 // v6.1 · non parla più di sua iniziativa: solo se lo tocchi
 // tocco sulla colomba: intercetta prima della mappa
 const C=document.getElementById('game');
 let tap=null;
 const onSprite=e=>{const s=window.__walkerScreen;if(!s||performance.now()-s.at>1500||!C)return false;const r=C.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;
  if(s.mode==='system'&&!(state.mode==='system'&&here()))return false;if(s.mode==='galaxy'&&state.mode!=='galaxy')return false;return Math.hypot(x-s.x,y-s.y)<s.r};
 window.addEventListener('pointerdown',e=>{if(e.target!==C||!onSprite(e))return;e.stopPropagation();tap={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()}},true);
 for(const ev of ['pointermove','pointerup','pointercancel'])window.addEventListener(ev,e=>{if(!tap||e.pointerId!==tap.id)return;e.stopPropagation();
  if(ev==='pointerup'){if(performance.now()-tap.t<600&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<14){if(!pop.classList.contains('on'))speak(true)}tap=null}
  else if(ev==='pointercancel')tap=null},true);
 function wrap(c,text,maxW){const words=text.split(' '),lines=[];let line='';for(const w of words){const t=line?line+' '+w:w;if(c.measureText(t).width>maxW&&line){lines.push(line);line=w}else line=t}if(line)lines.push(line);return lines}
 const _draw=draw;
 draw=function(){
  const r=_draw.apply(this,arguments);
  try{
   if(!bubble)return r;const now=performance.now();if(now>bubble.until){bubble=null;return r}
   const s=window.__walkerScreen;if(!s||now-s.at>1500)return r;
   const fade=Math.min(1,(bubble.until-now)/800,(now-bubble.born)/300);
   ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
   ctx.font='11px monospace';const maxW=Math.min(250,W-30),lines=wrap(ctx,bubble.text,maxW),lh=14,bw=Math.max(...lines.map(l=>ctx.measureText(l).width))+16,bh=lines.length*lh+10;
   let bx=Math.max(8,Math.min(W-bw-8,s.x-bw/2)),by=s.y+s.r+6;if(by+bh>H-8)by=Math.max(8,s.y-s.r-bh-6);
   ctx.globalAlpha=.78*fade;ctx.fillStyle='rgba(12,14,30,.82)';ctx.strokeStyle='rgba(255,236,190,.55)';ctx.lineWidth=1;
   ctx.beginPath();ctx.roundRect?ctx.roundRect(bx,by,bw,bh,6):ctx.rect(bx,by,bw,bh);ctx.fill();ctx.stroke();
   ctx.fillStyle='#fff3d6';ctx.textAlign='left';ctx.textBaseline='top';lines.forEach((l,i)=>ctx.fillText(l,bx+8,by+5+i*lh));
   ctx.restore();
  }catch(e){}
  return r;
 };
 window.walkerSpeak=speak;
})();

