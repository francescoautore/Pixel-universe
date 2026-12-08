/* ───────── v6.26 · Meno chiacchiere ─────────
   - Avvisi: lo stesso messaggio non si ripete entro 20 s; gli avvisi puramente informativi non coprono quello di prima se è appena comparso.
   - Conferme: «Attaccare…?» si chiede solo se rischi la guerra con una fazione con cui hai un accordo, o per azioni irreversibili.
   - Menu: i paragrafi lunghi di spiegazione restano chiusi su due righe; un tocco li apre. */
(function(){
 'use strict';
 /* avvisi */
 if(typeof toast==='function'){const _t=toast,seen=new Map();let lastAt=0,lastTxt='';
  const urgent=s=>/^(⚠|☠|💥|🩸|🏴|⛔|❗|☢|🚨)|insufficient|Servono|Serve |non |Impossibile/i.test(s);
  toast=function(s,loc){const txt=String(s),now=performance.now();
   if(now-(seen.get(txt)||-1e9)<20000)return;seen.set(txt,now);if(seen.size>200)seen.clear();
   // un avviso solo informativo non scaccia quello appena comparso: aspetta un attimo
   if(!urgent(txt)&&now-lastAt<1800&&urgent(lastTxt)){setTimeout(()=>{lastAt=performance.now();lastTxt=txt;_t(s,loc)},1800-(now-lastAt));return}
   lastAt=now;lastTxt=txt;return _t(s,loc)}}
 /* conferme solo quando servono davvero */
 if(typeof authorizeHostility==='function'){const _a=authorizeHostility;authorizeHostility=function(faction,company,question){
  let friendly=false;try{const p=expansion().playerTreaties?.[faction];friendly=!!(p&&(p.peace||p.trade))}catch(e){}
  try{if(company&&companyState(company)&&companyState(company).rep>20)friendly=true}catch(e){}
  const grave=/permanent|Distruggere|Sterilizzare|Scagliare|Rilasciare/i.test(question||'');
  if(friendly||grave)return _a.apply(this,arguments);
  const c0=window.confirm;window.confirm=()=>true;try{return _a.apply(this,arguments)}finally{window.confirm=c0}}}
 /* paragrafi lunghi richiusi */
 const css=document.createElement('style');css.textContent='.pu-long{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer;opacity:.82}.pu-long.open{display:block;opacity:1}.pu-long:not(.open)::before{content:"ⓘ ";opacity:.7}';document.head.appendChild(css);
 if(typeof renderPanel==='function'){const _r=renderPanel;renderPanel=function(){const r=_r.apply(this,arguments);
  try{const root=typeof panel!=='undefined'&&panel?panel:document.getElementById('overlay');
   for(const p of root.querySelectorAll('p')){if(p.querySelector('button,input,select,canvas,textarea')||p.closest('.rg-box'))continue;
    const t=p.textContent.trim();if(t.length<170)continue;p.classList.add('pu-long');p.addEventListener('click',()=>p.classList.toggle('open'))}}catch(e){}
  return r}}
})();
