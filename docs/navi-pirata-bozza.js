// Navi pirata spaziali per civiltà: vista dall'alto, prua in su. pirateSprite(civ,style,cls) → canvas 96×128
function pirateSprite(color,style,cls,seed){
 const W=96,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 const TAU=Math.PI*2,R=(()=>{let s=seed*9301+49297;return()=>{s=(s*9301+49297)%233280;return s/233280}})();
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgb=(a,k=1,al=1)=>'rgba('+a.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+','+al+')';
 const col=hex(color),dark=[28,22,26],wood=style==='bio'?[52,40,30]:style==='brute'?[44,46,52]:[58,40,30];
 // proporzioni per classe
 const P={sloop:{L:.62,Wd:.30,masts:1},brig:{L:.78,Wd:.36,masts:2},galleon:{L:.92,Wd:.44,masts:3}}[cls];
 const cx=W/2,top=H*(1-P.L)/2+2,bot=top+H*P.L-4,half=W*P.Wd/2;
 // scafo: prua appuntita, fianchi bombati, poppa squadrata con castello
 const hull=()=>{c.beginPath();c.moveTo(cx,top);c.bezierCurveTo(cx+half*.9,top+H*.12,cx+half*1.05,bot-H*.2,cx+half*.8,bot);c.lineTo(cx-half*.8,bot);c.bezierCurveTo(cx-half*1.05,bot-H*.2,cx-half*.9,top+H*.12,cx,top);c.closePath()};
 // scia dei motori a poppa
 const g0=c.createLinearGradient(0,bot,0,bot+14);g0.addColorStop(0,rgb(col,1.2,.9));g0.addColorStop(1,rgb(col,1,0));c.fillStyle=g0;
 for(const dx of P.masts>1?[-half*.45,0,half*.45]:[-half*.3,half*.3]){c.beginPath();c.moveTo(cx+dx-3,bot);c.lineTo(cx+dx,bot+14);c.lineTo(cx+dx+3,bot);c.fill()}
 // cannoni laser laterali (sporgono dai portelli)
 const guns=P.masts*2+1;for(let k=0;k<guns;k++){const y=top+H*P.L*(.3+.55*k/(guns-1||1));for(const sd of [-1,1]){const xw=cx+sd*half*(.95-.1*Math.abs(k/(guns-1||1)-.5));
  c.fillStyle='#2a2d33';c.fillRect(sd>0?xw-1:xw-7,y-1.5,8,3);c.fillStyle='#ff4a3a';c.fillRect(sd>0?xw+6:xw-8,y-1,2,2)}}
 // scafo con tavolato e bordo dorato
 hull();const g=c.createLinearGradient(cx-half,0,cx+half,0);g.addColorStop(0,rgb(wood,.7));g.addColorStop(.5,rgb(wood,1.35));g.addColorStop(1,rgb(wood,.6));c.fillStyle=g;c.fill();
 c.save();hull();c.clip();c.strokeStyle=rgb(wood,.55);c.lineWidth=1;
 if(style==='brute'){for(let y=top;y<bot;y+=6){c.beginPath();c.moveTo(cx-half,y);c.lineTo(cx+half,y);c.stroke()}for(let x=cx-half;x<cx+half;x+=8){c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke()}}
 else if(style==='bio'){for(let k=0;k<7;k++){c.beginPath();c.moveTo(cx,top+4);c.quadraticCurveTo(cx+(k-3)*half*.5,top+H*.3,cx+(k-3)*half*.28,bot);c.stroke()}}
 else{for(let x=cx-half;x<cx+half;x+=3.2){c.beginPath();c.moveTo(x,top);c.lineTo(x,bot);c.stroke()}}
 // ponte centrale e boccaporti
 c.fillStyle=rgb(wood,.45);c.fillRect(cx-half*.35,top+H*.1,half*.7,bot-top-H*.16);c.restore();
 hull();c.strokeStyle=style==='bio'?rgb(col,.9,.8):'#c9a24a';c.lineWidth=1.6;c.stroke();
 // castello di poppa con finestre accese
 const sh=H*.1;c.fillStyle=rgb(wood,.9);c.fillRect(cx-half*.75,bot-sh,half*1.5,sh);c.strokeStyle='#c9a24a';c.lineWidth=1;c.strokeRect(cx-half*.75,bot-sh,half*1.5,sh);
 for(let k=0;k<5;k++){c.fillStyle='rgba(255,200,110,.9)';c.fillRect(cx-half*.6+k*half*.3,bot-sh*.55,half*.16,sh*.3)}
 // bompresso e fiocco
 c.strokeStyle='#8a7350';c.lineWidth=1.4;c.beginPath();c.moveTo(cx,top);c.lineTo(cx,top-10);c.stroke();
 c.fillStyle=rgb(col,1,.55);c.beginPath();c.moveTo(cx,top-9);c.lineTo(cx+half*.6,top+8);c.lineTo(cx,top+4);c.fill();
 // alberi con vele solari (viste dall'alto: barre larghe e curve) o pannelli
 for(let m=0;m<P.masts;m++){const y=top+H*P.L*(P.masts===1?.42:.25+.5*m/(P.masts-1)),sw=W*(.36+.06*(m===Math.floor(P.masts/2)))*(cls==='sloop'?1.15:1),sd=H*.06;
  if(style==='brute'){ // pannelli solari a griglia
   c.fillStyle='#1b2740';c.fillRect(cx-sw,y-sd/2,sw*2,sd);c.strokeStyle=rgb(col,.9,.9);c.lineWidth=.6;for(let x=-sw;x<=sw;x+=sw/5){c.beginPath();c.moveTo(cx+x,y-sd/2);c.lineTo(cx+x,y+sd/2);c.stroke()}c.beginPath();c.moveTo(cx-sw,y);c.lineTo(cx+sw,y);c.stroke();
   c.strokeStyle='#c9a24a';c.lineWidth=1;c.strokeRect(cx-sw,y-sd/2,sw*2,sd)}
  else if(style==='bio'){ // vele-membrana con nervature
   for(const s2 of [-1,1]){c.fillStyle=rgb(col,.9,.55);c.beginPath();c.moveTo(cx,y);c.quadraticCurveTo(cx+s2*sw*.6,y-sd*1.6,cx+s2*sw,y-sd*.2);c.quadraticCurveTo(cx+s2*sw*.6,y+sd*.9,cx,y+sd*.3);c.fill();
    c.strokeStyle=rgb(col,1.3,.8);c.lineWidth=.6;for(let k=1;k<4;k++){c.beginPath();c.moveTo(cx,y);c.lineTo(cx+s2*sw*k/4,y-sd*(.9-.2*k));c.stroke()}}}
  else{ // vele solari quadre, gonfie e luminose
   const gg=c.createLinearGradient(0,y-sd,0,y+sd);gg.addColorStop(0,rgb(col,1.5,.9));gg.addColorStop(1,rgb(col,.8,.7));c.fillStyle=gg;
   c.beginPath();c.moveTo(cx-sw,y-sd*.3);c.quadraticCurveTo(cx,y-sd*1.6,cx+sw,y-sd*.3);c.lineTo(cx+sw,y+sd*.4);c.quadraticCurveTo(cx,y-sd*.5,cx-sw,y+sd*.4);c.closePath();c.fill();
   c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=.5;c.stroke()}
  // pennone e albero
  c.strokeStyle='#8a7350';c.lineWidth=1.2;c.beginPath();c.moveTo(cx-sw,y);c.lineTo(cx+sw,y);c.stroke();c.fillStyle='#d8c08a';c.beginPath();c.arc(cx,y,2.2,0,TAU);c.fill();
  // teschio sulla vela maestra
  if(m===Math.floor(P.masts/2)&&cls!=='sloop'){c.fillStyle='rgba(20,14,16,.85)';c.beginPath();c.arc(cx,y-sd*.55,3.3,0,TAU);c.fill();c.fillRect(cx-2,y-sd*.55+1.5,4,3);c.fillStyle=rgb(col,1.6,1);c.fillRect(cx-2,y-sd*.6,1.3,1.3);c.fillRect(cx+.7,y-sd*.6,1.3,1.3)}}
 // bandiera nera a poppa
 c.fillStyle='#111';c.fillRect(cx-1,bot-sh-8,8,5);c.fillStyle='#ddd';c.fillRect(cx+2,bot-sh-6.5,2,2);
 return cv}
