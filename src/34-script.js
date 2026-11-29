
(function(){
 const real=i=>civs[i]&&i<6&&!civs[i].frontierKey&&!civs[i].darkKey;
 const mineOf=sid=>state.owned.some(k=>Number(k.split(':')[0])===sid);
 function setOwner(s,c){s.free=false;s.owner=c;for(const p of s.planets)if(p.population>0&&!state.owned.includes(s.id+':'+p.id))p.owner=c;
  (state.civClaimed??=[]).includes(s.id)||state.civClaimed.push(s.id);territoryCells=null;borderSnapshot=null}
 function share(){const N=systems.length,cnt={};for(const s of systems){if(s.free)continue;cnt[s.owner]=(cnt[s.owner]||0)+1}
  const out={};for(const [k,n] of Object.entries(cnt))out[k]=Math.round(n/N*1000)/10;return out}
 window.civShare=share;
 function step(){
  for(let c=0;c<6;c++){
   if(!real(c))continue;const civ=civs[c];
   const mine=systems.filter(s=>!s.free&&s.owner===c);if(!mine.length)continue;
   if(Math.random()>.35||mine.length>=Math.floor(systems.length*.22))continue; // espansione lenta: ~1 azione ogni 40-45 giorni per civiltà
   const near=(pred)=>{let best=null,bd=520;for(const s of systems){if(!pred(s))continue;for(const m of mine){const d=Math.hypot(s.x-m.x,s.y-m.y);if(d<bd){bd=d;best=s}}}return best};
   const hostile=(civ.aggression??40)>=55&&Math.random()<(civ.aggression/160);
   if(!hostile){
    const t=near(s=>s.free&&!mineOf(s.id)&&s.id!==charterSystemId&&!(typeof isDarkSystem==='function'&&isDarkSystem(s.id)));
    if(t){setOwner(t,c);log('🌍 '+civ.name+' colonizza lo spazio libero di '+t.name);continue}
   }
   const t=near(s=>!s.free&&s.owner!==c&&real(s.owner)&&systems.filter(q=>!q.free&&q.owner===s.owner).length>3&&s.id!==solarSystemId&&s.id!==charterSystemId&&!mineOf(s.id)&&!(typeof isDarkSystem==='function'&&isDarkSystem(s.id)));
   if(t){
    const foe=civs[t.owner];if((civ.fleetStrength||20)*(.8+Math.random()*.6)>(foe.fleetStrength||20)){
     const loser=foe.name;setOwner(t,c);civ.fleetStrength=(civ.fleetStrength||20)-1.5;foe.fleetStrength=Math.max(5,(foe.fleetStrength||20)-2.5);
     const prox=state.discovered.includes(t.id);
     log('⚔️ '+civ.name+' strappa '+t.name+' a '+loser);if(prox)toast('⚔️ '+civ.name+' ha conquistato '+t.name+' a spese di '+loser);
    }
   }
  }
 }
 const prev=window.daily;
 window.daily=function(){prev.apply(this,arguments);try{if(state.day%15===0)step()}catch(e){console.error('civExpansion',e)}};
 const _apply=applySave;
 applySave=function(){const r=_apply.apply(this,arguments);try{for(const s of systems)s.free=!!s.initFree;for(const id of state.civClaimed||[]){if(systems[id])systems[id].free=false}territoryCells=null;borderSnapshot=null}catch(e){}return r};
})();
