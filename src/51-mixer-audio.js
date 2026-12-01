/* ═══ v5.9 · Mixer audio: tre cursori separati per musica, effetti e voci ═══
   I valori restano sul dispositivo (localStorage) e valgono per tutte le partite.
   La musica della mappa suona già al 70% del volume della musica (vedi musicMixLevel). */
(function(){
 const rows=[['music','🎵 Musica'],['sfx','💥 Effetti'],['voice','🗣️ Voci']];
 function html(){
  const m=audioMix();
  return '<h2>🎚️ Volumi</h2><p class="muted">Regola separatamente musica, effetti sonori e voci dell’equipaggio. La musica della mappa è già più bassa del 30% rispetto alle altre scene.</p>'+
   rows.map(([k,l])=>{const v=Math.round(m[k]*100);
    return '<label class="mix-row" style="display:flex;align-items:center;gap:10px;margin:14px 0"><span style="min-width:96px">'+l+'</span>'+
     '<input type="range" min="0" max="100" step="5" value="'+v+'" style="flex:1" oninput="setAudioMix(\''+k+'\',this.value/100);this.nextElementSibling.textContent=this.value+\'%\'" onchange="if(\''+k+'\'===\'sfx\'&&window.playSfx)playSfx(\'chime\');if(\''+k+'\'===\'voice\'&&window.speechSynthesis){try{const u=new SpeechSynthesisUtterance(\'Prova voce\');u.lang=\'it-IT\';u.volume=audioMix().voice;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}">'+
     '<b style="min-width:44px;text-align:right">'+v+'%</b></label>'}).join('')+
   '<div class="chips">'+btn(musicEnabled()?'🔊 Musica attiva':'🔇 Musica disattivata',()=>{toggleMusic();showAudioMixer()})+
   btn((typeof sfxEnabled==='function'&&sfxEnabled())?'🔔 Effetti attivi':'🔕 Effetti disattivati',()=>{toggleSfx();showAudioMixer()})+
   btn('↺ Valori predefiniti',()=>{setAudioMix('music',1);setAudioMix('sfx',1);setAudioMix('voice',1);showAudioMixer()})+'</div>';
 }
 window.showAudioMixer=function(){openMenu('audioMixer',showAudioMixer,html())};
 // tiene allineato il volume della musica sintetizzata quando si passa da una scena all'altra (mappa −30%)
 let lastScene=null;
 setInterval(()=>{try{const sc=audioScene();if(sc!==lastScene){lastScene=sc;syncMusicVolume()}}catch(e){}},1000);
})();
