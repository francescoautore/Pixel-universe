// Baleniere cosmiche per civiltà: vista dall'alto, prua in su. whalerSprite2(color,style,cls,seed) → canvas 96×128
function whalerSprite2(color,style,cls,seed){
 const W=96,H=128,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');const TAU=Math.PI*2;
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgb=(a,k=1,al=1)=>'rgba('+a.map(v=>Math.max(0,Math.min(255,Math.round(v*k)))).join(',')+','+al+')';
 const col=hex(color),steel=style==='bio'?[70,62,52]:style==='brute'?[58,62,70]:[78,72,64];
 const P={hunter:{L:.6,Wd:.32,cranes:0,reels:1},whaler:{L:.8,Wd:.42,cranes:1,reels:2},factory:{L:.94,Wd:.56,cranes:2,reels:3}}[cls];
 const cx=W/2,top=H*(1-P.L)/2+6,bot=top+H*P.L-6,half=W*P.Wd/2;
 // motori
 const eg=c.createLinearGradient(0,bot,0,bot+12);eg.addColorStop(0,rgb(col,1.2,.9));eg.addColorStop(1,rgb(col,1,0));c.fillStyle=eg;
 for(const dx of cls==='hunter'?[-half*.35,half*.35]:[-half*.6,-half*.2,half*.2,half*.6]){c.beginPath();c.moveTo(cx+dx-3,bot);c.lineTo(cx+dx,bot+12);c.lineTo(cx+dx+3,bot);c.fill()}
 // scafo tozzo da rimorchiatore: prua smussata, poppa larga con rampa di scuoiatura
 const hull=()=>{c.beginPath();c.moveTo(cx-half*.45,top);c.lineTo(cx+half*.45,top);c.quadraticCurveTo(cx+half,top+H*.06,cx+half,top+H*.2);c.lineTo(cx+half,bot);c.lineTo(cx-half,bot);c.lineTo(cx-half,top+H*.2);c.quadraticCurveTo(cx-half,top+H*.06,cx-half*.45,top);c.closePath()};
 hull();const g=c.createLinearGradient(cx-half,0,cx+half,0);g.addColorStop(0,rgb(steel,.6));g.addColorStop(.5,rgb(steel,1.4));g.addColorStop(1,rgb(steel,.55));c.fillStyle=g;c.fill();
 c.save();hull();c.clip();
 // rivetti e lamiere
 c.strokeStyle=rgb(steel,.5);c.lineWidth=.8;for(let y=top+6;y<bot;y+=7){c.beginPath();c.moveTo(cx-half,y);c.lineTo(cx+half,y);c.stroke()}
 // strisce di pericolo gialle e nere sui bordi
 for(const sd of [-1,1]){for(let y=top;y<bot;y+=6){c.fillStyle=((y-top)/6|0)%2?'#1a1a1a':'#e2b23a';c.fillRect(sd<0?cx-half:cx+half-4,y,4,6)}}
 // rampa di poppa (scivolo) con le catene
 const rw=half*.7;c.fillStyle='rgba(20,22,26,.9)';c.fillRect(cx-rw/2,bot-H*.22,rw,H*.22);c.strokeStyle='#777';c.lineWidth=.8;for(let y=bot-H*.21;y<bot;y+=3){c.beginPath();c.moveTo(cx-rw/2+2,y);c.lineTo(cx+rw/2-2,y);c.stroke()}
 c.fillStyle=rgb(col,1,.25);c.fillRect(cx-rw/2,bot-H*.22,rw,H*.22);c.restore();
 hull();c.strokeStyle=style==='bio'?rgb(col,.9):'#2a2a2a';c.lineWidth=1.4;c.stroke();
 // ponte di comando
 const bw=half*.8,by=top+H*P.L*.32;c.fillStyle=rgb(steel,.8);c.fillRect(cx-bw/2,by,bw,H*.09);c.strokeStyle='#222';c.strokeRect(cx-bw/2,by,bw,H*.09);
 for(let k=0;k<4;k++){c.fillStyle='rgba(150,220,255,.85)';c.fillRect(cx-bw/2+3+k*(bw-6)/4,by+2,(bw-6)/4-2,3)}
 // fumaiolo con la tinta della civiltà
 c.fillStyle=rgb(col,.9);c.beginPath();c.arc(cx,by+H*.07,3.4,0,TAU);c.fill();c.fillStyle='#111';c.beginPath();c.arc(cx,by+H*.07,1.6,0,TAU);c.fill();
 // rocchetti del cavo (argani)
 for(let k=0;k<P.reels;k++){const y=top+H*P.L*(.52+.14*k);for(const sd of P.reels>1?[-1,1]:[0]){const x=cx+sd*half*.45;c.fillStyle='#3a3a3a';c.beginPath();c.arc(x,y,5,0,TAU);c.fill();c.strokeStyle='#c9a36a';c.lineWidth=1;for(let r=1.5;r<5;r+=1.2){c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}}}
 // gru laterali con bracci sporgenti
 for(let k=0;k<P.cranes;k++)for(const sd of [-1,1]){const y=top+H*P.L*(.45+.2*k),x=cx+sd*half*.8;c.strokeStyle='#e2b23a';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+sd*half*.55,y-6);c.stroke();c.fillStyle='#e2b23a';c.beginPath();c.arc(x,y,2.5,0,TAU);c.fill();
  c.strokeStyle='#999';c.lineWidth=.6;c.beginPath();c.moveTo(x+sd*half*.55,y-6);c.lineTo(x+sd*half*.55,y+4);c.stroke();c.fillStyle='#bbb';c.fillRect(x+sd*half*.55-1.5,y+4,3,2)}
 // cannone-fiocina a prua, con la fiocina caricata e il cavo
 const gy=top+6;c.fillStyle='#2b2b2b';c.beginPath();c.arc(cx,gy+4,5.5,0,TAU);c.fill();c.fillStyle='#555';c.fillRect(cx-1.8,gy-12,3.6,14);
 c.strokeStyle='#d8d8d8';c.lineWidth=1.2;c.beginPath();c.moveTo(cx,gy-12);c.lineTo(cx,gy-20);c.stroke();c.fillStyle='#e8e8e8';c.beginPath();c.moveTo(cx,gy-23);c.lineTo(cx+3,gy-17);c.lineTo(cx-3,gy-17);c.fill();
 c.strokeStyle='rgba(201,163,106,.8)';c.lineWidth=.7;c.beginPath();c.moveTo(cx,gy+2);c.quadraticCurveTo(cx+half*.4,gy+20,cx+half*.45,top+H*P.L*.52);c.stroke();
 if(cls!=='hunter'){for(const sd of [-1,1]){c.fillStyle='#2b2b2b';c.beginPath();c.arc(cx+sd*half*.62,top+H*.13,3.5,0,TAU);c.fill();c.fillStyle='#555';c.fillRect(cx+sd*half*.62-1.2,top+H*.13-9,2.4,9)}}
 // luci di lavoro
 c.fillStyle='rgba(255,230,150,.9)';for(const sd of [-1,1]){c.beginPath();c.arc(cx+sd*half*.9,top+H*.2,1.4,0,TAU);c.fill()}
 return cv}
