/* v6.14 · Prestazioni adattive: il gioco si accorge quando inizia a scattare (fotogrammi lenti o a strappi)
   e alleggerisce la grafica per gradi finché la situazione non torna normale, poi la riporta com'era.
   Livelli in window.__puLite (0-3): risoluzione della mappa (__mapDprCap), Fortezza (perfTick in src/49),
   ombre/sfocature dell'interfaccia via CSS. Su Android la modalità «Risparmio» del telefono parte già leggera. */
(function(){
 const css=document.createElement('style');css.textContent=
  'body.pu-lite2 *,body.pu-lite3 *{box-shadow:none!important;text-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important}'+
  'body.pu-lite3 *{transition:none!important}';
 document.head.appendChild(css);
 const CAP=[null,1.5,1.2,1];let L=0,acc=0,n=0,hitch=0,bad=0,good=0,cool=0,last=0,told=false,fails=0,downAt=-1e9;
 function apply(lv,why){
  if(lv===L)return;const up=lv>L;L=lv;window.__puLite=L;
  document.body.classList.remove('pu-lite1','pu-lite2','pu-lite3');if(L)document.body.classList.add('pu-lite'+L);
  window.__mapDprCap=CAP[L]||undefined;try{if(typeof resize==='function')resize()}catch(e){}
  if(up&&why==='lento'&&!told&&typeof toast==='function'){told=true;toast('⚡ Il gioco rallentava: grafica alleggerita finché non torna fluido')}
  try{window.dispatchEvent(new CustomEvent('pu-perf',{detail:{level:L,why}}))}catch(e){}
 }
 window.__puPerf=()=>({level:L});
 function tick(now){
  requestAnimationFrame(tick);
  if(document.hidden){last=0;return}
  if(last){const dt=now-last;if(dt<400){acc+=dt;n++;if(dt>55)hitch++}}
  last=now;
  if(acc<1000)return;
  {const fl=window.__puLiteFloor|0;if(L<fl){apply(fl,'scelta');return}}
  const fps=n*1000/acc;acc=0;n=0;const h=hitch;hitch=0;if(cool>0)cool--;
  // scatti: pochi fotogrammi al secondo, o tanti fotogrammi lunghi anche se la media regge
  if(fps<30||h>=4){bad++;good=0}else if(fps>50&&h<=1){good++;bad=0}else{bad=0;good=Math.max(0,good-1)}
  if(bad>=2&&L<3&&cool===0){if(now-downAt<15000)fails=Math.min(5,fails+1);apply(L+1,'lento');bad=0;cool=2}
  else if(good>=8*(1+fails)&&L>(window.__puLiteFloor|0)){apply(L-1,'fluido');good=0;cool=3;downAt=now}
  if(L===0&&good>60)fails=0; // isteresi: se tornando alla grafica piena riscatta, aspetta di più prima di riprovarci
 }
 requestAnimationFrame(tick);
 // modalità di gioco scelta nel telefono (APK, Android 12+): 3 = risparmio energetico
 setTimeout(()=>{try{if(window.__androidGameMode===3&&L<2)apply(2,'risparmio')}catch(e){}},3000);
})();

/* v6.19 · navi da commercio (Corriere Lince e simili) con i fianchi più stretti del 15% */
(function(){
 if(typeof spriteForShip!=='function')return;
 const orig=spriteForShip;
 spriteForShip=function(ship,i){
  const cv=orig.apply(this,arguments);
  if(!cv||cv.__clean||!cv.getContext)return cv;cv.__clean=1;
  try{const fam=shipTypes&&shipTypes[ship.type]&&shipTypes[ship.type].family;
   if(fam==='Commercio'){ // fianchi più stretti del 15%
    const c=cv.getContext('2d'),W=cv.width,H=cv.height,t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').drawImage(cv,0,0);
    c.clearRect(0,0,W,H);c.imageSmoothingEnabled=false;c.drawImage(t,W*.075,0,W*.85,H);
    if(Array.isArray(cv.exhausts))cv.exhausts=cv.exhausts.map(e=>[W/2+(e[0]-W/2)*.85,e[1]]);cv.__slim=1}
  }catch(e){}
  return cv};
})();
