/* v6.12 · joystick rotondo al posto della croce di frecce: la nave segue il pollice (analogico),
   al rilascio si ferma e il tocco sulla mappa torna a guidare il pilota automatico senza tasti incastrati.
   Un tocco breve al centro = «■ Ferma». */
(function(){
 const pad=document.getElementById('pad');if(!pad)return;
 const st=document.createElement('style');
 st.textContent='#pad.joy{display:block!important;position:relative;width:92px;height:92px;flex:0 0 92px;align-self:center;border-radius:50%;touch-action:none;'+
  'background:radial-gradient(circle at 50% 45%,rgba(60,90,150,.35),rgba(10,20,44,.75) 70%);border:2px solid #41639a;box-shadow:inset 0 0 14px rgba(0,0,0,.6),0 0 8px rgba(60,120,255,.18)}'+
  '#pad.joy>*:not(.jk){display:none!important}'+
  '#pad.joy .jk{position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px 0 0 -21px;border-radius:50%;pointer-events:none;'+
  'background:radial-gradient(circle at 38% 34%,#9fc4ff,#3d6bb8 55%,#1c3466);border:2px solid #cfe0ff;box-shadow:0 2px 6px rgba(0,0,0,.6)}'+
  '#pad.joy.on .jk{background:radial-gradient(circle at 38% 34%,#d6e6ff,#5a8ad8 55%,#24427e)}'+
  '@media (max-height:700px){#pad.joy{width:80px;height:80px;flex-basis:80px}#pad.joy .jk{width:36px;height:36px;margin:-18px 0 0 -18px}}';
 document.head.appendChild(st);
 const knob=document.createElement('i');knob.className='jk';pad.appendChild(knob);pad.classList.add('joy');
 const J=window.__padJoy={x:0,y:0};let id=null,t0=0,moved=0;
 const set=(e)=>{const r=pad.getBoundingClientRect(),R=r.width/2,cx=r.left+R,cy=r.top+R;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy),lim=R*.62;
  if(d>lim){dx*=lim/d;dy*=lim/d}moved=Math.max(moved,d);knob.style.transform='translate('+dx+'px,'+dy+'px)';
  const k=Math.min(1,d/lim);if(k<.18){J.x=0;J.y=0;return}const m=(k-.18)/.82,a=Math.atan2(dy,dx);J.x=Math.cos(a)*(.35+.65*m);J.y=Math.sin(a)*(.35+.65*m)};
 const reset=()=>{id=null;J.x=0;J.y=0;knob.style.transform='';pad.classList.remove('on')};
 pad.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();id=e.pointerId;t0=performance.now();moved=0;pad.classList.add('on');try{pad.setPointerCapture(id)}catch(_){}
  try{if(typeof keys!=='undefined')for(const k in keys)keys[k]=false}catch(_){}
  try{state.autopilot=false;state.target=null}catch(_){}set(e)});
 pad.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;e.preventDefault();set(e)});
 const up=e=>{if(e.pointerId!==id)return;const tap=moved<12&&performance.now()-t0<300;reset();if(tap){try{document.getElementById('stop').click()}catch(_){}}};
 pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
 addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()});
})();
