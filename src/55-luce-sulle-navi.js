/* ═══ v5.9.1 · Luce della stella sugli scafi + cono d'ombra per tutte le navi ═══
   - Ogni scafo sulla mappa del sistema riceve un chiaroscuro: il fianco rivolto alla stella è leggermente più caldo
     e chiaro, quello opposto scuro. La maschera è lo sprite stesso, calcolata una volta per 16 direzioni di luce.
   - Le navi disegnate fuori dal traffico normale (pattuglie delle stazioni, nemesi, scorte…) proiettano anch'esse
     il loro cono d'ombra, come le altre. */
(function(){
 const TAU=Math.PI*2,BUCKETS=16;
 const shadeCache=new WeakMap();
 // sovrapposizione di luce/ombra mascherata dallo sprite, per una direzione di luce locale (bucket)
 function shadeFor(sprite,bucket){
  let m=shadeCache.get(sprite);if(!m){m=new Map();shadeCache.set(sprite,m)}
  let cv=m.get(bucket);if(cv)return cv;
  const w=sprite.width,h=sprite.height;if(!w||!h)return null;
  cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');
  c.drawImage(sprite,0,0);c.globalCompositeOperation='source-in';
  const a=bucket/BUCKETS*TAU,R=Math.hypot(w,h)/2,cx=w/2,cy=h/2,lx=Math.cos(a),ly=Math.sin(a);
  const g=c.createLinearGradient(cx+lx*R,cy+ly*R,cx-lx*R,cy-ly*R);
  g.addColorStop(0,'rgba(255,236,200,.26)');   // lato illuminato: un velo di luce calda
  g.addColorStop(.38,'rgba(255,236,200,0)');
  g.addColorStop(.55,'rgba(0,2,12,.12)');
  g.addColorStop(1,'rgba(0,2,12,.55)');        // lato in ombra
  c.fillStyle=g;c.fillRect(0,0,w,h);
  m.set(bucket,cv);return cv;
 }
 window.seatShipShade=(c,sp,angle,w,h)=>{
  const bucket=(Math.round(angle/TAU*BUCKETS)%BUCKETS+BUCKETS)%BUCKETS;
  const mask=shadeFor(sp,bucket);
  if(mask)c.drawImage(mask,-w/2,-h/2,w,h);
 };
 function lightOK(x,y){
  if(state.mode!=='system')return 0;
  const sys=current();if(!sys||isBlackHole(sys))return 0;
  if(Math.hypot(x,y)<1)return 0;
  const k=typeof starShade==='function'?starShade(x,y):1;
  return k; // 0 = sagoma nera sul disco: niente chiaroscuro
 }
 // disegna il chiaroscuro sopra uno sprite già disegnato nel rettangolo (-w/2..w/2, oy..oy+h) ruotato di rot attorno a (x,y)
 // v5.9.15 · esposizione reale alla luce: distanza dalla stella ed eclissi nel cono d'ombra dei pianeti
 function exposure(x,y){
  if(state.mode!=='system')return 0;
  const sys=current();if(!sys||isBlackHole(sys))return 0;
  const d=Math.hypot(x,y);if(d<1)return 0;
  let I=Math.min(1,Math.max(.4,Math.sqrt(sunRadiusFor(sys)*9/d)));
  try{for(const p of activePlanets(sys)){const q=planetPos(p),r=p.size*systemPlanetScale,pd=Math.hypot(q.x,q.y);if(pd<1)continue;
   const ux=q.x/pd,uy=q.y/pd,t=x*ux+y*uy-pd;if(t<=-r*.2)continue;const len=Math.min(690,Math.max(r*5.6,pd*.24));if(t>len)continue;
   const perp=Math.abs(-x*uy+y*ux),w=r*(1-Math.max(0,t)/len*.55);if(perp<w)I*=Math.min(1,.12+.88*Math.max(0,(perp-w*.72)/(w*.28)))}}catch(e){}
  return I;
 }
 window.__lightExposure=exposure;
 // bordo lucido: i pixel dello scafo che guardano la stella (il vicino verso la luce è vuoto) si accendono di un filo chiaro
 const rimCache=new WeakMap();
 function rimFor(sprite,bucket){
  let m=rimCache.get(sprite);if(!m){m=new Map();rimCache.set(sprite,m)}
  let cv=m.get(bucket);if(cv!==undefined)return cv;
  const w=sprite.width,h=sprite.height;cv=null;
  try{const src=document.createElement('canvas');src.width=w;src.height=h;const sc=src.getContext('2d');sc.drawImage(sprite,0,0);const d=sc.getImageData(0,0,w,h).data;
   cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d'),o=c.createImageData(w,h),od=o.data;
   const a=bucket/BUCKETS*TAU,lx=Math.cos(a),ly=Math.sin(a),A=(x,y)=>x<0||y<0||x>=w||y>=h?0:d[(y*w+x)*4+3];
   const s1=[Math.round(lx*1.2),Math.round(ly*1.2)],s2=[Math.round(lx*2.4),Math.round(ly*2.4)];
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(A(x,y)<60)continue;let v=0;
    if(A(x+s1[0],y+s1[1])<40)v=.62;else if(A(x+s2[0],y+s2[1])<40)v=.22;
    if(v){const i=(y*w+x)*4;od[i]=255;od[i+1]=246;od[i+2]=226;od[i+3]=v*255}}
   c.putImageData(o,0,0)}catch(e){cv=null}
  m.set(bucket,cv);return cv;
 }
 const GL={cv:document.createElement('canvas')};
 const darkC=new WeakMap();
 function darkFor(sp){let d=darkC.get(sp);if(d)return d;try{d=document.createElement('canvas');d.width=sp.width;d.height=sp.height;const c=d.getContext('2d');c.drawImage(sp,0,0);c.globalCompositeOperation='source-in';c.fillStyle='rgb(2,4,12)';c.fillRect(0,0,d.width,d.height);darkC.set(sp,d);return d}catch(e){return null}}
 function overlay(sprite,x,y,rot,left,top,w,h,k,seed){
  const local=Math.atan2(-y,-x)-rot; // direzione della stella nel riferimento dello sprite
  const bucket=((Math.round(local/TAU*BUCKETS)%BUCKETS)+BUCKETS)%BUCKETS;
  const sh=shadeFor(sprite,bucket);if(!sh)return;
  const I=exposure(x,y),lit=Math.max(0,Math.min(1,k))*I;
  ctx.save();ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.translate(x,y);ctx.rotate(rot);ctx.imageSmoothingEnabled=false;
  ctx.globalAlpha=Math.max(0,Math.min(1,k));ctx.drawImage(sh,left,top,w,h);
  // in eclisse lo scafo si spegne
  // v6.19: si scurisce solo la sagoma (prima 'source-atop' scuriva un quadrato intero di mappa attorno alla nave)
  if(I<.98){const ds=darkFor(sprite);if(ds){ctx.globalAlpha=Math.min(.75,(1-I)*.85);ctx.drawImage(ds,left,top,w,h)}}
  if(lit>.05){
   const rim=rimFor(sprite,bucket);if(rim){ctx.globalAlpha=.55*lit;ctx.drawImage(rim,left,top,w,h)}
   // luccichio da auto nuova: una lama di luce sottile che scorre ogni tanto sul fianco illuminato
   const T=5200,ph=((state.playtime+(seed||0)*977)%T)/T;
   if(ph<.32){const p=ph/.32,sw=sprite.width,shh=sprite.height,g=GL.cv;if(g.width!==sw||g.height!==shh){g.width=sw;g.height=shh}
    const c=g.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,sw,shh);c.drawImage(sprite,0,0);c.globalCompositeOperation='source-in';
    const lx=Math.cos(local),ly=Math.sin(local),cx=sw/2,cy=shh/2,R=Math.hypot(sw,shh)/2,nx=-ly,ny=lx,ux=nx*R,uy=ny*R,px=cx+nx*R*(p*2.4-1.2),py=cy+ny*R*(p*2.4-1.2);
    const gr=c.createLinearGradient(px-ux*.16,py-uy*.16,px+ux*.16,py+uy*.16);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,252,240,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');
    c.fillStyle=gr;c.fillRect(0,0,sw,shh);
    // solo sul lato verso la stella
    c.globalCompositeOperation='destination-in';const gm=c.createLinearGradient(cx+lx*R,cy+ly*R,cx-lx*R,cy-ly*R);gm.addColorStop(0,'rgba(0,0,0,1)');gm.addColorStop(.55,'rgba(0,0,0,.15)');gm.addColorStop(.7,'rgba(0,0,0,0)');c.fillStyle=gm;c.fillRect(0,0,sw,shh);
    ctx.globalAlpha=.32*lit*Math.sin(p*Math.PI);ctx.globalCompositeOperation='lighter';ctx.drawImage(g,left,top,w,h);ctx.globalCompositeOperation='source-over'}
  }
  ctx.restore();
 }
 /* ── navi della flotta ── */
 let litOwn=false;
 const _dss=drawSystemShip;
 drawSystemShip=function(contact){litOwn=true;try{return _dss.apply(this,arguments)}finally{litOwn=false}};
 const _pms=paintModularShip;
 paintModularShip=function(context,ship,x,y,angle=0,scale=1,i=0,thrust=.25){
  const r=_pms.apply(this,arguments);
  if(litOwn&&context===ctx&&ship)try{
   const k=lightOK(x,y);
   if(k>0){const sprite=spriteForShip(ship,i),st=typeof isCarrierType==='function'&&isCarrierType(ship.type)?(window.CARRIER_STRETCH||1):1;
    overlay(sprite,x,y,angle,-24*scale,-28*scale*st,48*scale,56*scale*st,k,i+1)}
  }catch(e){}
  return r;
 };
 /* ── navi aliene e traffico ── */
 let inTraffic=false;
 const _dt=drawTraffic;
 drawTraffic=function(){inTraffic=true;try{return _dt.apply(this,arguments)}finally{inTraffic=false}};
 function viewRect(){const cam=systemCameraCenter(),z=state.zoom;return {left:cam.x-W/2/z,right:cam.x+W/2/z,top:cam.y-H/2/z,bottom:cam.y+H/2/z}}
 const _das=drawAlienShip;
 drawAlienShip=function(x,y,color,faction,angle,role,id,thrust=.75,scale){
  const sc=scale??(npcRoleScale[role]||1);
  const k=lightOK(x,y);
  // il traffico normale ha già l'ombra nel livello delle ombre; tutte le altre navi la proiettano qui
  if(!inTraffic&&k>=1&&typeof drawShipShadow==='function')try{drawShipShadow(x,y,angle+Math.PI/2,26*sc,30*sc,viewRect(),null,null,{npc:[faction,color,role,id]})}catch(e){}
  window.__alienHeading=angle;
  const r=_das.apply(this,arguments),heading=window.__alienHeading??angle; // la prua può essere stata corretta dal modulo 23
  if(k>0)try{const sprite=npcSprite(faction,color,role,id),w=26*sc,h=30*sc;overlay(sprite,x,y,heading+Math.PI/2,-w/2,-h/2,w,h,k,(id|0)+7)}catch(e){}
  return r;
 };
 /* ── v5.9.15 · ombre aderenti alla sagoma ──
    La sagoma della nave viene estrusa con continuità lungo la direzione opposta alla stella (come un vero volume
    d'ombra), si stringe appena in punta e sfuma. Intensità e presenza dipendono dall'esposizione reale alla luce:
    lontano dalla stella è più tenue, dentro l'ombra di un pianeta sparisce. Cache per direzione e lunghezza. */
 const silSmall=new WeakMap(),shCache=new Map(),AB=48;let silId=0;
 function smallSil(cv,max){let e=silSmall.get(cv);if(e)return e;
  const k=Math.min(1,max/Math.max(cv.width,cv.height)),w=Math.max(2,Math.round(cv.width*k)),h=Math.max(2,Math.round(cv.height*k));
  const o=document.createElement('canvas');o.width=w;o.height=h;const c=o.getContext('2d');c.imageSmoothingEnabled=true;c.drawImage(cv,0,0,w,h);
  c.globalCompositeOperation='source-in';c.fillStyle='rgb(2,4,14)';c.fillRect(0,0,w,h);e={cv:o,k,id:++silId};silSmall.set(cv,e);return e}
 function extrude(e,vx,vy){
  const ang=((Math.round(Math.atan2(vy,vx)/TAU*AB)%AB)+AB)%AB,unit=Math.max(e.cv.width,e.cv.height)*.08,len=Math.max(1,Math.round(Math.hypot(vx,vy)/unit));
  const key=e.id+'|'+ang+'|'+len;let r=shCache.get(key);if(r){shCache.delete(key);shCache.set(key,r);return r}
  const a=ang/AB*TAU,L=len*unit,qx=Math.cos(a)*L,qy=Math.sin(a)*L,w=e.cv.width,h=e.cv.height,pad=4;
  const cw=Math.ceil(w+Math.abs(qx)+pad*2),ch=Math.ceil(h+Math.abs(qy)+pad*2),ox=pad+Math.max(0,-qx),oy=pad+Math.max(0,-qy);
  const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;const c=cv.getContext('2d');c.imageSmoothingEnabled=true;
  const N=Math.max(2,Math.ceil(L/.8));
  for(let j=0;j<=N;j++){const t=j/N,s=1-.16*t;c.drawImage(e.cv,ox+qx*t+w*(1-s)/2,oy+qy*t+h*(1-s)/2,w*s,h*s)}
  c.globalCompositeOperation='destination-in';const sx=ox+w/2,sy=oy+h/2,g=c.createLinearGradient(sx,sy,sx+qx,sy+qy);
  g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.18,'rgba(0,0,0,.85)');g.addColorStop(.6,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,cw,ch);
  // bordi morbidi (penombra)
  const out=document.createElement('canvas');out.width=cw;out.height=ch;const oc=out.getContext('2d');try{oc.filter='blur(.8px)'}catch(_){}oc.drawImage(cv,0,0);
  r={cv:out,ox,oy};shCache.set(key,r);if(shCache.size>160)shCache.delete(shCache.keys().next().value);return r}
 const npcCol=n=>isWandering(n)?'#ffe197':n.role==='Pirata'?'#e6a0a9':n.role==='Mercantile'?'#d8c59d':n.role==='Pattuglia'?'#a4e4ce':(civs[n.faction]||{}).color||'#ccc';
 const _dsh=drawShipShadow;
 drawShipShadow=function(x,y,angle,width,height,view,i,paintScale,src){
  try{
   const d=Math.hypot(x,y);if(d<1)return;
   const I=exposure(x,y);
   // v6.6 · il Camminatore è una seconda luce: chi gli passa vicino proietta un cono d'ombra opposto a lui
   const WK=window.__walkerWorld,wR=WK?WK.R:0,wd=WK&&WK.sys===state.system&&performance.now()-WK.at<600?Math.hypot(x-WK.x,y-WK.y):1e9,wI=wd<wR?Math.pow(1-wd/wR,.8):0;
   if(I<.05&&wI<.03)return;
   let e,wx,wy,cx,cy;
   if(i!=null&&state.ships[i]&&paintScale){const sil=shipSilhouette(i);if(!sil)return _dsh.apply(this,arguments);e=smallSil(sil.cv,170);wx=wy=paintScale/sil.k/e.k;cx=cy=sil.half*e.k}
   else{let sp=null;if(src&&src.npc)sp=npcSprite(...src.npc);else if(src&&src.faction!==undefined)sp=npcSprite(src.faction,npcCol(src),src.carrier?'Portaerei':src.role,src.id);
    if(!sp)return _dsh.apply(this,arguments);e=smallSil(sp,90);wx=width/e.cv.width;wy=height/e.cv.height;cx=e.cv.width/2;cy=e.cv.height/2}
   const ca=Math.cos(angle),sa=Math.sin(angle);
   const cast=(ux,uy,Lw,alpha)=>{const lx=ux*ca+uy*sa,ly=-ux*sa+uy*ca,r=extrude(e,lx*Lw/wx,ly*Lw/wy);
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(wx,wy);ctx.globalAlpha=alpha;ctx.imageSmoothingEnabled=true;ctx.drawImage(r.cv,-(r.ox+cx),-(r.oy+cy));ctx.restore()};
   if(I>=.05){
    const cone=systemShadowCone(x,y,Math.max(width,height)*.43,false);
    if(cone){const Lw=Math.min(Math.hypot(cone.ex-x,cone.ey-y),Math.max(width,height)*3.2)*(.75+.25*I);
     const cx0=Math.min(x,cone.ex)-width,cx1=Math.max(x,cone.ex)+width,cy0=Math.min(y,cone.ey)-height,cy1=Math.max(y,cone.ey)+height;
     if(!(cx1<view.left||cx0>view.right||cy1<view.top||cy0>view.bottom))cast(x/d,y/d,Lw,.78*I)}}
   if(wI>.03&&wd>1){const Lw=Math.max(width,height)*(1.2+2.6*wI);cast((x-WK.x)/wd,(y-WK.y)/wd,Lw,.62*wI)}
  }catch(err){try{_dsh.apply(this,arguments)}catch(_){}}
 };
})();