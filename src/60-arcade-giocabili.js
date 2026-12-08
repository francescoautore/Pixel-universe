/* ───────── v5.9.14 · Cabinati della fortezza giocabili davvero + tavolo da ping pong ─────────
   window.__fzArcade(g): 0 GALAXY RAID (sparatutto), 1 MAZE MUNCH (labirinto), 2 NEON RACER (corsa), 3 PING PONG.
   Schermo logico 240×320 ingrandito a pixel; record in state.arcadeHi. */
(function(){
'use strict';
const W=240,H=320,R=Math.random,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const NAMES=['GALAXY RAID','MAZE MUNCH','NEON RACER','PING PONG'];
const ACC=['#ff50b4','#5adcff','#ffc850','#7dffa0'];
const HELP=['Trascina per muovere la nave · spara da sola finché tieni premuto','Scorri col dito (o usa le frecce) per cambiare direzione','Trascina a destra e a sinistra per sterzare · prendi il carburante ⛽','Trascina per muovere la racchetta · più è veloce il gesto, più forte è il colpo'];
let el=null,cv,c,G=null,raf=0,last=0,actx=null;
const inp={down:false,x:W/2,y:H/2,vx:0,sw:-1,tap:false,k:{},lx:0,lt:0,ax:0,ay:0};

function hiOf(g){try{return ((typeof state!=='undefined'&&state||{}).arcadeHi||{})[g]||0}catch(e){return 0}}
function saveHi(g,v){try{const st=typeof state!=='undefined'?state:null;if(!st)return false;if(!st.arcadeHi)st.arcadeHi={};if(v>(st.arcadeHi[g]||0)){st.arcadeHi[g]=v;return true}}catch(e){}return false}
function beep(f,d,type,v,slide){try{
 actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
 const t=actx.currentTime,o=actx.createOscillator(),g=actx.createGain();o.type=type||'square';o.frequency.setValueAtTime(f,t);
 if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+(d||.08));
 let mix=1;try{if(typeof audioMix==='function')mix=audioMix().sfx}catch(e){}
 g.gain.setValueAtTime((v||.05)*mix,t);g.gain.exponentialRampToValueAtTime(.0001,t+(d||.08));o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+(d||.08)+.02)}catch(e){}}
function txt(s,x,y,col,size,al){c.font='bold '+(size||10)+'px monospace';c.textAlign=al||'center';c.textBaseline='middle';c.fillStyle='#000';c.fillText(s,x+1,y+1);c.fillStyle=col||'#fff';c.fillText(s,x,y)}
function spr(rows,col){const k=document.createElement('canvas');k.width=rows[0].length;k.height=rows.length;const q=k.getContext('2d');q.fillStyle=col;rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]!=='.')q.fillRect(x,y,1,1)});return k}
function boom(G,x,y,col,n){for(let i=0;i<(n||14);i++){const a=R()*6.283,s=30+R()*90;G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:.5+R()*.4,col})}}
function stepParts(G,dt){for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt}G.parts=G.parts.filter(p=>p.t>0)}
function drawParts(G){for(const p of G.parts){c.globalAlpha=clamp(p.t*2,0,1);c.fillStyle=p.col;c.fillRect(p.x|0,p.y|0,2,2)}c.globalAlpha=1}
function dirKey(){const k=inp.k;return k.ArrowLeft||k.a?2:k.ArrowRight||k.d?0:k.ArrowUp||k.w?3:k.ArrowDown||k.s?1:-1}
function steerKey(){const k=inp.k;return (k.ArrowRight||k.d?1:0)-(k.ArrowLeft||k.a?1:0)}

/* ════════ 0 · GALAXY RAID ════════ */
const INV=[
 [['..XXXX..','.XXXXXX.','XX.XX.XX','XXXXXXXX','.X.XX.X.','X......X'],['..XXXX..','.XXXXXX.','XX.XX.XX','XXXXXXXX','..X..X..','.X....X.']],
 [['.X....X.','..XXXX..','.XX.XX.X','XXXXXXXX','X.XXXX.X','X.X..X.X'],['.X....X.','X.XXXX.X','XXX.XX.X','XXXXXXXX','.XXXXXX.','.X....X.']],
 [['...XX...','..XXXX..','.XX..XX.','XXXXXXXX','..X..X..','.X.XX.X.'],['...XX...','..XXXX..','.XX..XX.','XXXXXXXX','.X.XX.X.','X......X']]];
const INVC=['#ff5ab4','#5adcff','#ffd25a'];
let INVS=null,SHIP=null;
const raid={
 init(G){if(!INVS){INVS=INV.map((fr,i)=>fr.map(r=>spr(r,INVC[i])));SHIP=spr(['...XX...','...XX...','..XXXX..','.XXXXXX.','XXXXXXXX','XX.XX.XX','X..XX..X'],'#e8f4ff')}
  G.px=W/2;G.lives=3;G.wave=0;G.bul=[];G.eb=[];G.inv=2;G.fireT=0;G.diveT=2;G.stars=[...Array(50)].map(()=>({x:R()*W,y:R()*H,s:10+R()*40}));raid.wave(G)},
 wave(G){G.wave++;G.en=[];for(let r=0;r<4;r++)for(let k=0;k<8;k++)G.en.push({col:k,row:r,type:r===0?2:r<2?1:0,st:'form',x:W/2,y:-30-r*20,t:0});G.inv=Math.max(G.inv,1.2);if(G.wave>1)beep(660,.25,'triangle',.06,400)},
 slot(G,e){return [W/2+(e.col-3.5)*22+Math.sin(G.t*.8)*16,44+e.row*18+Math.sin(G.t*1.3+e.col)*2]},
 step(G,dt){
  for(const s of G.stars){s.y+=s.s*dt;if(s.y>H){s.y=0;s.x=R()*W}}
  const kx=steerKey();let tx=inp.down?inp.x:G.px+kx*60;G.px+=clamp(tx-G.px,-260*dt,260*dt);G.px=clamp(G.px,10,W-10);
  G.fireT-=dt;if((inp.down||inp.k[' '])&&G.fireT<=0&&G.bul.length<3&&G.dead===undefined){G.bul.push({x:G.px,y:H-34});G.fireT=.22;beep(880,.05,'square',.03,-500)}
  for(const b of G.bul)b.y-=310*dt;G.bul=G.bul.filter(b=>b.y>-6);
  const spd=1+G.wave*.08;
  G.diveT-=dt;if(G.diveT<=0){G.diveT=Math.max(.6,2.2-G.wave*.18)*(.6+R()*.8);const f=G.en.filter(e=>e.st==='form');if(f.length){const e=f[(R()*f.length)|0];e.st='dive';e.t=0;e.sx=e.x;e.sy=e.y;e.side=R()<.5?-1:1;beep(300,.3,'sawtooth',.025,-200)}}
  for(const e of G.en){const [sx,sy]=raid.slot(G,e);
   if(e.st==='form'){e.x+=(sx-e.x)*Math.min(1,dt*4);e.y+=(sy-e.y)*Math.min(1,dt*3);if(R()<dt*.02*G.wave&&e.y>20)G.eb.push({x:e.x,y:e.y+4,vx:0,vy:110+G.wave*8})}
   else if(e.st==='dive'){e.t+=dt*spd;e.y=e.sy+e.t*e.t*30+e.t*70;e.x=e.sx+Math.sin(e.t*2.6)*50*e.side+(G.px-e.sx)*Math.min(1,e.t*.45);
    if(R()<dt*1.4&&e.y<H-80)G.eb.push({x:e.x,y:e.y+4,vx:(G.px-e.x)*.3,vy:130+G.wave*10});
    if(e.y>H+12){e.st='back';e.y=-14}}
   else{e.x+=(sx-e.x)*Math.min(1,dt*3);e.y+=(sy-e.y)*Math.min(1,dt*3);if(Math.abs(sy-e.y)<2)e.st='form'}}
  for(const b of G.eb){b.x+=b.vx*dt;b.y+=b.vy*dt}G.eb=G.eb.filter(b=>b.y<H+6);
  for(const b of G.bul)for(const e of G.en)if(!e.hit&&!b.hit&&Math.abs(b.x-e.x)<6&&Math.abs(b.y-e.y)<5){e.hit=b.hit=1;G.score+=(e.type===2?150:e.type===1?80:50)*(e.st==='dive'?2:1);boom(G,e.x,e.y,INVC[e.type]);beep(180,.12,'square',.05,-120)}
  G.en=G.en.filter(e=>!e.hit);G.bul=G.bul.filter(b=>!b.hit);
  G.inv-=dt;
  if(G.dead!==undefined){G.dead-=dt;if(G.dead<=0){delete G.dead;if(G.lives<=0)return over(G);G.inv=2;G.eb=[]}}
  else if(G.inv<=0){const py=H-28;let hit=false;for(const b of G.eb)if(Math.abs(b.x-G.px)<5&&Math.abs(b.y-py)<6)hit=true;for(const e of G.en)if(Math.abs(e.x-G.px)<8&&Math.abs(e.y-py)<7){hit=true;e.hit=1}
   if(hit){G.lives--;G.dead=1.4;boom(G,G.px,py,'#fff',30);boom(G,G.px,py,'#ff8030',20);beep(120,.6,'sawtooth',.08,-90)}}
  if(!G.en.length)raid.wave(G);
  stepParts(G,dt)},
 draw(G){c.fillStyle='#02020a';c.fillRect(0,0,W,H);for(const s of G.stars){c.fillStyle=s.s>35?'#aab':'#445';c.fillRect(s.x|0,s.y|0,1,1)}
  const fr=((G.t*2)|0)%2;for(const e of G.en){const k=INVS[e.type][fr];c.drawImage(k,(e.x-4)|0,(e.y-3)|0)}
  c.fillStyle='#fff';for(const b of G.bul)c.fillRect(b.x|0,(b.y-3)|0,1,5);c.fillStyle='#ff6040';for(const b of G.eb)c.fillRect((b.x-1)|0,(b.y-2)|0,2,4);
  if(G.dead===undefined&&(G.inv<=0||((G.t*10)|0)%2))c.drawImage(SHIP,(G.px-4)|0,H-32);
  drawParts(G);for(let i=0;i<G.lives;i++)c.drawImage(SHIP,6+i*11,H-10);txt('ONDATA '+G.wave,W-6,H-6,'#888',8,'right')}
};

/* ════════ 1 · MAZE MUNCH ════════ */
const MAZE=['###################','#........#........#','#o##.###.#.###.##o#','#.................#','#.##.#.#####.#.##.#','#....#...#...#....#','####.###.#.###.####','   #.#.......#.#   ','####.#.##-##.#.####','.......#   #.......','####.#.#####.#.####','   #.#.......#.#   ','####.#.#####.#.####','#........#........#','#.##.###.#.###.##.#','#o.#.....P.....#.o#','##.#.#.#####.#.#.##','#....#...#...#....#','#.######.#.######.#','#.................#','###################'];
const MC=19,MR=21,TS=12,OX=6,OY=34,DIRS=[[1,0],[0,1],[-1,0],[0,-1]];
const GHC=['#ff4040','#ffa0d0','#40e0ff','#ffb040'];
const munch={
 init(G){G.lives=3;G.lvl=0;munch.level(G)},
 level(G){G.lvl++;G.dots=new Set();G.pw=new Set();
  MAZE.forEach((r,y)=>{for(let x=0;x<MC;x++){if(r[x]==='.')G.dots.add(x+','+y);if(r[x]==='o')G.pw.add(x+','+y)}});munch.reset(G)},
 reset(G){G.p={x:9,y:15,d:2,want:2};G.gh=[0,1,2,3].map(i=>({x:8+(i%3),y:9,d:3,home:i===0?0:1.5+i*2.5,i}));G.gh[0].x=9;G.gh[0].y=7;G.fright=0;G.chain=0;G.ready=1.5},
 wall(x,y,ghost){if(y===9&&(x<0||x>=MC))return false;const ch=(MAZE[y]||'')[(x+MC)%MC];return ch==='#'||ch===undefined||(ch==='-'&&!ghost)},
 move(G,e,sp,dt,choose){let rem=sp*dt,g=0;while(rem>1e-6&&g++<6){
   if(Math.abs(e.x-Math.round(e.x))<1e-4&&Math.abs(e.y-Math.round(e.y))<1e-4){e.x=Math.round(e.x);e.y=Math.round(e.y);if(e.x<-1)e.x=MC-1;if(e.x>MC)e.x=0;choose(e);if(e.d<0)return;const[dx,dy]=DIRS[e.d];if(munch.wall(e.x+dx,e.y+dy,e.i!==undefined)){e.d=-1;return}}
   if(e.d<0)return;const[dx,dy]=DIRS[e.d];
   const to=dx>0?Math.floor(e.x+1e-4)+1-e.x:dx<0?e.x-(Math.ceil(e.x-1e-4)-1):dy>0?Math.floor(e.y+1e-4)+1-e.y:e.y-(Math.ceil(e.y-1e-4)-1);
   const m=Math.min(rem,to);e.x+=dx*m;e.y+=dy*m;rem-=m;if(m>=to-1e-6){e.x=Math.round(e.x);e.y=Math.round(e.y)}}},
 step(G,dt){
  if(G.ready>0){G.ready-=dt;return}
  if(G.dying!==undefined){G.dying-=dt;if(G.dying<=0){delete G.dying;if(G.lives<=0)return over(G);munch.reset(G)}return}
  const p=G.p,dk=dirKey();if(inp.sw>=0)p.want=inp.sw;if(dk>=0)p.want=dk;inp.sw=-1;
  if(p.d>=0&&p.want===(p.d+2)%4)p.d=p.want;
  const sp=5+G.lvl*.35;
  munch.move(G,p,sp,dt,e=>{const[dx,dy]=DIRS[e.want];if(!munch.wall(e.x+dx,e.y+dy,false))e.d=e.want;else if(e.d>=0){const[ex,ey]=DIRS[e.d];if(munch.wall(e.x+ex,e.y+ey,false))e.d=-1}});
  const key=Math.round(p.x)+','+Math.round(p.y);
  if(G.dots.delete(key)){G.score+=10;if((G.t*8|0)%2)beep(520,.04,'triangle',.03)}
  if(G.pw.delete(key)){G.score+=50;G.fright=Math.max(3,7-G.lvl*.5);G.chain=0;beep(200,.3,'triangle',.06,500)}
  if(G.fright>0)G.fright-=dt;
  for(const g of G.gh){
   if(g.home>0){g.home-=dt;if(g.home<=0){g.x=9;g.y=7;g.d=2}continue}
   const fr=G.fright>0&&!g.eaten,sp2=fr?3:4.4+G.lvl*.3;
   munch.move(G,g,sp2,dt,e=>{const opts=[];for(let d=0;d<4;d++){if(d===(e.d+2)%4)continue;const[dx,dy]=DIRS[d];if(!munch.wall(e.x+dx,e.y+dy,false))opts.push(d)}
    if(!opts.length){e.d=(e.d+2)%4;return}
    if(fr){e.d=opts[(R()*opts.length)|0];return}
    let tx=p.x,ty=p.y;if(e.i===1){const[dx,dy]=DIRS[Math.max(0,p.d)];tx+=dx*4;ty+=dy*4}else if(e.i===2){tx=2*p.x-G.gh[0].x;ty=2*p.y-G.gh[0].y}else if(e.i===3&&Math.hypot(p.x-e.x,p.y-e.y)<7){tx=0;ty=MR}
    if(R()<.08){e.d=opts[(R()*opts.length)|0];return}
    let best=opts[0],bd=1e9;for(const d of opts){const[dx,dy]=DIRS[d],dd=(e.x+dx-tx)**2+(e.y+dy-ty)**2;if(dd<bd){bd=dd;best=d}}e.d=best});
   if(Math.abs(g.x-p.x)+Math.abs(g.y-p.y)<.7){
    if(fr){G.chain++;G.score+=200*G.chain;g.home=4;g.x=8+(g.i%3);g.y=9;beep(900,.25,'square',.05,-700)}
    else{G.lives--;G.dying=1.6;beep(500,1.2,'sawtooth',.07,-440);return}}}
  if(!G.dots.size&&!G.pw.size){G.score+=500;beep(700,.4,'triangle',.06,600);munch.level(G)}},
 draw(G){c.fillStyle='#000';c.fillRect(0,0,W,H);
  MAZE.forEach((r,y)=>{for(let x=0;x<MC;x++){const ch=r[x],X=OX+x*TS,Y=OY+y*TS;
   if(ch==='#'){c.fillStyle='#1028a0';c.fillRect(X,Y,TS,TS);c.fillStyle='#000';c.fillRect(X+2,Y+2,TS-4,TS-4);c.fillStyle='#2848ff';
    if(munch.wall(x,y-1,true)===false)c.fillRect(X,Y,TS,1);if(munch.wall(x,y+1,true)===false)c.fillRect(X,Y+TS-1,TS,1);if(munch.wall(x-1,y,true)===false)c.fillRect(X,Y,1,TS);if(munch.wall(x+1,y,true)===false)c.fillRect(X+TS-1,Y,1,TS)}
   else if(ch==='-'){c.fillStyle='#ffb0d0';c.fillRect(X,Y+5,TS,2)}}});
  c.fillStyle='#ffd8b0';for(const k of G.dots){const[x,y]=k.split(',');c.fillRect(OX+x*TS+5,OY+y*TS+5,2,2)}
  if(((G.t*4)|0)%2)for(const k of G.pw){const[x,y]=k.split(',');c.beginPath();c.arc(OX+x*TS+6,OY+y*TS+6,4,0,7);c.fill()}
  const p=G.p,px=OX+p.x*TS+6,py=OY+p.y*TS+6;
  if(G.dying!==undefined){const a=(1.6-G.dying)/1.6*Math.PI;c.fillStyle='#ffe040';c.beginPath();c.moveTo(px,py);c.arc(px,py,5,-Math.PI/2+a,Math.PI*1.5-a);c.fill()}
  else{const m=Math.abs(Math.sin(G.t*14))*.8,ang=[0,Math.PI/2,Math.PI,-Math.PI/2][Math.max(0,p.d)];c.fillStyle='#ffe040';c.beginPath();c.moveTo(px,py);c.arc(px,py,5,ang+m*.5,ang+Math.PI*2-m*.5);c.fill()}
  if(G.dying===undefined)for(const g of G.gh){const gx=OX+g.x*TS+6,gy=OY+g.y*TS+6,fr=G.fright>0;
   c.fillStyle=fr?(G.fright<1.5&&((G.t*6)|0)%2?'#fff':'#2030ff'):GHC[g.i];c.beginPath();c.arc(gx,gy-1,5,Math.PI,0);c.lineTo(gx+5,gy+5);for(let k=0;k<3;k++){c.lineTo(gx+5-k*3.3-1.6,gy+3+((k+(G.t*8|0))%2));c.lineTo(gx+5-(k+1)*3.3,gy+5)}c.fill();
   if(!fr){c.fillStyle='#fff';c.fillRect(gx-4,gy-3,3,3);c.fillRect(gx+1,gy-3,3,3);const[dx,dy]=DIRS[Math.max(0,g.d)];c.fillStyle='#1030c0';c.fillRect(gx-3+dx,gy-2+dy,1,1);c.fillRect(gx+2+dx,gy-2+dy,1,1)}
   else{c.fillStyle='#ffd0a0';c.fillRect(gx-3,gy-2,1,1);c.fillRect(gx+2,gy-2,1,1)}}
  for(let i=0;i<G.lives;i++){c.fillStyle='#ffe040';c.beginPath();c.moveTo(10+i*13,H-14);c.arc(10+i*13,H-14,5,.5,5.8);c.fill()}
  txt('LIVELLO '+G.lvl,W-6,H-14,'#888',8,'right');if(G.ready>0)txt('PRONTI!',W/2,OY+11*TS+6,'#ffe040',11)}
};

/* ════════ 2 · NEON RACER ════════ */
const CARC=['#ff3c8c','#3cf0ff','#b46bff','#ffd23c','#60ff8c'];
const racer={
 init(G){G.lives=3;G.x=W/2;G.sp=0;G.dist=0;G.fuel=100;G.cars=[];G.items=[];G.spawn=1;G.itemT=5;G.crash=0},
 rc(G,y){const d=(G.dist+(H-y))/1;return W/2+44*Math.sin(d/330)+18*Math.sin(d/123)},
 hw(G){return Math.max(46,64-G.dist/4000)},
 step(G,dt){const PY=H-46,hw=racer.hw(G);
  if(G.crash>0){G.crash-=dt;G.sp*=1-dt*2}
  else{const tgt=Math.min(330,150+G.dist/70);G.sp+=(tgt-G.sp)*Math.min(1,dt*.8)}
  const k=steerKey();if(inp.down)G.x+=clamp(inp.x-G.x,-230*dt,230*dt);else G.x+=k*200*dt;
  const off=Math.abs(G.x-racer.rc(G,PY))>hw-7;if(off&&G.crash<=0){G.sp*=1-dt*1.6;if(R()<.6)G.parts.push({x:G.x+(R()-.5)*10,y:PY+8,vx:(R()-.5)*40,vy:G.sp*.3,t:.3,col:'#ffb040'})}
  G.x=clamp(G.x,8,W-8);G.dist+=G.sp*dt;G.score=Math.floor(G.dist/10);
  G.fuel-=dt*(3.2+G.dist/30000);if(G.fuel<=0&&G.done===undefined){G.done=1.5;beep(200,1,'sawtooth',.06,-150)}
  if(G.done!==undefined){G.done-=dt;G.sp*=1-dt*1.5;if(G.done<=0)return over(G,'SENZA CARBURANTE')}
  G.spawn-=dt*(G.sp/180);if(G.spawn<=0){G.spawn=Math.max(.45,1.3-G.dist/9000)*(.6+R()*.8);const l=[-1,0,1][(R()*3)|0];if(!G.cars.some(q=>q.y<20&&q.l===l))G.cars.push({y:-20,l,lt:l,sp:60+R()*70,col:CARC[(R()*CARC.length)|0]})}
  G.itemT-=dt;if(G.itemT<=0){G.itemT=4+R()*4;G.items.push({y:-20,l:[-1,0,1][(R()*3)|0]})}
  for(const q of G.cars){q.y+=(G.sp-q.sp)*dt;if(R()<dt*.15)q.lt=clamp(q.lt+(R()<.5?-1:1),-1,1);q.l+=(q.lt-q.l)*Math.min(1,dt*1.2);q.x=racer.rc(G,q.y)+q.l*hw*.58}
  for(const it of G.items){it.y+=G.sp*dt;it.x=racer.rc(G,it.y)+it.l*hw*.58}
  G.cars=G.cars.filter(q=>q.y<H+30&&q.y>-60);G.items=G.items.filter(i=>i.y<H+20&&!i.got);
  if(G.crash<=0)for(const q of G.cars)if(Math.abs(q.x-G.x)<11&&Math.abs(q.y-PY)<18){G.lives--;G.crash=1.4;boom(G,G.x,PY,'#ff8040',26);boom(G,q.x,q.y,q.col,14);q.y=H+40;beep(90,.5,'sawtooth',.09,-60);if(G.lives<=0){G.done=1.2}break}
  for(const it of G.items)if(Math.abs(it.x-G.x)<12&&Math.abs(it.y-PY)<14){it.got=1;G.fuel=Math.min(100,G.fuel+35);G.score+=0;G.bonus=(G.bonus||0)+1;beep(600,.15,'triangle',.06,500)}
  G.score+=(G.bonus||0)*100;stepParts(G,dt)},
 car(x,y,col,me){c.fillStyle=col;c.fillRect(x-5,y-9,10,18);c.fillStyle='#000';c.fillRect(x-4,y-4,8,5);c.fillStyle='#222';c.fillRect(x-7,y-7,2,5);c.fillRect(x+5,y-7,2,5);c.fillRect(x-7,y+3,2,5);c.fillRect(x+5,y+3,2,5);
  c.fillStyle=me?'#fff8c0':'#ff3030';if(me){c.fillRect(x-4,y-9,2,1);c.fillRect(x+2,y-9,2,1)}else{c.fillRect(x-4,y+8,2,1);c.fillRect(x+2,y+8,2,1)}},
 draw(G){c.fillStyle='#0c0218';c.fillRect(0,0,W,H);const hw=racer.hw(G),sh=G.dist%20;
  c.fillStyle='#2a0a4a';for(let y=-20+sh;y<H;y+=20)c.fillRect(0,y|0,W,1);for(let x=0;x<W;x+=20)c.fillRect(x,0,1,H);
  for(let y=0;y<H;y+=4){const cx=racer.rc(G,y);c.fillStyle='#08080c';c.fillRect((cx-hw)|0,y,(hw*2)|0,4);c.fillStyle='#ff3ca0';c.fillRect((cx-hw)|0,y,2,4);c.fillRect((cx+hw-2)|0,y,2,4);
   if(((y+G.dist)%30)<15){c.fillStyle='#3cf0ff';c.fillRect((cx-hw*.29)|0,y,1,4);c.fillRect((cx+hw*.29)|0,y,1,4)}}
  for(const it of G.items){c.fillStyle='#ffd23c';c.fillRect(it.x-4,it.y-5,8,10);c.fillStyle='#000';txt('F',it.x,it.y,'#c00',7)}
  for(const q of G.cars)racer.car(q.x|0,q.y|0,q.col,false);
  if(G.crash<=0||((G.t*12)|0)%2)racer.car(G.x|0,H-46,'#e8f0ff',true);drawParts(G);
  c.fillStyle='#222';c.fillRect(8,H-12,80,6);c.fillStyle=G.fuel<25&&((G.t*4)|0)%2?'#f33':'#ffd23c';c.fillRect(8,H-12,(80*Math.max(0,G.fuel)/100)|0,6);txt('⛽',96,H-9,'#fff',8,'left');
  for(let i=0;i<G.lives;i++){c.fillStyle='#e8f0ff';c.fillRect(W-12-i*10,H-14,6,9)}txt(((G.sp*.9)|0)+' km/h',W/2+40,H-9,'#3cf0ff',8)}
};

/* ════════ 3 · PING PONG ════════ */
const GR=2.6,PV=-.06,AV=1.06;
function pj(u,v,h){const s=1/(1+1.6*v);return [W/2+u*100*s,30+230*s-h*130*s,s]}
const pong={
 init(G){G.ps=0;G.as=0;G.lvl=1;G.pu=0;G.au=0;G.ball=null;G.serve='p';G.wait=1.2;G.msg='';G.lives=0;G.won=0},
 shoot(G,who,u,h,power){const b={u,v:who==='p'?PV:AV,h,by:who,bounced:false};
  let tv,tu;if(who==='p'){tv=.62+R()*.3;tu=clamp(u*.3+(u-G.pu)*2.4+inp.vx*.004,-.92,.92)}
  else{tv=.06+R()*.34;tu=clamp((G.pu>0?-.6:.6)*R()+(R()-.5)*.6,-.9,.9);const err=.04+power*.25;if(R()<err*(1.2-G.lvl*.06))tv=1.06+R()*.2}
  let T=clamp(1.05-power*.55-(who==='a'?G.lvl*.03:0),.5,1.1),vv,vu,vh;
  for(let k=0;k<12;k++){vv=(tv-b.v)/T;vu=(tu-u)/T;vh=(-h+.5*GR*T*T)/T;const tn=(.5-b.v)/vv,hn=h+vh*tn-.5*GR*tn*tn;if(hn>.14)break;T+=.06}
  b.vv=vv;b.vu=vu;b.vh=vh;G.ball=b;beep(who==='p'?720:560,.05,'square',.05);G.msg=''},
 point(G,toP){if(toP){G.ps++;G.score+=10;beep(880,.2,'triangle',.06,300)}else{G.as++;beep(220,.3,'triangle',.06,-100)}
  G.ball=null;G.wait=1.1;const tot=G.ps+G.as;
  // v6.21 · partita secca contro un avversario vero (trattative): si gioca a 7, poi l'esito torna a chi l'ha chiesta
  if(G.match&&(G.ps>=7||G.as>=7)&&Math.abs(G.ps-G.as)>=2){const won=G.ps>G.as,m=G.match,ps=G.ps,as=G.as;played(3);G.mode='over';G.ot=-99;G.why=(won?'HAI VINTO ':'HAI PERSO ')+ps+'-'+as;G.newHi=false;
   beep(won?520:220,.6,'triangle',.07,won?520:-100);m.done=1;setTimeout(()=>{if(G&&G.match===m)close();try{m.cb(won,ps,as)}catch(e){}},2400);return}if(tot===7&&!G.counted){G.counted=1;played(3)}G.serve=(tot>=20?tot%2:Math.floor(tot/2)%2)?'a':'p';
  if((G.ps>=11||G.as>=11)&&Math.abs(G.ps-G.as)>=2){if(G.ps>G.as){G.won++;G.counted=0;G.score+=100;G.msg='PARTITA VINTA '+G.ps+'-'+G.as;G.lvl++;G.ps=G.as=0;G.wait=2.4;beep(520,.6,'triangle',.07,520)}
   else{G.final=G.ps+'-'+G.as;over(G,'HAI PERSO '+G.ps+'-'+G.as)}}},
 step(G,dt){const k=steerKey();if(inp.down)G.pu+=(clamp((inp.x-W/2)/100,-1.3,1.3)-G.pu)*Math.min(1,dt*12);else G.pu=clamp(G.pu+k*2.6*dt,-1.3,1.3);
  const b=G.ball;
  if(!b){G.wait-=dt;if(G.serve==='a'){G.au+=(0-G.au)*Math.min(1,dt*4);if(G.wait<=0)pong.shoot(G,'a',G.au,.3,0)}else if(G.wait<=0&&(inp.tap||inp.k[' ']||G.wait<-3))pong.shoot(G,'p',G.pu,.3,Math.min(.5,Math.abs(inp.vx)/900));return}
  b.u+=b.vu*dt;b.v+=b.vv*dt;b.vh-=GR*dt;b.h+=b.vh*dt;
  if(b.h<=0&&b.vh<0){const on=Math.abs(b.u)<=1&&b.v>=0&&b.v<=1;
   if(on){const mySide=b.by==='p'?b.v<.5:b.v>.5;if(mySide)return pong.point(G,b.by!=='p');if(b.bounced)return pong.point(G,b.by==='p');b.bounced=true;b.h=0;b.vh=Math.abs(b.vh)*.86;beep(400,.03,'square',.04)}
   else if(b.h<-.6){return pong.point(G,b.by==='p'?b.bounced:!b.bounced)}}
  const pred=b.vv>0?clamp(b.u+b.vu*((AV-b.v)/b.vv),-1.4,1.4):0;const asp=1.25+G.lvl*.22;
  G.au+=clamp((b.vv>0?pred:0)-G.au,-asp*dt,asp*dt);
  if(b.vv<0&&b.v<=PV){if(b.bounced&&Math.abs(b.u-G.pu)<.34&&b.h>-.25){pong.shoot(G,'p',b.u,Math.max(.12,b.h),Math.min(.6,Math.abs(inp.vx)/700))}else pong.point(G,!b.bounced)}
  else if(b.vv>0&&b.v>=AV){if(b.bounced&&Math.abs(b.u-G.au)<.3&&b.h>-.25){const pw=Math.min(.5,.1+G.lvl*.05+R()*.2);pong.shoot(G,'a',b.u,Math.max(.12,b.h),pw)}else pong.point(G,b.bounced)}},
 draw(G){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141018');g.addColorStop(1,'#2a2018');c.fillStyle=g;c.fillRect(0,0,W,H);
  const P=(u,v,h)=>pj(u,v,h);const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()};
  // racchetta della CPU (dietro il tavolo)
  const ap=P(G.au,AV,.16);c.fillStyle='#202020';c.beginPath();c.ellipse(ap[0],ap[1],12*ap[2],13*ap[2],0,0,7);c.fill();c.fillStyle='#3060ff';c.fillRect(ap[0]-1,ap[1]+10*ap[2],2,8*ap[2]);
  poly([P(-1,0,-.06),P(1,0,-.06),P(1,0,0),P(-1,0,0)],'#0c2a20');
  poly([P(-1,0,0),P(1,0,0),P(1,1,0),P(-1,1,0)],'#1a6e50');
  c.strokeStyle='#e8f0e8';c.lineWidth=1;c.beginPath();[[[-1,0],[1,0]],[[1,0],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,0]],[[0,0],[0,1]]].forEach(([a,b2])=>{const p1=P(a[0],a[1],0),p2=P(b2[0],b2[1],0);c.moveTo(p1[0],p1[1]);c.lineTo(p2[0],p2[1])});c.stroke();
  const b=G.ball;const dball=()=>{if(!b)return;if(Math.abs(b.u)<=1&&b.v>=0&&b.v<=1){const sp=P(b.u,b.v,0);c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(sp[0],sp[1],3*sp[2],1.5*sp[2],0,0,7);c.fill()}const bp=P(b.u,b.v,b.h);c.fillStyle='#fff4dc';c.beginPath();c.arc(bp[0],bp[1],Math.max(1.5,3.2*bp[2]),0,7);c.fill()};
  if(b&&b.v>.5)dball();
  const n0=P(-1.08,.5,0),n1=P(1.08,.5,0),n2=P(1.08,.5,.1),n3=P(-1.08,.5,.1);c.fillStyle='rgba(230,230,230,.55)';c.beginPath();c.moveTo(n0[0],n0[1]);c.lineTo(n1[0],n1[1]);c.lineTo(n2[0],n2[1]);c.lineTo(n3[0],n3[1]);c.fill();c.fillStyle='#fff';c.fillRect(n3[0],n3[1]-1,n2[0]-n3[0],2);
  if(!b||b.v<=.5)dball();
  const pp=P(G.pu,PV,.18);c.fillStyle='#c02828';c.beginPath();c.ellipse(pp[0],pp[1],14*pp[2],15*pp[2],0,0,7);c.fill();c.fillStyle='#8a5a30';c.fillRect(pp[0]-2,pp[1]+12*pp[2],4,12);
  txt('TU '+G.ps,40,14,'#ff8080',12);txt(G.as+' '+(G.match?G.match.short:'CPU'),W-40,14,'#80a0ff',12);txt('PARTITA '+G.lvl,W/2,14,'#888',8);
  if(!b&&G.serve==='p'&&G.wait<=0)txt('TOCCA PER SERVIRE',W/2,H-14,'#7dffa0',9);if(G.msg)txt(G.msg,W/2,H/2-60,'#ffe060',11)}
};

const GAMES=[raid,munch,racer,pong];

function start(){G.mode='play';G.score=0;G.parts=[];G.t=0;GAMES[G.g].init(G);beep(440,.08,'square',.05);setTimeout(()=>beep(660,.08,'square',.05),90);setTimeout(()=>beep(880,.12,'square',.05),180)}
function played(g){try{if(typeof state!=='undefined'&&state){state.arcadePlays=state.arcadePlays||{};state.arcadePlays[g]=(state.arcadePlays[g]||0)+1}}catch(e){}}
function over(G,why){played(G.g);G.mode='over';G.ot=0;G.why=why||'GAME OVER';G.newHi=saveHi(G.g,G.score);try{if(G.newHi&&typeof saveGame==='function')saveGame()}catch(e){}}
function frame(t){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(t-(last||t))/1000);last=t;if(!G)return;G.t+=dt;
 if(!inp.down)inp.vx*=Math.pow(.02,dt);
 if(G.mode==='title'){if(inp.tap||inp.k[' ']||inp.k.Enter)start()}
 else if(G.mode==='over'){G.ot+=dt;stepParts(G,dt);if((inp.tap||inp.k.Enter)&&G.ot>1)start()}
 else GAMES[G.g].step(G,dt);
 inp.tap=false;
 c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;
 if(G.mode==='title'){c.fillStyle='#000';c.fillRect(0,0,W,H);for(let i=0;i<40;i++){c.fillStyle=i%3?'#334':'#889';c.fillRect((i*53)%W,(i*97+G.t*20*(1+i%3))%H|0,1,1)}
  txt(NAMES[G.g],W/2,H/2-50,ACC[G.g],18);txt('NEON SYSTEMS · 1984',W/2,H/2-28,'#777',8);txt('RECORD '+hiOf(G.g),W/2,H/2,'#ccc',10);
  if(((G.t*2)|0)%2)txt(G.g===3?'TOCCA PER GIOCARE':'INSERISCI GETTONE · TOCCA',W/2,H/2+40,'#fff',10)}
 else{GAMES[G.g].draw(G);if(G.g!==3){txt('PUNTI '+G.score,6,10,'#fff',9,'left');txt('REC '+Math.max(hiOf(G.g),G.score),W-6,10,ACC[G.g],9,'right')}
  if(G.mode==='over'){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(0,H/2-50,W,100);txt(G.why,W/2,H/2-26,'#ff5050',14);txt('PUNTI '+G.score,W/2,H/2-2,'#fff',11);txt(G.newHi?'★ NUOVO RECORD ★':'RECORD '+hiOf(G.g),W/2,H/2+16,G.newHi?'#ffe060':'#aaa',10);if(G.ot>1&&((G.t*2)|0)%2)txt('TOCCA PER RIGIOCARE',W/2,H/2+36,'#fff',9)}}
 // scanline da monitor CRT
 c.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<H;y+=2)c.fillRect(0,y,W,1);
}
function fit(){if(!el)return;const aw=innerWidth-12,ah=innerHeight-74,s=Math.max(1,Math.min(aw/W,ah/H));cv.style.width=(W*s|0)+'px';cv.style.height=(H*s|0)+'px'}
function toLogic(e){const r=cv.getBoundingClientRect();return [clamp((e.clientX-r.left)*W/r.width,0,W),clamp((e.clientY-r.top)*H/r.height,0,H)]}
function build(){
 const st=document.createElement('style');st.textContent='#fzArc{position:fixed;inset:0;z-index:120;display:none;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(#141018,#000);touch-action:none;user-select:none;-webkit-user-select:none;font-family:monospace}#fzArc.on{display:flex}#fzArc canvas{image-rendering:pixelated;image-rendering:crisp-edges;border:3px solid #222;border-radius:10px;box-shadow:0 0 30px var(--acc,#f0b),inset 0 0 20px #000}#fzArc .fa-top{display:flex;gap:12px;align-items:center;color:#ddd;margin-bottom:6px;font-size:14px}#fzArc .fa-x{cursor:pointer;padding:4px 12px;border:1px solid #555;border-radius:8px;background:#1a1a1a;color:#eee;font-size:15px}#fzArc .fa-help{color:#999;font-size:11px;margin-top:6px;text-align:center;max-width:92vw}';
 document.head.appendChild(st);
 el=document.createElement('div');el.id='fzArc';el.innerHTML='<div class="fa-top"><b></b><div class="fa-x">✕ Esci</div></div><canvas width="240" height="320"></canvas><div class="fa-help"></div>';
 document.body.appendChild(el);cv=el.querySelector('canvas');c=cv.getContext('2d');
 el.querySelector('.fa-x').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();close()});
 el.addEventListener('pointerdown',e=>{if(e.target.classList.contains('fa-x'))return;e.preventDefault();const[x,y]=toLogic(e);inp.down=true;inp.id=e.pointerId;inp.x=x;inp.y=y;inp.ax=x;inp.ay=y;inp.lx=x;inp.lt=performance.now();inp.vx=0;inp.tap=true;try{el.setPointerCapture(e.pointerId)}catch(_){}});
 el.addEventListener('pointermove',e=>{if(!inp.down||e.pointerId!==inp.id)return;const[x,y]=toLogic(e),now=performance.now(),dtm=Math.max(1,now-inp.lt);inp.vx=inp.vx*.5+((x-inp.lx)/dtm*1000)*.5;inp.lx=x;inp.lt=now;inp.x=x;inp.y=y;
  const dx=x-inp.ax,dy=y-inp.ay;if(Math.hypot(dx,dy)>12){inp.sw=Math.abs(dx)>Math.abs(dy)?(dx>0?0:2):(dy>0?1:3);inp.ax=x;inp.ay=y}});
 const up=e=>{if(e.pointerId!==inp.id)return;inp.down=false};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 addEventListener('keydown',e=>{if(!el.classList.contains('on'))return;if(e.key==='Escape'){close()}else{inp.k[e.key.length===1?e.key.toLowerCase():e.key]=true;if(e.key===' '||e.key==='Enter')inp.tap=true}e.stopPropagation();e.preventDefault()},true);
 addEventListener('keyup',e=>{if(!el.classList.contains('on'))return;inp.k[e.key.length===1?e.key.toLowerCase():e.key]=false;e.stopPropagation()},true);
 addEventListener('resize',fit);
}
function open(g){if(!el)build();g=clamp(g|0,0,3);G={g,mode:'title',t:0,score:0,parts:[]};inp.k={};inp.down=false;
 el.querySelector('.fa-top b').textContent=(g===3?'🏓 ':'🕹️ ')+NAMES[g];el.querySelector('.fa-help').textContent=HELP[g];el.style.setProperty('--acc',ACC[g]);
 el.classList.add('on');fit();last=0;if(!raf)raf=requestAnimationFrame(frame);beep(330,.1,'square',.04,330)}
function close(){if(!el)return;const m=G&&G.match;if(m&&!m.done){m.done=1;const ps=G.ps||0,as=Math.max(7,G.as||0);setTimeout(()=>{try{m.cb(false,ps,as)}catch(e){}},0)}el.classList.remove('on');if(raf)cancelAnimationFrame(raf);raf=0;G=null;inp.down=false;inp.k={}}
window.__fzArcade=open;window.__fzArcadeClose=close;
window.__fzArcadeMatch=(o,cb)=>{open(3);G.match={cb,short:String(o.short||'CPU').slice(0,8).toUpperCase()};el.querySelector('.fa-top b').textContent='🏓 '+(o.name||'');};
})();
