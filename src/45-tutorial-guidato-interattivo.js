
/* Pixel Universe · Tutorial guidato interattivo (facoltativo, saltabile in qualsiasi momento). */
(()=>{
const css=document.createElement('style');css.textContent=`
#tutBox{position:fixed;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 96px);z-index:9000;max-width:560px;margin:0 auto;
 background:rgba(8,18,38,.95);border:2px solid #7fd7ff;border-radius:10px;box-shadow:0 6px 24px #000a;color:#e4f4ff;font:13px/1.45 monospace;padding:9px 11px;display:none}
#tutBox.on{display:block}
#tutBox h4{margin:0 0 4px;font-size:13px;color:#8ff5c8;display:flex;justify-content:space-between;gap:8px;align-items:center}
#tutBox h4 small{color:#9cb7d6;font-weight:normal}
#tutBox p{margin:3px 0 7px}
#tutBox .tut-bar{height:4px;background:#0006;border-radius:3px;margin:0 0 6px}#tutBox .tut-bar i{display:block;height:4px;background:#8ff5c8;border-radius:3px}
#tutBox .tut-row{display:flex;flex-wrap:wrap;gap:6px}
#tutBox button{all:unset;cursor:pointer;padding:5px 9px;border:1px solid #4a7aa8;border-radius:7px;background:#12284a;color:#dff;font:12px monospace}
#tutBox button.main{border-color:#8ff5c8;color:#8ff5c8}
#tutBox button::before,#tutBox button::after{display:none!important;content:none!important}
#tutBox.min{left:auto;right:8px;width:auto;padding:5px 9px}
#tutBox.min p,#tutBox.min .tut-row,#tutBox.min .tut-bar{display:none}
#tutBox.flash{animation:tutFlash .9s 2}@keyframes tutFlash{50%{border-color:#ffd36b;box-shadow:0 0 18px #ffd36b88}}`;
document.head.appendChild(css);
const box=document.createElement('div');box.id='tutBox';document.body.appendChild(box);

const T=()=>state.tutorial;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const inSystem=()=>state.mode==='system';
function nearestAsteroid(){try{const list=asteroids().filter(a=>asteroidRemaining(a.id)>0);return list.sort((a,b)=>dist(a.pos,state)-dist(b.pos,state))[0]||null}catch(e){return null}}
// Calcola per ogni merce il porto più economico e quello che paga di più (stessa logica del Mercato del sistema).
function tradeMap(){
 const system=current(),ports=systemPorts(system);
 return goods.map((name,i)=>{
  const q=ports.map(port=>({port,q:playerTradeQuote(system,port.stock,i,port.p?.base[i])}));
  const cheap=q.filter(x=>x.port.stock[i]>0).sort((a,b)=>a.q.buy-b.q.buy)[0];
  const best=q.slice().sort((a,b)=>b.q.sell-a.q.sell)[0];
  return {i,name,cheap,best,margin:cheap&&best&&cheap.port!==best.port?best.q.sell-cheap.q.buy:0};
 });
}
const bestDeal=()=>tradeMap().filter(x=>x.margin>0).sort((a,b)=>b.margin-a.margin)[0]||null;

const STEPS=[
 {title:'Pilota la nave',
  text:()=>'Trascina il <b>joystick rotondo</b> in basso a sinistra per far volare la nave (un tocco al centro la ferma). (Trascinando il dito sulla mappa sposti solo la visuale.) Allontanati un po’ dal punto di partenza.',
  enter:t=>{t.x0=state.x;t.y0=state.y},
  done:t=>inSystem()&&Math.hypot(state.x-t.x0,state.y-t.y0)>140},
 {title:'Raggiungi un asteroide',
  text:()=>'Tocca un <b>asteroide ☄️</b> sulla mappa e premi <b>«✦ Raggiungi»</b>: il pilota automatico ti porta a distanza di estrazione.',
  show:()=>{const a=nearestAsteroid();if(a)showAsteroid(a);else toast('Nessun asteroide in questo sistema')},
  done:()=>inSystem()&&asteroids().some(a=>asteroidRemaining(a.id)>0&&asteroidWithinReach(a))},
 {title:'Estrai il minerale',
  text:()=>hasMiningDrill()?'Apri l’asteroide e premi <b>«⛏️ Estrattore»</b>. Dopo qualche secondo i <b>Minerali</b> finiscono nella stiva (in alto vedi i posti liberi).':'Ti serve un estrattore: aprilo da <b>«🛠️ Estrattori»</b> nel menu dell’asteroide, poi premi <b>«⛏️ Estrattore»</b>.',
  enter:t=>{t.ore0=state.cargo[0]},
  show:()=>{const a=nearestAsteroid();if(a)showAsteroid(a)},
  done:t=>state.cargo[0]>t.ore0},
 {title:'Leggi il mercato del sistema',
  text:()=>'Apri <b>📍 Mercato del sistema</b> (pulsante <b>$¥</b> nella barra in basso, oppure Centro di comando → Commercio). Ogni riga dice <b>dove una merce costa meno</b> e <b>dove la pagano di più</b>.',
  show:()=>systemTradeAtlas(0),
  done:t=>t.flags.atlas},
 {title:'Vendi (esporta) i minerali',
  text:()=>{const m=tradeMap()[0];return 'I <b>Minerali</b> li paga di più <b>'+esc(m.best.port.name)+'</b> ('+m.best.q.sell+' cr l’uno). Raggiungi quel porto, apri il suo <b>💱 Mercato</b> e premi <b>«Vendi MAX»</b> sui Minerali.'},
  show:()=>{const m=tradeMap()[0];setTarget(m.best.port.pos,m.best.port.p?'planet':'station',m.best.port.p?.id??null);toast('✦ Rotta impostata verso '+m.best.port.name+': all’arrivo toccalo e apri il Mercato')},
  done:t=>t.flags.soldOre},
 {title:'Compra dove costa poco',
  text:()=>{const d=bestDeal();return 'La regola d’oro del commercio: <b>compra dove costa poco, vendi dove costa caro</b>. '+(d?'Qui conviene il <b>'+esc(d.name)+'</b>: costa '+d.cheap.q.buy+' cr a <b>'+esc(d.cheap.port.name)+'</b> e lo pagano '+d.best.q.sell+' cr a <b>'+esc(d.best.port.name)+'</b> (+'+d.margin+' cr per unità). Vai a '+esc(d.cheap.port.name)+' e compralo.':'In questo sistema nessuna merce ha margine: compra quella prodotta qui (di solito la più economica) e controlla in <b>🌌 Commercio galattico</b> dove rivenderla.')},
  show:()=>{const d=bestDeal();if(d){setTarget(d.cheap.port.pos,d.cheap.port.p?'planet':'station',d.cheap.port.p?.id??null);toast('✦ Rotta verso '+d.cheap.port.name)}else systemTradeAtlas(current().production)},
  done:t=>!!t.bought},
 {title:'Vendi dove costa caro',
  text:t=>{const g=t.bought?.g??0,m=tradeMap()[g];return 'Hai pagato il <b>'+esc(goods[g])+'</b> '+(t.bought?.price??'?')+' cr l’uno. Portalo a <b>'+esc(m.best.port.name)+'</b>, che lo paga '+m.best.q.sell+' cr, e vendilo: la differenza è il tuo guadagno.'},
  show:t=>{const m=tradeMap()[t.bought?.g??0];setTarget(m.best.port.pos,m.best.port.p?'planet':'station',m.best.port.p?.id??null);toast('✦ Rotta verso '+m.best.port.name)},
  done:t=>t.flags.profit},
 {title:'Tutorial completato!',
  text:t=>'Hai chiuso il ciclo del mercante'+(t.profit?' con <b>+'+t.profit+' cr</b> di guadagno':'')+'. Prossimi passi: <b>🌌 Commercio galattico</b> confronta i prezzi tra sistemi, il <b>cantiere</b> costruisce navi con stive più grandi e un motore a salto, le <b>missioni</b> pagano bene. Premio: <b>+200 cr</b>.',
  final:true}
];

function ensure(){state.tutorial??={active:false,step:0,flags:{},done:false};state.tutorial.flags??={};return state.tutorial}
function enterStep(i){const t=ensure();t.step=i;t.flags={};STEPS[i]?.enter?.(t);render(true)}
function startTutorial(){
 const t=ensure();Object.assign(t,{active:true,done:false,min:false,bought:null,profit:0});
 try{close()}catch(e){}
 enterStep(0);toast('🎓 Tutorial avviato: puoi saltarlo quando vuoi');
}
function stopTutorial(msg){const t=ensure();t.active=false;box.className='';if(msg)toast(msg);try{save(0,false)}catch(e){}}
function next(){const t=ensure();if(t.step<STEPS.length-1)enterStep(t.step+1)}
function finish(){const t=ensure();state.credits+=200;t.done=true;log('🎓 Tutorial completato · +200 cr');stopTutorial('🎓 Tutorial completato · +200 cr')}
let lastHtml='';
function render(flash){
 const t=state.tutorial;
 if(!t?.active){box.className='';lastHtml='';return}
 const st=STEPS[t.step];if(!st){stopTutorial();return}
 let txt='';try{txt=st.text(t)}catch(e){txt=''}
 const html='<h4><span>🎓 '+esc(st.title)+'</span><small>'+(t.step+1)+'/'+STEPS.length+' <button type="button" data-a="min">'+(t.min?'▸':'▾')+'</button></small></h4>'+
  '<div class="tut-bar"><i style="width:'+Math.round(100*t.step/(STEPS.length-1))+'%"></i></div><p>'+txt+'</p><div class="tut-row">'+
  (st.final?'<button type="button" class="main" data-a="finish">✔ Fine (+200 cr)</button>':
   (st.show?'<button type="button" class="main" data-a="show">👉 Mostrami</button>':'')+'<button type="button" data-a="skip">Salta passo ⏭</button>')+
  '<button type="button" data-a="stop">✕ Esci dal tutorial</button></div>';
 const cls='on'+(t.min?' min':'');
 if(html!==lastHtml){box.innerHTML=html;lastHtml=html}
 if(box.className.replace(' flash','')!==cls)box.className=cls;
 if(flash&&!t.min){box.classList.remove('flash');void box.offsetWidth;box.classList.add('flash')}
}
box.addEventListener('click',e=>{
 const a=e.target.closest('button')?.dataset.a;if(!a)return;const t=ensure(),st=STEPS[t.step];
 if(a==='min'){t.min=!t.min;render()}
 else if(a==='show'){try{st.show?.(t)}catch(err){console.warn(err)}}
 else if(a==='skip')next();
 else if(a==='stop'){if(confirm('Uscire dal tutorial? Potrai riprenderlo dal Centro di comando (🎓 Tutorial guidato).'))stopTutorial('Tutorial chiuso · riaprilo da Centro di comando → Navigazione')}
 else if(a==='finish')finish();
});
setInterval(()=>{
 const t=state?.tutorial;if(!t?.active)return;
 const st=STEPS[t.step];
 try{if(st&&!st.final&&st.done(t)){toast('✅ '+st.title);next();return}}catch(e){}
 render();
},500);

// Eventi osservati dal tutorial
const _atlas=systemTradeAtlas;systemTradeAtlas=function(...a){const r=_atlas.apply(this,a);const t=state.tutorial;if(t?.active)t.flags.atlas=true;return r};
const _trade=trade;trade=function(i,qty,p){
 const t=state.tutorial,c0=state.credits,g0=state.cargo[i];
 const r=_trade.apply(this,arguments);
 if(!t?.active)return r;
 const moved=state.cargo[i]-g0;
 if(moved>0){const unit=Math.round((c0-state.credits)/moved);if(STEPS[t.step]?.title==='Compra dove costa poco'||!t.bought)t.bought={g:i,price:unit,qty:moved}}
 else if(moved<0){
  const unit=Math.round((state.credits-c0)/-moved);
  if(i===0)t.flags.soldOre=true;
  if(t.bought&&i===t.bought.g){
   if(unit>t.bought.price){t.flags.profit=true;t.profit=(t.profit||0)+(unit-t.bought.price)*-moved}
   else if(STEPS[t.step]?.title==='Vendi dove costa caro'){toast('Venduto a '+unit+' cr: non conviene! Cerca il porto che paga di più');if(!state.cargo[i])enterStep(STEPS.findIndex(s=>s.title==='Compra dove costa poco'))}
  }
 }
 return r};

// Ingressi: benvenuto Sandbox e Centro di comando
window.startTutorial=startTutorial;
if(typeof universe==='function'){const _uni=universe;universe=function(){
 _uni.apply(this,arguments);
 const grid=document.querySelector('#panel .command-footer')||document.querySelector('#panel .command-grid');
 if(grid&&!document.getElementById('tutCmdBtn')){
  const b=document.createElement('button');b.type='button';b.id='tutCmdBtn';
  b.textContent=state.tutorial?.active?'🎓 Tutorial in corso':'🎓 Tutorial guidato';b.onclick=()=>startTutorial();grid.appendChild(b);
 }
}}
// Riprende il riquadro dopo un caricamento
const _ap=applySave;applySave=function(data){const r=_ap.apply(this,arguments);lastHtml='';render();return r};
})();
