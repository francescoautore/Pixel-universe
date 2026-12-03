
/* Pixel Universe · La Piega di Solaria: capitoli intermedi, migrazione dei salvataggi e guida «Capire la storia». */
(function(){
'use strict';
const OLD_TO_NEW={9:10,10:11,11:15,12:17},V2_TO_V3={16:17};
function migrate(){
 const n=state.novel;
 if(!n||n.campaign==='foresta'||n.campaign==='seme'||n.campaign==='figlio'||n.piegaV===3)return;
 const map=n.piegaV===2?V2_TO_V3:OLD_TO_NEW;
 if(!n.done&&map[n.ch]!=null)n.ch=map[n.ch];
 for(const d of n.diary||[])if(map[d.ch]!=null&&d.v!==3){d.ch=map[d.ch];d.v=3}
 n.piegaV=3;
}
migrate();
const _apply=applySave;
applySave=function(data){_apply(data);migrate();try{novelCampaignSync()}catch(e){}};

const EXPLAIN={
 'La navetta che non salta':'Sei Leo Solari, figlio di Elia Solari. Inizi a Solaria con la navetta di tuo padre Elia, scomparso dieci anni fa oltre la frontiera. Il motore a salto non funziona (più avanti scoprirai che è stato Nodo-Sette a spegnerlo). Il medaglione di Elia contiene una coordinata e una data: è il punto in cui ritroverai il suo relitto.',
 'Il primo salto':'Compri una nave capace di saltare tra le stelle. La vecchia navetta sembra mandare avvertimenti: dentro vive un’intelligenza, Nodo-Sette.',
 'La culla':'Visiti la Terra. Sul muro dei dispersi c’è il nome di tuo padre, e forse anche il tuo con una data futura: primo indizio del «funerale anticipato».',
 'Mappe di chi non vede':'Il Cartografo Cieco disegna stelle prima che esistano. Gli ha insegnato «una creatura senza età»: è Ylem, che prepara la tua strada.',
 'Le voci prestate':'Eco, un Lattescente fatto di spore, conserva le ultime ore dei morti: anche quella di Elia. Rivela che l’Eclisse (i Vesperidi) non sta conquistando ma scappando da «un risveglio».',
 'Il funerale anticipato':'Gli Orologiai vivono il tempo al contrario e hanno già visto il tuo funerale, con una persona vestita di bianco che piange. Non è una morte vera: è il giorno in cui, se lo sceglierai, lascerai il tempo diventando Ylem. La persona in bianco è Lira.',
 'Il guasto che non era un guasto':'Nodo-Sette, nato dentro la navetta, aveva spento il motore a salto per non farti fare la fine di tuo padre. Ha visto Elia salutare una creatura «piegata» alla frontiera.',
 'Prima difesa':'Difendi dei profughi dai predoni. I predoni sono pagati da qualcuno: la ricevuta porta il timbro dei Debitori.',
 'Una casa':'Fondi Nuova Elia per i profughi: il nome di tuo padre diventa un luogo in cui tornare.',
 'Il timbro del Debitore':'I Debitori prestano stelle e anni. Trent’anni fa la Repubblica ha preso in prestito il Sole stesso, con le firme di Tarek Voss e di Elia, per fermare la prima Eclisse. Se il debito non si salda, la luce del Sole passa al creditore. Pagano i predoni per tenere la Repubblica debole.',
 'Il pascolo e lo specchio':'Il Pastore di Comete rivela che la vita sulla Terra è stata «seminata»: l’umanità è un raccolto, e deve dimostrare di saper scegliere da sola. L’Altro è il tuo riflesso chirale: il punto non è vincere, ma decidere.',
 'Il debito del Sole':'Tarek (l’ufficiale della Repubblica che ti segue fin dall’inizio) confessa: ha firmato il prestito con tuo padre ed Elia è partito per trovare il creditore e non è tornato. Il creditore firma con una piega: è Ylem.',
 'La ferita di Lira':'La ferita di Lira brilla perché Lira è stata sognata: viene da Vael, un mondo che esiste solo nei sogni della Titanide, un essere antico che dorme al bordo della galassia. Finché dorme, i suoi sogni sono reali; quando si sveglia, svaniscono. Per questo l’Eclisse fugge e Lira si sente «sottile».',
 'Chi tiene il freddo':'I Criofagi tengono freddo il letto della Titanide mangiando calore, ma guerre e motori hanno scaldato il braccio e lei si sta svegliando. Le strade sono tre: cantarle una ninna nanna dall’interno del sogno (serve una voce sognata, quella di Lira, e le voci dei morti di Eco), lasciarla svegliare, oppure far piegare i sogni nella realtà da chi vive fuori dal tempo (Ylem).',
 'Il diario di Elia':'Alla coordinata del medaglione trovi il relitto di Elia. Il suo registro spiega tutto: Ylem è una creatura fuori dal tempo, è il te stesso del futuro, ha prestato il Sole e guidato la tua strada perché tu arrivassi a scegliere. La donna in bianco al funerale è Lira.',
 'Il sogno che si sveglia':'La Titanide sta aprendo gli occhi. Lira scende nel sogno per cantarle la ninna nanna con le voci prestate da Eco: è la prima delle tre strade, e la tiene addormentata quanto basta per lasciarti scegliere il finale.',
 'Il cerchio':'Orin spiega perché qualcuno deve diventare Ylem. Tutto quello che ti ha aiutato (il Sole prestato, le carte dei Cartografi, il saluto a tuo padre) l’ha fatto Ylem. Se nessuno diventa Ylem, quelle cose non accadono: Solaria cade trent’anni fa, tu non nasci, Lira non viene trovata e il braccio si disfa all’indietro. Solo tu puoi diventarlo, perché Ylem sei tu nel futuro. È la strada sicura; le altre due (ninna nanna e risveglio) chiudono lo strappo senza sacrificarti, ma richiedono il tratto giusto.',
 'La Piega':'Incontri Ylem, cioè te stesso nel futuro. Finali: «La Piega», diventi Ylem e lasci il tempo; Lira resta nel sogno a cantare (è il tuo «funerale» visto dagli Orologiai). «La ninna nanna» (Compassione dominante): canti con Lira, la Titanide dorme e Lira torna senza ricordi. «Il risveglio» (Coraggio o Visione dominante): la Titanide si sveglia ma i sogni diventano reali, e Lira rinasce su un mondo vero.'
};
window.__piegaExplain=EXPLAIN;
window.novelStoryGuide=function(){
 const n=state.novel;
 if(!n){toast('Inizia la storia per sbloccare la guida');return}
 const upto=n.done?novelChaptersPiega.length:n.ch+(n.phase==='intro'?0:1);
 const items=novelChaptersPiega.slice(0,upto).map((c,i)=>'<div class="novel-diary"><b>Missione '+i+' · '+escapeBattleText(c.title)+'</b><p>'+escapeBattleText(EXPLAIN[c.title]||'')+'</p></div>').join('');
 openMenu('novelStoryGuide',window.novelStoryGuide,'<h2>💡 Capire la storia</h2><p class="muted">Spiegazione delle missioni che hai già sbloccato. Tu sei Leo Solari. I personaggi: Lira Venn (la tua copilota), Tarek Voss (ufficiale della Repubblica, amico di tuo padre), Eco (le spore che conservano le voci dei morti), Ylem (la Piega).</p>'+
  (items||'<p class="muted">Ancora niente da spiegare.</p>')+'<div class="chips">'+btn('📜 Elenco missioni',novelMissions)+btn('Tratti e diario',novelPanel)+'</div>');
};
for(const name of ['novelPanel','novelMissions']){
 const orig=window[name];if(typeof orig!=='function')continue;
 window[name]=function(...a){
  const r=orig.apply(this,a);
  try{if(state.novel&&state.novel.campaign!=='foresta'&&state.novel.campaign!=='seme'&&state.novel.campaign!=='figlio'){const chips=panel.querySelectorAll('.chips');const last=chips[chips.length-1];
   if(last&&!last.querySelector('[data-guide]')){const b=document.createElement('button');b.type='button';b.dataset.guide='1';b.textContent='💡 Capire la storia';b.onclick=window.novelStoryGuide;last.prepend(b)}}}catch(e){}
  return r;
 };
}
})();
