
/* Animali catturati col fucile: nelle celle e nelle arene mantengono l’aspetto che avevano sul pianeta. */
(()=>{const _d=drawArenaCreature;
drawArenaCreature=function(c,creature,x,y,scale,facing=1,stride=0){
 if(!creature?.fauna||typeof window.__critterSpr!=='function')return _d.apply(this,arguments);
 const spr=window.__critterSpr(creature.fauna,((stride||0)|0)&1),h=scale*(26+Math.min(3,creature.fauna.sz||0)*9),w=h*spr.width/spr.height;
 c.save();c.translate(Math.round(x),Math.round(y));
 c.fillStyle='#10142270';c.beginPath();c.ellipse(0,3,w*.35,5*scale,0,0,Math.PI*2);c.fill();
 c.scale(facing,1);c.imageSmoothingEnabled=true;c.drawImage(spr,-w/2,-h+4*scale,w,h);c.restore();
};})();
