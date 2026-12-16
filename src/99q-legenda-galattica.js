/* Legenda e comandi compatti delle mappe. */
(function(){
 'use strict';
 const esc=escapeBattleText,shapes=['◯','△','□','◇'],shapeNames=['cerchio','triangolo','quadrato','rombo'];
 const row=(glyph,color,title,detail)=>'<div class="line"><span style="display:flex;gap:12px;align-items:center">'+
  '<span aria-hidden="true" style="color:'+color+';font:bold 20px monospace;min-width:28px;text-align:center">'+glyph+'</span>'+
  '<span><b>'+esc(title)+'</b><small>'+esc(detail)+'</small></span></span></div>';
 function legend(back){
  const fixed=[
   ['✦','#fff4dc','Sistema stellare','Il colore della stella indica la sua classe. Una stella più grande contrassegna il sistema in cui ti trovi.'],
   ['✦','#8f6bff','Buco nero','Indicatore viola per un sistema con un buco nero.'],
   ['⁙','#a8abba','Nube di asteroidi','Concentrazione di asteroidi che può aumentare la resa mineraria nei sistemi vicini.'],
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
   ['💀','#ffc477','Fossa di Vetro','Teschio dentro un medaglione dorato. Segnala l’arena clandestina.'],
   ['☠️','#dcadff','Leviatano ostile','Teschio con le ossa incrociate, anello pulsante e nome sotto il sistema.'],
   ['◇','#ff9b9f','Rifugio dei pirati','Rombo rosa scuro sopra la stella. Segnala una base pirata ancora attiva.'],
   ['◌','#ffd278','Arena del Campionato','Anello dorato pulsante intorno a un sistema che ospita una lega del Campionato dei leviatani.'],
   ['🏟️','#ffd278','Lega del Campionato','Nome della lega nelle informazioni del sistema.'],
   ['🐋','#aac3ff','Leviatani Pellegrini','Mandrie in migrazione tra galassie.'],
   ['👁️','#c8afff','L’Abisso che sogna','L’occhio identifica la galassia-leviatano.'],
   ['✥','#e6dcff','Varco','Collegamento intergalattico verso la destinazione indicata.'],
   ['🛸','#7fe0b8','Nave-madre della Marea Grigia','Sistema in cui si trova la nave-madre dell’invasione.'],
   ['👾','#7fe0b8','Occupazione della Marea Grigia','Sistema occupato da una flotta dell’invasione.'],
   ['☣️','#c9e05a','Febbre Cinerea','Sistema infetto durante la crisi.'],
   ['⚔️','#ff9a5a','Guerra dei Due Soli','Capitale di uno dei due imperi in guerra durante la crisi.'],
   ['✧','#c482ed','Fenomeno da esplorare','Bagliore viola per una nebulosa, arancione per una singolarità, azzurro per un’anomalia e lilla per un relitto antico.'],
   ['✓','#a3e6ba','Fenomeno analizzato','Il segno di spunta precede il nome del fenomeno già esplorato.'],
   ['┄','#ffd777','Rotta delle tue navi','Linea dorata tratteggiata fra partenza e destinazione.'],
   ['🚀','#a0e6ff','Traffico delle fazioni','Piccole sagome lungo i collegamenti. Azzurro per le pattuglie, sabbia per il traffico civile e rosa per pirati o navi respinte.'],
   ['💍','#ffffff','Matrimonio','Invito al matrimonio di una dinastia.'],
   ['🕯️','#ffffff','Funerale','Invito al funerale di una dinastia.'],
   ['🚀','#ffffff','Varo','Invito al varo di una nuova nave.'],
   ['🎂','#ffffff','Compleanno','Invito a un compleanno.'],
   ['🏁','#ffffff','Gara','Sistema in cui si svolge la gara.']
  ];
  const local=[
   ['•','#ff4f63','Pianeta disabitato','Il puntino rosso sotto il pianeta indica che non ha abitanti.'],
   ['△','#ff4f63','Pianeta o nave ostile','Il triangolo rosso compare sopra il bersaglio.'],
   ['🏭','#ffdb83','Impresa sul pianeta','Fabbriche e imprese sono visibili già dall’orbita.'],
   ['◆','#ffd88a','Nave di un personaggio famoso','Il rombo precede il nome e l’organizzazione. Il testo diventa rosso se la nave è ostile.'],
   ['☠️','#dcadff','Leviatano ostile nel sistema','Il nome e il teschio accompagnano il leviatano visibile nello spazio.'],
   ['📵','#dcadff','Pianeta isolato','Le comunicazioni del pianeta sono interrotte dalle creature del Polipo.'],
   ['🕳️','#efd2a6','Ingresso della Fossa di Vetro','Punto di accesso all’arena clandestina nella mappa del sistema.'],
   ['🚂','#ffe1a0','Linea Zero','Treno spaziale visibile nella mappa del sistema.']
  ];
  const factions=civs.filter(c=>!c.darkKey).map(c=>{
   const sp=species[c.speciesId];
   if(!sp)return '';
   const k=sp.id%shapes.length;
   return row(shapes[k],c.color,c.name,sp.name+' · '+shapeNames[k]);
  }).join('');
  openMenu('galaxyLegend',()=>legend(back),'<h2>Legenda delle mappe</h2><div class="chips">'+
   btn(back?'Torna al sistema':'Torna alla mappa',back||close)+btn('Esplorazione galattica',()=>discoveries.click())+'</div>'+
   '<h3>Mappa galattica</h3>'+fixed.map(v=>row(...v)).join('')+'<h3>Mappa del sistema</h3>'+
   local.map(v=>row(...v)).join('')+'<h3>Forma e colore del dominio</h3>'+
   '<p>La forma del contorno dipende dalla specie. Il colore indica la civiltà o il proprietario del territorio.</p>'+
   factions+row('■','#ffbb74','Domini aziendali','La tinta del sistema può indicare il colore della società dominante. Il nome compare nei dettagli del sistema.')+
   '<h3>Merci prodotte</h3>'+goods.map((g,i)=>row(commodityMarks[i],commodityColors[i],g,'Produzione principale del sistema')).join(''));
 }
 const discoveries=$('phenomenaBtn'),center=$('mapCenter');
 discoveries.hidden=true;
 const toolbar=document.createElement('nav');toolbar.id='mapToolbar';toolbar.setAttribute('aria-label','Comandi mappa');
 const button=document.createElement('button');button.type='button';button.id='galaxyLegendButton';button.textContent='Legenda';
 button.onclick=()=>legend();
 const inbox=document.createElement('button');inbox.type='button';inbox.id='politicalInboxButton';
 inbox.onclick=()=>window.__politicalAI.mailbox();
 center.textContent='Centra';center.setAttribute('aria-label','Centra la mappa');
 toolbar.append(center,button,inbox);document.body.appendChild(toolbar);
 const css=document.createElement('style');css.textContent=`
 #phenomenaBtn[hidden], #mapToolbar[hidden], body.battle-live #mapToolbar {display:none!important}
 #mapToolbar {position:fixed;right:calc(8px + var(--safe-right,0px));top:calc(var(--game-top,46px) + var(--safe-top,0px) + 6px);
  z-index:3;display:flex;align-items:center;gap:4px}
 #mapToolbar button {position:static;min-height:32px;margin:0;padding:4px 6px;font-size:12px;line-height:1;
  white-space:nowrap;background:#14283c;border-color:#517b94}
 #hint {max-width:calc(100% - 205px - var(--safe-left,0px) - var(--safe-right,0px))}
 `;document.head.appendChild(css);
 function syncInbox(){
  const count=window.__politicalAI.pending();
  inbox.textContent='🔔 '+(count?Math.min(count,99)+(count>99?'+':''):'Notifiche');
  inbox.setAttribute('aria-label',count?'Notifiche, '+count+' proposte in attesa':'Notifiche e proposte');
 }
 syncInbox();setInterval(syncInbox,1200);
 const drawMap=draw;
 draw=function(){
  toolbar.hidden=(state.mode!=='galaxy'&&state.mode!=='system')||!!(window.__screenCovered&&window.__screenCovered());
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
