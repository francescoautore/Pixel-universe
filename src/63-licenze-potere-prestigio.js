/* ═══ v5.9.16 · Licenze anche per POTERE e PRESTIGIO ═══
   Una licenza si ottiene in due modi, vale il grado più alto:
   1) carriera: capitolo della fazione + fiducia (come prima, senza più attese di tempo di gioco);
   2) potere e prestigio: quando entrambi superano la soglia del grado, l'Ufficio Licenze la rilascia da solo.
   Potere: forza della flotta, pianeti, flotte di colonie. Prestigio: scoperte, colonie, vittorie, persone
   soccorse, reputazione presso le civiltà, fiducia della carriera, meno la taglia sulla tua testa.
   Una licenza ottenuta non si perde. Nessun conteggio delle ore viene mostrato. ═══ */
(function(){
 if(typeof playerLicence!=='function')return;
 const POW=[0,60,150,320,600,1000],PRE=[0,20,50,100,180,300];
 function potere(){let p=0;try{p+=fleetPower()}catch(e){}try{p+=state.ships.length*6}catch(e){}try{p+=(state.owned||[]).length*40}catch(e){}
  try{for(const k of state.owned||[]){const c=(state.colonies||{})[k];if(c)p+=(c.defense||0)*12}}catch(e){}return Math.round(p)}
 function prestigio(){let p=0;
  try{p+=(state.discovered||[]).length*2}catch(e){}
  try{p+=(state.owned||[]).length*8}catch(e){}
  try{p+=(state.battleWins||0)*3}catch(e){}
  try{p+=(state.helpedPeople||[]).length*4}catch(e){}
  try{p+=Object.values(state.rep||{}).reduce((s,v)=>s+Math.max(0,+v||0),0)/10}catch(e){}
  try{p+=careerState().trust/2}catch(e){}
  try{p-=(state.wanted||0)/2}catch(e){}
  return Math.max(0,Math.round(p))}
 function standingRank(){const P=potere(),R=prestigio();let r=0;for(let i=1;i<=5;i++)if(P>=POW[i]&&R>=PRE[i])r=i;else break;return r}
 function earned(){state.licStanding=Math.max(state.licStanding||0,standingRank());return state.licStanding}
 const _pl=playerLicence;
 playerLicence=function(){return Math.max(_pl(),state.licStanding||0)};
 // niente più attese di ore di gioco
 licenceTimeLeft=function(){return 0};
 // controllo quotidiano: nuova licenza per potere e prestigio
 const _daily=daily;
 daily=function(){const r=_daily.apply(this,arguments);try{const before=playerLicence();earned();const now=playerLicence();
   if(now>before){toast('🪪 '+serviceLicences[now]+' rilasciata per potere e prestigio');log('🪪 Ottenuta la '+serviceLicences[now]+' per potere e prestigio')}}catch(e){}return r};
 const bar=(v,max,col)=>{const q=Math.min(100,Math.round(v/max*100));return '<i style="display:inline-block;width:70px;height:6px;border-radius:3px;vertical-align:middle;margin:0 4px;background:linear-gradient(90deg,'+col+' '+q+'%,#1c2636 '+q+'%)"></i>'};
 licenceMenu=function(){
  earned();
  const c=careerState(),p=careerPaths[c.path],cur=playerLicence(),P=potere(),R=prestigio();
  const html='<h2>🪪 Licenze e nomine</h2><p>Una licenza si ottiene in due modi: completando i capitoli della tua carriera con la fiducia richiesta, oppure con <b>potere</b> e <b>prestigio</b> sufficienti, e allora l’Ufficio Licenze la rilascia da solo. Una licenza ottenuta non si perde.</p>'+
   '<p>⚔️ <b>Potere '+P+'</b> <small class="muted">flotta, navi, pianeti e loro difese</small><br>👑 <b>Prestigio '+R+'</b> <small class="muted">scoperte, colonie, vittorie, persone soccorse, reputazione, fiducia</small></p>'+
   serviceLicences.map((name,i)=>{
    const got=i<=cur,byCareer=i<=c.rank,byStanding=i<=(state.licStanding||0);
    let how='';
    if(i===0)how='Conseguita';
    else if(got)how='Conseguita'+(byCareer&&byStanding?' · carriera, potere e prestigio':byCareer?' · per carriera':' · per potere e prestigio');
    else how='<b>Carriera:</b> capitolo '+i+' e fiducia '+rankTrust[i]+'/100'+(p?' ('+p.ranks[i]+')':'')+
     '<br><b>Oppure:</b> potere '+bar(P,POW[i],'#ff9a6a')+P+'/'+POW[i]+' · prestigio '+bar(R,PRE[i],'#ffd36a')+R+'/'+PRE[i];
    return '<div class="line '+(got?'':'career-locked')+'"><span><b>'+name+'</b><small>'+how+(i===5?' · Abilita l’acquisto di pianeti':'')+'</small></span></div>'}).join('')+
   '<div class="chips">'+btn('📜 Carriera',careerMenu)+'</div>';
  openMenu('careerLicences',licenceMenu,html);
 };
 window.licencePowerPrestige=()=>({potere:potere(),prestigio:prestigio(),rank:standingRank()});
})();
