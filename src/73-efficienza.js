/* ═══ v6.8 · Efficienza: quando la Fortezza, l'hangar, la piscina o un abbordaggio coprono lo schermo,
   la mappa sotto non viene più ridisegnata (la simulazione continua). Prima si disegnavano due scene per fotogramma. ═══ */
(function(){
 if(typeof draw!=='function')return;
 const covered=()=>{try{
  const fz=document.getElementById('fortress');if(fz&&fz.classList.contains('on'))return true;
  const hg=document.getElementById('fzHangar');if(hg&&hg.classList.contains('on'))return true;
  if(window.__dxStage&&window.__dxStage.active())return true;
 }catch(e){}return false};
 const _draw=draw;
 draw=function(){if(covered())return;return _draw.apply(this,arguments)};
 window.__screenCovered=covered;
})();
