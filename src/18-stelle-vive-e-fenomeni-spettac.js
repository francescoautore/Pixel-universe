
/* Pixel Universe · stelle vive e fenomeni spettacolari: corona, brillamenti, protuberanze, espulsioni di massa, buchi neri. */
(function(){
'use strict';
const TAU=Math.PI*2;
const now=()=>performance.now()/1000;
const calm=()=>typeof reducedBattleMotion!=='undefined'&&reducedBattleMotion.matches;
const h1=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return((n^n>>>16)>>>0)/4294967296};

/* ═════════ Stelle ═════════ */
function paintStar(c,R,pal,seed,t,sprite){
 const d=pal[0].join(','),m=pal[1].join(','),l=pal[2].join(',');
 const pulse=1+.05*Math.sin(t*1.25+seed)+.025*Math.sin(t*3.1+seed*2);
 c.save();c.globalCompositeOperation='lighter';
 // alone esterno pulsante
 let g=c.createRadialGradient(0,0,R*.85,0,0,R*3.2*pulse);
 g.addColorStop(0,`rgba(${l},.85)`);g.addColorStop(.18,`rgba(${m},.45)`);g.addColorStop(.5,`rgba(${d},.15)`);g.addColorStop(1,`rgba(${d},0)`);
 c.fillStyle=g;c.beginPath();c.arc(0,0,R*3.2*pulse,0,TAU);c.fill();
 // pennacchi della corona
 const rays=30;
 for(let i=0;i<rays;i++){
  const base=i/rays*TAU+t*.015+h1(seed+i)*.4;
  const len=R*(1.35+.75*h1(seed*7+i)+.35*Math.sin(t*(.4+h1(i+seed)*.8)+i));
  const w=.035+.05*h1(seed+i*13);
  const gr=c.createRadialGradient(0,0,R*.92,0,0,len);gr.addColorStop(0,`rgba(${l},.22)`);gr.addColorStop(.4,`rgba(${m},.1)`);gr.addColorStop(1,`rgba(${m},0)`);
  c.fillStyle=gr;c.beginPath();c.moveTo(Math.cos(base-w)*R*.95,Math.sin(base-w)*R*.95);
  c.quadraticCurveTo(Math.cos(base)*len*.7,Math.sin(base)*len*.7,Math.cos(base+Math.sin(t*.3+i)*.05)*len,Math.sin(base+Math.sin(t*.3+i)*.05)*len);
  c.lineTo(Math.cos(base+w)*R*.95,Math.sin(base+w)*R*.95);c.fill();
 }
 c.restore();
 // disco della stella (rotazione lenta)
 if(sprite){const ext=R*(80/52);c.save();c.rotate(t*.012);c.drawImage(sprite,-ext,-ext,2*ext,2*ext);c.restore()}
 else{const gg=c.createRadialGradient(-R*.25,-R*.25,R*.1,0,0,R);gg.addColorStop(0,`rgb(${l})`);gg.addColorStop(.7,`rgb(${m})`);gg.addColorStop(1,`rgb(${d})`);c.fillStyle=gg;c.beginPath();c.arc(0,0,R,0,TAU);c.fill()}
 c.save();
 // oscuramento al bordo e regioni attive che pulsano
 c.beginPath();c.arc(0,0,R*.99,0,TAU);c.clip();
 g=c.createRadialGradient(0,0,R*.55,0,0,R);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(${d},.2)`);c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R);
 c.globalCompositeOperation='lighter';
 {const hot=c.createRadialGradient(0,0,0,0,0,R);hot.addColorStop(0,'rgba(255,255,255,.55)');hot.addColorStop(.45,`rgba(${l},.28)`);hot.addColorStop(1,`rgba(${m},0)`);c.fillStyle=hot;c.fillRect(-R,-R,2*R,2*R)}
 for(let i=0;i<7;i++){
  const a=h1(seed+i*31)*TAU+t*.012,rr=R*(.2+.6*h1(seed+i*57)),x=Math.cos(a)*rr,y=Math.sin(a)*rr;
  const k=.5+.5*Math.sin(t*(1.1+h1(i)*2)+i*2.3),s=R*(.08+.1*h1(seed+i*3))*(.7+.6*k);
  const pg=c.createRadialGradient(x,y,0,x,y,s);pg.addColorStop(0,`rgba(${l},${.35*k})`);pg.addColorStop(1,`rgba(${l},0)`);c.fillStyle=pg;c.beginPath();c.arc(x,y,s,0,TAU);c.fill();
 }
 // granulazione scintillante
 const slot=Math.floor(t*6);
 for(let i=0;i<26;i++){const a=h1(slot*97+i*13+seed)*TAU,rr=R*Math.sqrt(h1(slot*31+i*7+seed))*.95;c.fillStyle=`rgba(${l},${.12+.18*h1(slot+i)})`;c.fillRect(Math.cos(a)*rr,Math.sin(a)*rr,R*.03,R*.03)}
 c.restore();
 // bordo sfumato: anello di luce che ammorbidisce la circonferenza
 c.save();c.globalCompositeOperation='lighter';{const ring=c.createRadialGradient(0,0,R*.78,0,0,R*1.32);ring.addColorStop(0,`rgba(${m},0)`);ring.addColorStop(.5,`rgba(${l},.38)`);ring.addColorStop(1,`rgba(${m},0)`);c.fillStyle=ring;c.beginPath();c.arc(0,0,R*1.32,0,TAU);c.fill()}c.restore();
 // protuberanze e brillamenti sul bordo
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
 for(let i=0;i<6;i++){
  const P=5+i*1.9+h1(seed+i)*3,off=h1(seed*3+i)*P,cyc=Math.floor((t+off)/P),ph=((t+off)/P)%1;
  const life=Math.sin(Math.PI*ph),a=h1(seed+cyc*17+i*101)*TAU,span=.2+.25*h1(cyc+i),hgt=R*(.1+.3*h1(cyc*3+i))*(.3+.7*Math.min(1,ph*2.2));
  const a1=a-span/2,a2=a+span/2,x1=Math.cos(a1)*R,y1=Math.sin(a1)*R,x2=Math.cos(a2)*R,y2=Math.sin(a2)*R,cx=Math.cos(a)*(R+hgt*1.5),cy=Math.sin(a)*(R+hgt*1.5);
  for(const [w,al,col] of [[R*.09,.18,m],[R*.045,.45,l],[R*.015,.8,'255,255,255']]){
   c.strokeStyle=`rgba(${col},${al*life})`;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(cx,cy,x2,y2);c.stroke();
  }
  // lampo del brillamento alla base
  if(ph<.18){const f=1-ph/.18,fx=Math.cos(a)*R,fy=Math.sin(a)*R,fg=c.createRadialGradient(fx,fy,0,fx,fy,R*.5*f+R*.05);fg.addColorStop(0,`rgba(255,255,255,${.7*f})`);fg.addColorStop(.3,`rgba(${l},${.4*f})`);fg.addColorStop(1,`rgba(${m},0)`);c.fillStyle=fg;c.beginPath();c.arc(fx,fy,R*.55,0,TAU);c.fill()}
 }
 // espulsione di massa coronale: un guscio che si allontana
 const CP=13+h1(seed)*6,cyc=Math.floor(t/CP),ph=(t/CP)%1;
 if(ph<.55){const k=ph/.55,a=h1(cyc*7+seed)*TAU,rr=R*(1.05+k*2.6),al=(1-k)*.55;
  c.strokeStyle=`rgba(${l},${al})`;c.lineWidth=R*.05*(1-k)+R*.01;c.beginPath();c.arc(0,0,rr,a-.5-k*.25,a+.5+k*.25);c.stroke();
  c.strokeStyle=`rgba(${m},${al*.6})`;c.lineWidth=R*.12*(1-k);c.beginPath();c.arc(0,0,rr*.94,a-.4,a+.4);c.stroke();
  for(let j=0;j<10;j++){const aa=a+(h1(cyc+j)-.5),r2=rr*(.85+.25*h1(cyc*5+j));c.fillStyle=`rgba(255,255,255,${al})`;c.fillRect(Math.cos(aa)*r2,Math.sin(aa)*r2,R*.025,R*.025)}}
 c.restore();
}
window.paintAnimatedStar=paintStar;window.skyBlackHole=blackHole;
paintSystemSun=function(context,system,radius){
 const pal=solarPalettes[system.star]||solarPalettes[0];
 const t=calm()?0:now();
 paintStar(context,radius,pal,(system.id*131+7)|0,t,solarSprite(system));
};

/* ═════════ Fenomeni ═════════ */
function blackHole(c,x,y,r,t,hue,seed){
 const tilt=.32,rot=t*.9;
 c.save();c.translate(x,y);
 // alone di lente gravitazionale
 let g=c.createRadialGradient(0,0,r*.6,0,0,r*3.2);g.addColorStop(0,`hsla(${hue},90%,70%,.35)`);g.addColorStop(.4,`hsla(${hue+20},80%,50%,.12)`);g.addColorStop(1,'rgba(0,0,0,0)');
 c.fillStyle=g;c.beginPath();c.arc(0,0,r*3.2,0,TAU);c.fill();
 // getti polari che pulsano
 const jet=.5+.5*Math.sin(t*2.6+seed);
 c.save();c.globalCompositeOperation='lighter';
 for(const s of [-1,1]){const jg=c.createLinearGradient(0,0,0,s*r*4.5);jg.addColorStop(0,`hsla(${hue+180},100%,85%,${.55*jet+.2})`);jg.addColorStop(1,'rgba(120,180,255,0)');c.fillStyle=jg;
  c.beginPath();c.moveTo(-r*.08,0);c.lineTo(r*.08,0);c.lineTo(r*.28,s*r*4.5);c.lineTo(-r*.28,s*r*4.5);c.fill();
  for(let k=0;k<3;k++){const p=((t*1.4+k/3+seed)%1);c.fillStyle=`rgba(220,240,255,${(1-p)*.8})`;c.beginPath();c.arc((h1(k+seed)-.5)*r*.2,s*p*r*4.2,r*.07,0,TAU);c.fill()}}
 c.restore();
 // disco: metà posteriore
 const disk=(from,to,back)=>{
  const RINGS=r<10?3:6,SEG=Math.max(10,Math.min(36,Math.round(r*2)));
  for(let ring=0;ring<RINGS;ring++){const rr=r*(1.25+ring*.28*6/RINGS),w=r*.22*6/RINGS;
   c.lineWidth=w;
   for(let s=0;s<SEG;s++){const a0=from+(to-from)*s/SEG,a1=from+(to-from)*(s+1)/SEG,am=(a0+a1)/2;
    const doppler=.55+.45*Math.cos(am+rot*0-Math.PI);const swirl=.6+.4*Math.sin(am*3-rot*(2-ring*.2)+ring);
    const L=Math.min(92,45+doppler*40+ring*-3),A=(back?.55:.85)*(1-ring*.12)*swirl;
    c.strokeStyle=`hsla(${hue-ring*6},95%,${L}%,${A})`;c.beginPath();c.ellipse(0,0,rr,rr*tilt,0,a0,a1+.01);c.stroke()}}
 };
 c.save();c.globalCompositeOperation='lighter';disk(Math.PI,TAU,true);c.restore();
 // arco di luce piegato sopra l'orizzonte (immagine del disco posteriore)
 c.save();c.globalCompositeOperation='lighter';c.strokeStyle=`hsla(${hue+10},100%,75%,.55)`;c.lineWidth=r*.18;c.beginPath();c.ellipse(0,-r*.05,r*1.18,r*1.05,0,Math.PI*1.05,Math.PI*1.95);c.stroke();c.restore();
 // orizzonte degli eventi e anello fotonico
 c.fillStyle='#000';c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
 c.strokeStyle=`hsla(${hue+30},100%,88%,${.75+.25*Math.sin(t*5+seed)})`;c.lineWidth=Math.max(1,r*.07);c.beginPath();c.arc(0,0,r*1.04,0,TAU);c.stroke();
 // disco: metà anteriore
 c.save();c.globalCompositeOperation='lighter';disk(0,Math.PI,false);
 // grumi caldi che orbitano
 for(let k=0;k<5;k++){const a=rot*(1.6-k*.15)+k*1.3,rr=r*(1.35+k*.25),px=Math.cos(a)*rr,py=Math.sin(a)*rr*tilt;if(Math.sin(a)<0)continue;c.fillStyle='rgba(255,250,230,.85)';c.beginPath();c.arc(px,py,r*.09,0,TAU);c.fill()}
 c.restore();
 c.restore();
}
function nebula(c,x,y,r,t,hue,seed){
 c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
 for(let i=0;i<9;i++){const a=h1(seed+i)*TAU+t*.05*(i%2?1:-1),d=r*.9*h1(seed*3+i),px=Math.cos(a)*d+Math.sin(t*.3+i)*r*.12,py=Math.sin(a)*d*.75+Math.cos(t*.25+i)*r*.1;
  const s=r*(.7+.8*h1(seed+i*7))*(1+.08*Math.sin(t*.7+i)),hh=hue+(i%3)*35;
  const g=c.createRadialGradient(px,py,0,px,py,s);g.addColorStop(0,`hsla(${hh},85%,65%,.30)`);g.addColorStop(.5,`hsla(${hh+20},80%,45%,.12)`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(px,py,s,0,TAU);c.fill()}
 // stelle neonate che si accendono
 for(let i=0;i<10;i++){const b=.5+.5*Math.sin(t*(1.5+h1(i+seed)*3)+i*2);c.fillStyle=`rgba(255,255,255,${.3+.7*b})`;const px=(h1(seed+i*11)-.5)*r*1.8,py=(h1(seed+i*17)-.5)*r*1.3;c.fillRect(px,py,Math.max(1,r*.06*b),Math.max(1,r*.06*b))}
 c.restore();
}
function anomaly(c,x,y,r,t,hue,seed){
 c.save();c.translate(x,y);c.globalCompositeOperation='lighter';
 for(let k=0;k<4;k++){const p=((t*.45+k/4)%1),rr=r*(.3+p*2.2);c.strokeStyle=`hsla(${hue},100%,70%,${(1-p)*.7})`;c.lineWidth=Math.max(1,r*.08*(1-p));c.beginPath();c.ellipse(0,0,rr,rr*.8,t*.2,0,TAU);c.stroke()}
 const core=.6+.4*Math.sin(t*7+seed);const g=c.createRadialGradient(0,0,0,0,0,r*.9);g.addColorStop(0,`rgba(255,255,255,${core})`);g.addColorStop(.4,`hsla(${hue},100%,65%,${core*.7})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r*.9,0,TAU);c.fill();
 // scariche
 const slot=Math.floor(t*8);
 if(h1(slot+seed)<.6){c.strokeStyle=`hsla(${hue+40},100%,85%,.85)`;c.lineWidth=Math.max(1,r*.05);for(let b=0;b<2;b++){let a=h1(slot*3+b+seed)*TAU,px=0,py=0;c.beginPath();c.moveTo(0,0);for(let s=1;s<=5;s++){a+=(h1(slot*7+s*13+b)-.5)*1.2;px+=Math.cos(a)*r*.35;py+=Math.sin(a)*r*.35;c.lineTo(px,py)}c.stroke()}}
 c.restore();
}
function relic(c,x,y,r,t,hue,seed){
 c.save();c.translate(x,y);
 // scansione
 c.save();c.globalCompositeOperation='lighter';const sa=t*1.2;const sg=c.createRadialGradient(0,0,0,0,0,r*2.6);sg.addColorStop(0,`hsla(${hue},80%,60%,.25)`);sg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sg;c.beginPath();c.moveTo(0,0);c.arc(0,0,r*2.6,sa,sa+.6);c.fill();c.restore();
 c.rotate(Math.sin(t*.2+seed)*.4);
 c.fillStyle='#6c7480';c.fillRect(-r*1.2,-r*.22,r*2.4,r*.44);c.fillStyle='#4a515b';c.fillRect(-r*.4,-r*.7,r*.8,r*1.4);
 c.fillStyle='#2b3038';c.fillRect(r*.5,-r*.22,r*.2,r*.44);c.fillStyle='#8a929e';c.fillRect(-r*1.2,-r*.22,r*2.4,r*.08);
 const blink=Math.floor(t*2+seed)%3===0;c.fillStyle=blink?'#ffdd88':'#5a4a2a';c.beginPath();c.arc(0,-r*.7,Math.max(1.2,r*.14),0,TAU);c.fill();
 if(blink){c.globalCompositeOperation='lighter';const g=c.createRadialGradient(0,-r*.7,0,0,-r*.7,r);g.addColorStop(0,'rgba(255,220,140,.6)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(0,-r*.7,r,0,TAU);c.fill()}
 c.restore();
}
const HUES=[285,30,180,215];
function drawPhenomenon(c,p,x,y,r,t){
 const seed=p.id*977+13,hue=p.hiddenCouncil?290:HUES[p.id%4];
 if(p.kind==='Singolarità')blackHole(c,x,y,r,t,p.hiddenCouncil?280:25+(p.id%3)*8,seed);
 else if(p.kind==='Nebulosa')nebula(c,x,y,r*1.6,t,hue,seed);
 else if(p.kind==='Anomalia')anomaly(c,x,y,r,t,hue,seed);
 else relic(c,x,y,r*.9,t,hue,seed);
}
window.drawAnimatedPhenomenon=drawPhenomenon;
drawPhenomena=function(){
 const z=state.galaxyZoom,ox=W/2-state.galaxyX*z,oy=H/2-state.galaxyY*z,t=calm()?0:now();
 ctx.save();ctx.textAlign='center';
 for(const p of galacticPhenomena){
  if(p.hiddenCouncil&&(state.charter?.trail||0)<2||!phenomenonKnown(p))continue;
  const x=ox+p.x*z,y=oy+p.y*z;if(x<-80||x>W+80||y<-80||y>H+80)continue;
  const r=Math.max(4,Math.min(20,12*z+4));
  drawPhenomenon(ctx,p,x,y,r,t);
  if(z>.16){ctx.font='10px monospace';ctx.fillStyle='#c8d8ee';ctx.globalCompositeOperation='source-over';ctx.fillText((phenomenaFound().includes(p.id)?'✓ ':'✧ ')+p.kind,x,y+r*2.2+12)}
 }
 ctx.restore();
};
// Primo piano animato quando apri un fenomeno.
const _phen=phenomenonMenu;
phenomenonMenu=function(p){
 _phen(p);
 try{
  const cv=document.createElement('canvas');cv.width=640;cv.height=260;cv.className='phenomenon-view';
  panel.querySelector('h2')?.after(cv);
  const c=cv.getContext('2d'),stars=Array.from({length:140},(_,i)=>[h1(i*3+p.id)*640,h1(i*7+p.id)*260,h1(i*11)]);
  const frame=()=>{if(!cv.isConnected)return;const t=now();
   c.globalCompositeOperation='source-over';c.fillStyle='#03050c';c.fillRect(0,0,640,260);
   for(const [sx,sy,b] of stars){c.fillStyle=`rgba(255,255,255,${.2+.6*b*(.6+.4*Math.sin(t*2+sx))})`;c.fillRect(sx,sy,b>.85?2:1,b>.85?2:1)}
   drawPhenomenon(c,p,320,130,p.kind==='Nebulosa'?70:p.kind==='Relitto antico'?46:36,t);
   if(!calm())requestAnimationFrame(frame)};
  requestAnimationFrame(frame);
 }catch(e){}
};
const css=document.createElement('style');css.textContent='.phenomenon-view{display:block;width:100%;max-width:640px;height:auto;margin:6px auto;border:2px solid #3a4a66;border-radius:4px;background:#03050c}';
document.head.appendChild(css);
})();
