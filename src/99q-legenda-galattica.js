/* Legenda consultabile dei simboli usati dalla mappa galattica. */
(function(){
 'use strict';
 const esc=escapeBattleText,shapes=['◯','△','□','◇'],shapeNames=['cerchio','triangolo','quadrato','rombo'];
 const row=(glyph,color,title,detail)=>'<div class="line"><span style="display:flex;gap:12px;align-items:center">'+
  '<span aria-hidden="true" style="color:'+color+';font:bold 20px monospace;min-width:28px;text-align:center">'+glyph+'</span>'+
  '<span><b>'+esc(title)+'</b><small>'+esc(detail)+'</small></span></span></div>';
 function legend(back){
  const fixed=[
   ['✦','#fff4dc','Sistema stellare','Il colore della stella indica la sua classe. Una stella più grande contrassegna il sistema in cui ti trovi.'],
   ['△','#ff4f63','Sistema nemico','Il triangolo rosso sopra la stella e il contorno rosso indicano un territorio ostile.'],
   ['🏭','#ffdb83','Imprese','Nel sistema ci sono pianeti con fabbriche di aziende o NPC.'],
   ['⚑','#98f8bf','Colonia tua','Una bandiera compare accanto al sistema in cui possiedi almeno un pianeta.'],
   ['▣','#ffd88a','Tue navi','La cornice o il contatore dorato indicano navi stanziate. Le icone lungo le rotte mostrano le navi in viaggio.'],
   ['⬠',charterColor,'Concordia','Pentagono dorato della Repubblica Intergalattica.'],
   ['◌','#f7ae76','Frontiera attiva','Cerchio arancione tratteggiato attorno a un sistema con blocco di frontiera attivo.'],
   ['◇','#f38cc8','Eclisse','Rombo rosa lungo il Braccio del Crepuscolo: sistema occupato dall’Eclisse.'],
   ['◇','#ffbd7d','Prossimo obiettivo dell’Eclisse','Rombo arancione lungo il Braccio del Crepuscolo.'],
   ['📖','#ffd777','Obiettivo della storia','Anello pulsante sul sistema della tappa corrente.'],
   ['🔥','#ffac6f','Rivolta','Sistema con una rivolta in corso.'],
   ['⚔️','#ff9a5a','Crisi in corso','Una spada, un avviso biologico o un simbolo alieno segnala un sistema coinvolto in una crisi.'],
   ['✧','#c482ed','Fenomeni esplorabili','Viola: nebulosa. Arancione: singolarità. Azzurro: anomalia. Lilla: relitto antico.']
  ];
  const factions=civs.filter(c=>!c.darkKey).map(c=>{
   const sp=species[c.speciesId];
   if(!sp)return '';
   const k=sp.id%shapes.length;
   return row(shapes[k],c.color,c.name,sp.name+' · '+shapeNames[k]);
  }).join('');
  openMenu('galaxyLegend',()=>legend(back),'<h2>Legenda galattica</h2>'+btn('Torna alla mappa',back||close)+
   fixed.map(v=>row(...v)).join('')+'<h3>Forma e colore del dominio</h3>'+
   '<p>La forma del contorno dipende dalla specie. Il colore indica la civiltà o il proprietario del territorio.</p>'+
   factions+row('■','#ffbb74','Domini aziendali','La tinta del sistema può indicare il colore della società dominante. Il nome compare nei dettagli del sistema.')+
   '<h3>Merci prodotte</h3>'+goods.map((g,i)=>row(commodityMarks[i],commodityColors[i],g,'Produzione principale del sistema')).join(''));
 }
 const button=document.createElement('button');
 button.type='button';button.id='galaxyLegendButton';button.textContent='Legenda';button.hidden=true;
 button.style.cssText='position:fixed;right:calc(8px + var(--safe-right,0px));top:calc(var(--game-top,46px) + var(--safe-top,0px) + 40px);z-index:3;min-height:31px;background:#14283c;border-color:#517b94';
 button.onclick=()=>legend();
 document.body.appendChild(button);
 const drawMap=draw;
 draw=function(){
  button.hidden=state.mode!=='galaxy';
  return drawMap.apply(this,arguments);
 };
 const menu=openMenu;
 openMenu=function(id,show,html){
  if(typeof id==='string'&&id.startsWith('showSystem:')){
   html+=btn('Legenda galattica',()=>legend(show));
  }
  return menu.call(this,id,show,html);
 };
})();
