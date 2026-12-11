/* v6.58 · Il tuo personaggio: sesso e tratti del protagonista (novelCast.diario, la voce del diario nelle storie
   e il volto del giocatore ovunque si usi crewPortrait/__faceHead/__faceSpec sul protagonista).
   Scelte salvate nella partita (state.heroLook); senza scelta resta il protagonista di sempre (src/68).
   Editor «🧑‍🚀 Personaggio» nel centro di comando; alla prima partita si apre da solo appena lo schermo è libero.
   La cache dei volti (src/68) si svuota con __faces.forget() a ogni modifica. */
(function(){
 if(typeof novelCast==='undefined'||!novelCast.diario)return;
 const D=novelCast.diario,DEF=JSON.parse(JSON.stringify({gender:D.gender,age:D.age,beard:D.beard,style:D.style,glasses:D.glasses,skinTone:D.skinTone,hairTone:D.hairTone,iris:D.iris,scar:!!D.scar}));
 const SKIN=[
  ['Chiarissima',['#a06a64','#d8a89a','#f0c8b8','#fde0d2','#fff4ec']],
  ['Chiara',['#8a5a50','#c98f7e','#ebb9a0','#fad3bc','#fff0e0']],
  ['Olivastra',['#6e4636','#a8724e','#c99468','#e2b384','#f4d2a6']],
  ['Ambrata',['#5e3a2a','#93603e','#b47c52','#cf9a6c','#e8bd8e']],
  ['Bruna',['#4a2c22','#74462e','#93603e','#ae7a52','#c99a70']],
  ['Scura',['#331c16','#56301f','#70432c','#8a5a3c','#a8774f']],
  ['Ebano',['#221210','#3c2016','#52301f','#68402a','#82573a']]];
 const HAIR=[
  ['Castano',['#2a1a10','#5a3a22','#8a5a36']],['Nero',['#0e0c10','#24202a','#3e3842']],['Biondo',['#8a6a2a','#c9a24a','#efd27e']],
  ['Rosso',['#5a1e10','#9a3a1c','#d0602e']],['Ramato',['#4a2416','#7e4426','#b06a3a']],['Grigio',['#5a5a62','#9a9aa4','#d8d8e0']],
  ['Bianco',['#9a9aa4','#d0d0d8','#f4f4f8']],['Blu',['#18264a','#2e4a86','#5a82c8']],['Viola',['#2e1840','#5a2e7a','#9a5ac0']]];
 const EYES=[['Castani',['#7a4a26','#3a220e']],['Scuri',['#3a2418','#1a0e08']],['Verdi',['#3fbf7a','#1d6a42']],['Azzurri',['#4a8fd8','#1f4a86']],['Grigi',['#8a98a8','#4a5868']],['Nocciola',['#8a6a2a','#4a3410']],['Ambra',['#d8962a','#8a5410']]];
 const AGE=[['Giovane',0],['Adulto',1],['Anziano',2]];
 const BEARD=[['Niente',0],['Ombra',1],['Piena',2],['Baffi',3],['Pizzetto',4],['A manubrio',5]];
 const GLASS=[['Niente',0],['Tondi',1],['Rettangolari',2],['Da sole',3],['Visore',4],['Mezza montatura',5]];
 const STYLE={m:['Corti','Spettinati','Ondulati','Lunghi','Rasati','Calvo'],f:['Lunghi','Lunghi lisci','Caschetto','Di lato','Chignon','Corti']};
 const H=()=>state&&state.heroLook;
 function apply(){
  const h=H();
  const look=h?{gender:h.g,age:h.age,beard:h.g==='m'?h.beard:0,style:h.style,glasses:h.glasses,skinTone:SKIN[h.skin][1],hairTone:HAIR[h.hair][1],iris:EYES[h.eyes][1],scar:!!h.scar}:DEF;
  Object.assign(D,JSON.parse(JSON.stringify(look)));if(!look.scar)delete D.scar;
  try{window.__faces&&window.__faces.forget&&window.__faces.forget()}catch(e){}
 }
 let applied='';
 setInterval(()=>{try{const k=JSON.stringify(H()||null);if(k!==applied){applied=k;apply()}}catch(e){}},1000);
 function blank(){return {g:'m',skin:1,hair:0,eyes:0,style:0,beard:0,glasses:0,age:0,scar:0}}
 let draft=null;
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function preview(){const save=H();state.heroLook=draft;apply();let url='';try{url=crewPortrait(D)}catch(e){}state.heroLook=save;applied='';return url}
 const chip=(k,v,label,sw)=>'<button onclick="__heroSet(\''+k+'\','+(typeof v==='string'?"'"+v+"'":v)+')" style="margin:3px;'+(draft[k]===v?'outline:2px solid #ffd36a;':'opacity:.82;')+'">'+(sw?'<span style="display:inline-block;width:14px;height:14px;border-radius:7px;vertical-align:-2px;margin-right:5px;background:'+sw+';border:1px solid #0006"></span>':'')+esc(label)+'</button>';
 const row=(t,html)=>'<h3 style="margin:12px 0 4px">'+t+'</h3><div>'+html+'</div>';
 window.__heroSet=(k,v)=>{draft[k]=v;if(k==='g'&&v==='f')draft.beard=0;editor(true)};
 window.__heroRandom=()=>{const r=n=>Math.floor(Math.random()*n);draft={g:r(2)?'f':'m',skin:r(SKIN.length),hair:r(HAIR.length),eyes:r(EYES.length),style:r(6),beard:0,glasses:r(10)<7?0:1+r(5),age:r(10)<7?0:1,scar:r(8)===0?1:0};if(draft.g==='m')draft.beard=r(6);editor(true)};
 window.__heroSave=()=>{state.heroLook={...draft};applied='';apply();try{save(0,false)}catch(e){}try{toast('🧑‍🚀 Personaggio salvato')}catch(e){}close()};
 window.__heroReset=()=>{state.heroLook=null;draft=null;applied='';apply();try{toast('Personaggio di serie ripristinato')}catch(e){}close()};
 function editor(keep){
  if(!keep||!draft)draft=H()?{...H()}:blank();
  const url=preview(),f=draft.g==='f';
  openMenu('hero',()=>editor(true),'<h2>🧑‍🚀 Il tuo personaggio</h2>'+
   '<div style="display:flex;gap:14px;align-items:center;margin:6px 0 4px"><img src="'+url+'" alt="Anteprima" style="width:112px;height:auto;image-rendering:pixelated;border-radius:10px;border:1px solid #4a6a96;background:#102235"><p class="muted" style="margin:0">È il tuo volto nelle storie e ovunque compare il protagonista. Puoi cambiarlo quando vuoi dal centro di comando.</p></div>'+
   row('Sesso',chip('g','m','Uomo')+chip('g','f','Donna'))+
   row('Età',AGE.map(([l,v])=>chip('age',v,l)).join(''))+
   row('Carnagione',SKIN.map(([l,c],i)=>chip('skin',i,l,c[2])).join(''))+
   row('Capelli',HAIR.map(([l,c],i)=>chip('hair',i,l,c[1])).join(''))+
   row('Acconciatura',STYLE[f?'f':'m'].map((l,i)=>chip('style',i,l)).join(''))+
   row('Occhi',EYES.map(([l,c],i)=>chip('eyes',i,l,c[0])).join(''))+
   (f?'':row('Barba',BEARD.map(([l,v])=>chip('beard',v,l)).join('')))+
   row('Occhiali',GLASS.map(([l,v])=>chip('glasses',v,l)).join(''))+
   row('Cicatrice',chip('scar',0,'No')+chip('scar',1,'Sì'))+
   '<div class="chips" style="margin-top:14px"><button onclick="__heroSave()">✅ Salva</button><button onclick="__heroRandom()">🎲 A caso</button>'+(H()?'<button onclick="__heroReset()">↺ Di serie</button>':'')+'</div>');
 }
 window.showHeroEditor=()=>editor(false);
 /* pulsante nel centro di comando */
 if(typeof openMenu==='function'){const _om=openMenu;openMenu=function(id,fn,html){if(typeof html==='string'&&html.includes('<div class="command-footer">'))html=html.replace('<div class="command-footer">','<div class="command-footer"><button onclick="showHeroEditor()">🧑‍🚀 Personaggio</button>');const a=[...arguments];a[2]=html;return _om.apply(this,a)}}
 /* alla prima partita si apre da solo, appena non c'è altro sullo schermo */
 let freeSince=0;
 setInterval(()=>{try{
  if(!state||!state.ships||state.heroLook||state.heroLookAsked||window.__menuHold===true){freeSince=0;return}
  const busy=(window.__screenCovered&&window.__screenCovered())||(document.querySelector('.rg-box')&&document.querySelector('.rg-box').offsetParent)||document.getElementById('overlay')?.classList.contains('show')||(typeof battle!=='undefined'&&battle&&!battle.result);
  if(busy){freeSince=0;return}
  if(!freeSince){freeSince=Date.now();return}if(Date.now()-freeSince<3000)return;
  state.heroLookAsked=1;editor(false);
 }catch(e){}},2000);
})();
