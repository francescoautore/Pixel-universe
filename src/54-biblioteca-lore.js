/* ═══ v5.9b · Biblioteca della Fortezza: generatore di racconti e lore ═══
   Crea libri sempre diversi su misteri, creature, avvenimenti, regole e leggi del gioco, più racconti brevi.
   Usa i dati veri della partita (specie, civiltà, sistemi, cronache, merci, licenze) e spiega le regole
   reali del gioco con la voce di chi vive nel braccio. La Fortezza chiede i libri con fortressLoreBooks(seme, quanti, scartati). */
(function(){
 const safe=(f,d)=>{try{const v=f();return v==null?d:v}catch(e){return d}};
 function rng(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const pick=(r,a)=>a[Math.floor(r()*a.length)];
 const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
 function data(){
  const SP=safe(()=>species.filter(Boolean),[]),CIV=safe(()=>civs.filter(Boolean),[]),SYS=safe(()=>systems.filter(s=>s&&s.planets),[]),INV=safe(()=>inventedSpecies.filter(Boolean),[]);
  const LOG=safe(()=>state.log.map(l=>String(l).replace(/^G\d+:\s*/,'')),[]);
  return {SP,CIV,SYS,INV,LOG,goods:safe(()=>goods,['Minerali','Cibo','Tecnologia','Carburante','Medicinali','Leghe']),lic:safe(()=>serviceLicences,[]),day:safe(()=>state.day,1),
   crew:safe(()=>state.ships.flatMap(s=>(s.crew?.members||[]).map(m=>({...m,ship:s.name}))),[]),relics:safe(()=>Object.values(relicTech),[])};
 }
 const names={
  first:['Ari','Sena','Ivo','Lira','Mara','Orin','Tess','Kael','Nima','Dario','Vela','Rhun','Ilse','Joran','Asha','Teo','Mirel','Caspian','Edda','Fen'],
  last:['Solis','Venn','Neri','Marek','Ikari','Rokar','Voss','Ash','Zhen','Calder','Morrow','Quill','Hale','Duran','Okafor','Lind'],
  roles:['pilota','cartografa','meccanico','mercante','medico di bordo','contrabbandiera','archivista','sentinella','cuoca di bordo','minatore']};
 const person=r=>pick(r,names.first)+' '+pick(r,names.last);
 const planetOf=(r,sys)=>{const ps=(sys.planets||[]).filter(p=>!p.gone);return ps.length?pick(r,ps).name:sys.name+' I'};
 const COLS={misteri:[[50,20,60],[30,30,60],[70,20,40]],creature:[[60,90,50],[90,70,40],[40,80,70]],avvenimenti:[[110,60,40],[90,40,30],[120,90,50]],regole:[[50,70,100],[40,60,80],[70,80,100]],leggi:[[110,30,30],[80,20,20],[130,100,50]],racconti:[[140,110,70],[60,50,90],[30,80,90]]};
 const AUTH={
  misteri:['Collettivo degli Insonni','Archivio proibito della fortezza','R. Vell, autopubblicato','Osservatori di Solaria','Anonimo, trovato sotto la scala'],
  creature:['Bestiario del Cartografo Cieco','Naturalisti di Kesh','Diari di un cacciatore di eco','Università di Concordia','Guardiacaccia della Frontiera'],
  avvenimenti:['Archivio di Concordia','Cronisti della Repubblica','Gazzetta dei Moli','Il Notaio','Storici di bordo'],
  regole:['Manuale del Comandante','Scuola di volo di Solaria','Gilda dei Mercanti','Ufficio Licenze della Repubblica','Cantieri della Repubblica'],
  leggi:['Codice della Repubblica Solare','Tribunale dei Moli','Consiglio di Concordia','Ufficio delle Dogane','Corte delle Stazioni'],
  racconti:['Lira V.','Elia Solari','Anonimo di bordo','Racconti della burrasca','Voci dal molo']};
 /* ── MISTERI ── */
 function mystery(r,D){
  const sys=pick(r,D.SYS)||{name:'una stella senza nome',planets:[]},civ=pick(r,D.CIV)||{name:'una civiltà perduta'},sp=pick(r,D.SP)||{name:'una specie ignota'};
  const hooks=[
   ['Il segnale di '+sys.name,'Da '+sys.name+' arriva un segnale che si ripete ogni '+(7+Math.floor(r()*40))+' ore. Non è un faro, non è una boa: le boe tacciono quando la flotta di '+civ.name+' passa di lì, il segnale no.'],
   ['La nave senza equipaggio','Una nave di '+civ.name+' è stata trovata alla deriva vicino a '+planetOf(r,sys)+', motori caldi, stiva piena, nessuno a bordo. I piatti in mensa erano ancora tiepidi.'],
   ['Il pianeta che respira','Gli strumenti dicono che '+planetOf(r,sys)+' cambia diametro, di pochissimo, due volte al giorno. Gli abitanti dicono che è normale. Nessuno chiede loro perché.'],
   ['Le luci sotto il mare di '+planetOf(r,sys),'Di notte, sotto la superficie, si accendono luci disposte in cerchi perfetti. I pescatori di '+sp.name+' non escono mai quando le vedono.'],
   ['Il debito di '+sys.name,'Nei registri del molo di '+sys.name+' c’è un debito firmato da un capitano che non è mai esistito. Gli interessi crescono ancora. Qualcuno, ogni anno, li paga.'],
   ['La stella che conta','Chi osserva '+sys.name+' abbastanza a lungo nota che la luce pulsa in gruppi: tre, uno, quattro, uno, cinque. Gli astronomi di '+civ.name+' hanno smesso di pubblicare i loro calcoli.'],
   ['Il seme sotto la montagna','C’è chi giura che sotto alcune fortezze della solitudine la roccia sia calda come pelle. Di notte, dicono, si sente battere qualcosa: lento, paziente, come un cuore che aspetta il raccolto.'],
   ['I Seminatori','Una vecchia mappa trovata in una nave abbandonata parla dei Vethrani: avrebbero seminato la vita in mezza galassia milioni di anni fa. Sulla mappa, accanto a '+sys.name+', c’è un solo segno. Significa «maturo».'],
   ['Il gigante alla finestra','Chi ha passato la notte in una fortezza della solitudine racconta di un gigante di centotrenta metri che si china alle vetrate, guarda, sbatte gli occhi e se ne va. Nessuno l’ha mai visto entrare. Nessuno l’ha mai visto fare del male.'],
   ['La Sfera','Intorno a una stella lontana qualcuno ha costruito un guscio. Dalle fessure filtra ancora luce, e i sensori di chi passa ricevono la stessa risposta, sempre uguale, in una lingua che nessuno parla più.'],
   ['Il Fronte delle Specie Libere','Umani, keth e vesh che si odiano tra loro più di quanto odino la Repubblica, eppure combattono insieme. Il loro motto è scritto sui muri di '+sys.name+': liberi da ogni cielo. Nessuno sa chi l’abbia scritto per primo.'],
   ['Il Velato','Il capo del Fronte non si mostra mai. Chi lo ha sentito parlare dice che la sua voce sembra venire da molto lontano, e che conosce i nomi dei figli di tutti i capitani della Repubblica.'],
   ['Le pieghe','Esistono versioni della galassia piegate accanto alla nostra, come pagine di un libro chiuso. Ylem le chiama pieghe. In alcune il cielo è viola, e le stelle stanno nei posti sbagliati.'],
   ['La guerra delle cinque galassie','Andromeda, il Triangolo, Vela, Orione e il Nexus: cinque galassie hanno aperto varchi nello stesso momento. Gli storici non sono d’accordo su chi li tenesse aperti. Le madri di '+sys.name+' sì.'],
   ['Il settimo pianeta','Le carte antiche di '+sys.name+' mostrano un pianeta in più. Le orbite vuote sono ancora lì, e i rottami che vi girano attorno non vengono da nessuna battaglia registrata.']];
  const [title,open]=pick(r,hooks);
  const theories=[
   'Prima teoria: un’eco dei Camminatori, rimasta impigliata nel sistema come una nota che non smette di suonare.',
   'Prima teoria: un esperimento di '+civ.name+' finito male e sepolto negli archivi riservati.',
   'Prima teoria: un errore degli strumenti. È la teoria preferita di chi non è mai stato lì.',
   'Prima teoria: un antico manufatto, forse parente del Cuore di Soglia, ancora acceso sotto la roccia.'];
  const theories2=[
   'Seconda teoria, sussurrata nei moli: la Piega. Chi conta i giorni, chi ricarica il mondo, chi ritorna sempre allo stesso punto.',
   'Seconda teoria: i '+sp.name+' sanno tutto e tacciono. La loro indole '+(sp.culture||'riservata').toLowerCase()+' rende difficile chiederglielo.',
   'Seconda teoria: è un messaggio, e il destinatario non è ancora nato.',
   'Seconda teoria: è un avvertimento. Le stelle, a volte, avvertono.'];
  const ends=['Chi va a vedere di persona torna con un racconto diverso. Nessuno torna senza.','Il fascicolo si interrompe qui. L’ultima pagina è stata strappata con cura.','Se ci passi con la tua flotta, spegni i motori per un minuto e ascolta. Poi scrivi qui sotto cosa hai sentito.','La risposta, dicono, è nella Foresta Nera. Ma nella Foresta le risposte costano care.'];
  return {g:'misteri',m:pick(r,['eye3','eye','stars','orb']),title,pages:[open,pick(r,theories),pick(r,theories2),pick(r,ends)]};
 }
 /* ── CREATURE ── */
 function creature(r,D){
  const useInv=D.INV.length&&r()<.35,sp=useInv?pick(r,D.INV):pick(r,D.SP);if(!sp)return null;
  const sys=pick(r,D.SYS)||{name:'?',planets:[]};
  const mood=sp.aggression!=null?(sp.aggression>66?'pericolosi se provocati':sp.aggression>33?'diffidenti ma non ostili':'pacifici fino all’imprudenza'):'imprevedibili';
  const fauna=[
   ['Le balene di vuoto di '+sys.name,'Lunghe come un incrociatore, nuotano nella fascia di detriti di '+sys.name+' e si nutrono di ghiaccio e metallo. Seguono le nubi di rottami dopo le battaglie: per loro una guerra è un banchetto.','Quando cantano, i ricevitori di bordo gracchiano. Non sono pericolose, ma una nave che resta ferma troppo a lungo può essere scambiata per un relitto.'],
   ['Gli eterei','Sono gli animali che si sentono dalle terrazze delle fortezze: un verso che sembra venire dal cielo. Nessuno li ha mai visti bene, perché volano dentro le nubi basse.','Si avvicinano al crepuscolo e quando c’è burrasca. Non temono il fuoco: anzi, lo guardano.'],
   ['I falchi di cenere di '+planetOf(r,sys),'Nidificano sulle pareti dei vulcani e cacciano nelle correnti calde. Il loro piumaggio si scurisce col fumo: un falco nero è un falco vecchio.','I minatori li considerano di buon auspicio: dove volano, la roccia è stabile.'],
   ['Le meduse di luce','Fluttuano nell’alta atmosfera dei giganti gassosi, accendendosi a ondate. Le città sospese le seguono per orientarsi nelle tempeste.','Toccarle non fa male: lascia sulla pelle un bagliore che dura una notte.'],
   ['I custodi dei relitti','Piccole creature metalliche, forse vive, forse no, che abitano gli scafi abbandonati. Riparano ciò che trovano rotto, secondo un disegno che nessuno capisce.','Se ne trovi una in stiva, i meccanici dicono di lasciarla stare: la nave consumerà meno carburante.']];
  if(r()<.45){const [t,a,b]=pick(r,fauna);return {g:'creature',m:'eye',title:t,pages:[a,b,'Classificazione: '+pick(r,['innocua','da osservare a distanza','protetta dalla Repubblica','non ancora classificata'])+'. Avvistamenti registrati: '+(2+Math.floor(r()*90))+'.']}}
  const title=pick(r,['Bestiario: i ','Vita e costumi dei ','Incontri con i ','Ciò che sappiamo dei '])+sp.name;
  const pages=[sp.name+'. Corpo: '+(sp.body||'sconosciuto').toLowerCase()+'. Ambiente d’origine: '+(sp.habitat||'ignoto').toLowerCase()+'. Cultura: '+(sp.culture||'misteriosa').toLowerCase()+'.',
   'Sono '+mood+'. '+(sp.trade!=null?(sp.trade>60?'Commerciano volentieri e ricordano chi li ha trattati bene.':'Il commercio non li interessa molto: preferiscono scambiare favori.'):'Le loro abitudini commerciali sono un mistero.')+' '+(sp.science!=null&&sp.science>60?'Le loro navi sono tra le più avanzate del braccio.':'Le loro navi sono semplici ma ostinate.'),
   'Le loro navi: '+(sp.ships||'mai viste da vicino').toLowerCase()+'. Le loro città: '+(sp.architecture||'nessuno le ha descritte').toLowerCase()+'.',
   sp.lore||('Una leggenda dei '+sp.name+' dice che ogni stella ha un nome segreto, e che chi lo pronuncia può tornare a casa da qualunque punto del cielo.'),
   sp.secret?('Ciò che non dicono:\n\n'+sp.secret):('Consiglio del naturalista: '+pick(r,['non fissarli negli occhi durante il primo incontro.','offri sempre qualcosa da mangiare, anche solo pane.','non interromperli quando cantano.','ricorda il loro nome completo: per loro è una promessa.']))];
  return {g:'creature',m:'eye',title,pages};
 }
 /* ── AVVENIMENTI ── */
 function events(r,D){
  const civ=pick(r,D.CIV),civ2=pick(r,D.CIV),sys=pick(r,D.SYS)||{name:'?',planets:[]};
  if(D.LOG.length>3&&r()<.4){const lines=D.LOG.slice(0,40).filter((_,i)=>r()<.5).slice(0,8);
   return {g:'avvenimenti',m:'quill',title:'Cronache recenti del braccio',pages:['Raccolta dei fatti più recenti, trascritti dai moli e dalle boe di comunicazione. Sono accaduti davvero, mentre viaggiavi.',lines.slice(0,4).join('\n\n')||'…',lines.slice(4).join('\n\n')||'Il resto delle trasmissioni è disturbato.','Il cronista annota: «Chi legge questi fatti tra cento anni li chiamerà storia. Noi li chiamiamo martedì.»']}}
  const kinds=[
   ['La battaglia di '+sys.name,['Nel sistema '+sys.name+' le flotte di '+(civ?.name||'una civiltà')+' e '+(civ2?.name||'i loro nemici')+' si scontrarono per '+(2+Math.floor(r()*9))+' giorni.','Ciò che resta di quella battaglia gira ancora intorno alla stella: una nube di rottami e casse di carico, che le reti traenti dei mercanti ripuliscono a poco a poco.','Gli storici non sono d’accordo su chi abbia vinto. I mercanti sì: hanno vinto loro.']],
   ['La carestia di '+planetOf(r,sys),['Un anno il '+pick(r,D.goods).toLowerCase()+' smise di arrivare a '+planetOf(r,sys)+'. I prezzi salirono così tanto che un carico valeva quanto una nave.','Furono i piccoli mercanti indipendenti a salvare il pianeta, comprando dove si produceva e vendendo dove mancava.','Da allora, sul molo principale, c’è una statua senza volto: «Al mercante che arrivò in tempo».']],
   ['Il trattato di '+sys.name,[(civ?.name||'Due popoli')+' e '+(civ2?.name||'i loro vicini')+' firmarono a '+sys.name+' un trattato di pace che doveva durare cento anni.','Durò '+(3+Math.floor(r()*40))+' giorni. Il documento originale è conservato in una teca, con l’inchiostro ancora lucido.','Ogni volta che una delle due civiltà diventa troppo forte, qualcuno lo tira fuori e lo rilegge ad alta voce.']],
   ['La caduta della stazione di '+planetOf(r,sys),['Le stazioni orbitali dei pianeti si difendono con torrette, scudi e corvette di pattuglia. Quella di '+planetOf(r,sys)+' ne aveva troppo poche.','Gli assalitori colpirono per giorni. Quando l’integrità arrivò a zero, la stazione si spense e diventò un relitto che orbita ancora oggi.','Fu ricostruita un anno dopo. Il nuovo governatore fece una sola richiesta: «Più pattuglie».']],
   ['La conquista della Cittadella',['La Sede galattica della Repubblica non è mai caduta. Trenta navi la sorvegliano e la stazione è grande quasi quanto la stella del Sistema Solare.','Chi la prendesse, dice la legge, comanderebbe la Repubblica senza elezioni. Molti ci hanno pensato. Nessuno, finora, ci ha provato due volte.']],
   ['L’infezione di '+planetOf(r,sys),['Un relitto precipitò su '+planetOf(r,sys)+'. Nessuno sapeva cosa portasse. In tre giorni metà della colonia aveva la febbre.','Servirono medicinali, quarantene e una creatura che non si ammalava. Il suo sangue fermò le spore. Da allora, in quel porto, nessuno vende più creature.']],
   ['Il primo salto',['Il primo salto iperspaziale della Repubblica partì da Solaria. Il motore era grande come una casa e consumava più di quanto la nave potesse portare.','Le navette iniziali, ancora oggi, nascono senza motore a salto: devono guadagnarselo.','Il pilota del primo salto tornò dopo tre giorni. Disse solo: «Là fuori c’è più posto di quanto pensassimo».']]];
  const [title,pages]=pick(r,kinds);return {g:'avvenimenti',m:'crown',title,pages};
 }
 /* ── REGOLE (spiegano le meccaniche vere del gioco) ── */
 const RULES=[
  ['I token dei moduli',['Ogni nave ha la sua dotazione di token: un token per ogni modulo montato oltre a quelli di fabbrica. I token di una nave non si spendono su un’altra.','Si parte da 10. La categoria aggiunge qualcosa: esplorazione niente, commercio e miniera uno, colonia due, guerra tre, portacaccia cinque.','Ogni classe di scafo vale due token, ogni grado di licenza altri due, ogni promozione del capitano uno. Gli artefatti valgono su tutte le navi.','Le navi usate e quelle di scorta hanno moduli fissi e non consumano token.']],
  ['Le licenze del comandante',null],
  ['Rottami e raggio traente',['Dopo una battaglia i rottami non si disperdono: restano in orbita attorno alla stella, in una nube che si vede dalla mappa.','Il raggio traente li richiama verso il portellone della nave come una calamita, lentamente: non avere fretta, il carico arriva tutto.','Le casse più grandi sono carichi veri, merci che finiscono in stiva.']],
  ['Le stazioni orbitali',['Ogni pianeta che governi ha una stazione che gli orbita intorno. Toccala per entrarci.','Dentro trovi il consiglio che governa il pianeta e personale da arruolare: tesoriere, mercante di rotta, capo della sicurezza, comandante di pattuglia.','Nessuno di loro prende uno stipendio. Ognuno trattiene una percentuale del guadagno che porta: il tesoriere e il mercante il venti per cento, gli addetti alla difesa il quindici per cento del bottino degli assalti respinti.','In guerra le stazioni possono essere assalite. Se le difese non bastano perdono integrità e alla fine vengono distrutte. Si possono ricostruire.']],
  ['Mercanteggiare',['Ogni capitano ha un livello di combattimento e una capacità di mercanteggiare. Quella del capitano dell’ammiraglia cambia i prezzi che la flotta ottiene, in meglio o in peggio.','Un tesoriere assunto in una stazione orbitale migliora i prezzi di tutta la flotta, in ogni sistema.','I capitani imparano col tempo, più in fretta se c’è un tesoriere a formarli e se guidano navi da commercio.','E la regola più antica resta: compra dove la merce nasce, vendi dove manca.']],
  ['I portacaccia',['I portacaccia sono le navi più lunghe del braccio. Portano stormi di caccia sul dorso.','In battaglia i caccia nascono a poppa, corrono lungo la rampa dorsale accelerando e si sganciano dalla prua: solo allora entrano in combattimento.','Il numero di caccia cresce con la classe della nave e con il livello dell’hangar.']],
  ['La gerarchia delle navi da guerra',['Le navi da guerra si ordinano come nelle marine antiche: corvetta, fregata, cacciatorpediniere, incrociatore, corazzata.','Più la classe è pesante, più la nave è potente e lenta: le corvette restano le più veloci.','I portacaccia stanno a parte: valgono per gli stormi che portano, non per i cannoni.']],
  ['Ombre e controluce',['Ogni pianeta, stazione e asteroide proietta un cono d’ombra lontano dalla stella. Le navi lo attraversano e si scuriscono.','Quando una nave passa sopra il disco della stella, diventa una sagoma nera e getta fasci d’ombra sottili che corrono verso l’esterno, come raggi al contrario.']],
  ['La Sede galattica della Repubblica',['Nel Sistema Solare una stazione grande quasi quanto la stella le ruota sopra, con decine di navi attraccate. È la sede della Repubblica Solare.','La protegge una guardia di trenta navi da guerra e portacaccia. Ogni assalto vinto ne abbatte dieci; se ti fermi, la guardia si ricostituisce di una nave al giorno.','Chi la conquista comanda la Repubblica senza più elezioni e riceve ogni giorno un tributo da tutte le civiltà.']],
  ['I sistemi misteriosi',['Sette stelle lontane non somigliano a nessun’altra: la Stella di Sangue, la Sfera di Dyson, l’Occhio di Smeraldo, il Sole Nero, la Stella di Ghiaccio, la Pulsar Viola e la Corona d’Oro Antico.','Ognuna nasconde una missione a tappe: raggiungere un punto, restargli vicino mentre i sensori registrano, estrarre asteroidi, combattere i guardiani.','Chi la porta a termine riceve migliaia di crediti e un reperto: un artefatto, una tecnologia o un’arca.']],
  ['L’hangar sotto la montagna',['Nella galleria dell’ala ovest della Fortezza c’è un ascensore. Scende per dodici piani dentro la roccia, fino a un hangar scavato nella montagna.','Lì aspetta la tua nave. Toccala: il tetto si apre, la nave sale verso il cielo e ti ritrovi sulla mappa del sistema.','Con «Torna su» risali in casa. La prima volta che giochi, la tua avventura comincia proprio dalla Fortezza.']],
  ['Gli arcade della Fortezza',['Al piano di sopra i tre cabinati sono veri: Galaxy Raid, Maze Munch e Neon Racer. Si gioca toccando lo schermo del cabinato.','In galleria c’è un tavolo da ping pong: trascina il dito per muovere la racchetta, più veloce è il gesto più forte è il colpo. Undici punti, due di scarto.','I record restano nel salvataggio. Nella Fortezza la colonna sonora tace: suona solo il jukebox.']],
  ['Governare dall’orbita',['Non serve sbarcare per governare un pianeta: «Gestisci colonia» mostra i bisogni (cibo, energia, case, danni, ordine, difese, governatore) e cosa serve per risolverli.','Sotto ci sono le entrate e le spese di ogni giorno e i pulsanti per città, cantiere, fabbriche, stazione orbitale e ricostruzione.','La gestione automatica, attiva di serie, ripara, porta in pari cibo ed energia, costruisce case e difese e investe nel reddito, tenendo una riserva di crediti. Si può sempre costruire a mano.']],
  ['Potere e prestigio',['Le licenze non si guadagnano solo con la carriera. L’Ufficio Licenze guarda anche il potere (flotta, navi, pianeti e loro difese) e il prestigio (scoperte, colonie, vittorie, persone soccorse, reputazione, fiducia).','Quando entrambi superano la soglia di un grado, la licenza arriva da sola. Una licenza ottenuta non si perde.','Le soglie, dalla A alla E: potere 60, 150, 320, 600, 1000; prestigio 20, 50, 100, 180, 300.']],
  ['Il gancio da traino',['Una nave senza carburante o un relitto si possono agganciare con un cavo lungo due volte la nave. La velocità è la somma dei due motori, uno contro l’altro.','La nave agganciata ti segue anche nei salti di curvatura e iperspaziali. Ma se i suoi motori sono più forti dei tuoi, al momento del salto spezza il cavo: i mercanti fuggono, le navi armate attaccano.','Un relitto può essere scagliato su un pianeta. Ciò che porta dentro non resta dentro a lungo.']],
  ['I mercantili e i loro moduli',['Una nave con l’ordine di mercante compra dove costa poco e vende dove si paga di più.','La stiva decide quanto porta a ogni viaggio: più stiva, più guadagno, finché il mercato ha merce e la cassa ha crediti.','I motori accorciano i viaggi tra un sistema e l’altro: più consegne al giorno, più guadagno. Nel commercio locale conta solo la stiva.']],
  ['Navi abbandonate',['Ai margini dei sistemi galleggiano navi che nessuno ha chiuso. Si possono abbordare con un massimo di tre compagni: equipaggio, guardie dell’hangar, creature addestrate.','A bordo si va con la torcia e la pistola laser. Il rilevatore di movimento in alto mostra ciò che si avvicina. Il pulsante «Avanti» manda un esploratore a fare da esca.','In fondo c’è un baule: tecnologie, artefatti, crediti. E sempre qualcuno che lo sorveglia.']],
  ['Le colonie',['La Repubblica costruisce un solo tipo di nave colonia: robusta, lenta, con abbastanza posto per fondare un avamposto.','I vecchi modelli restano a chi li possiede già, ma i cantieri non li producono più.']]];
 function rules(r,D,i){
  const [title,p]=RULES[i%RULES.length];let pages=p;
  if(!pages){const L=D.lic.length?D.lic:['Pilota civile','Licenza A','Licenza B','Licenza C','Licenza D','Licenza E'];
   pages=['Le licenze dicono quali scafi puoi comandare. Si sale di grado con la carriera, oppure quando potere e prestigio bastano: l’Ufficio Licenze le rilascia da solo.',L.map((l,k)=>(k+1)+'. '+l).join('\n'),'Senza la licenza giusta un cantiere non ti consegnerà la nave, anche se puoi pagarla.','Ogni grado di licenza dà anche due token moduli in più a ogni nave.']}
  return {g:'regole',m:pick(r,['ship','joy','coin','stars']),title:(i>=RULES.length?'Appunti di volo: ':'')+title,pages};
 }
 /* ── LEGGI ── */
 function laws(r,D,i){
  const civ=pick(r,D.CIV),articles=[
   'Art. 1 — Ogni capitano risponde della propria nave e di ciò che trasporta.',
   'Art. 2 — Nessun cantiere della Repubblica consegna uno scafo senza la licenza corrispondente.',
   'Art. 3 — Chi attacca una nave mercantile disarmata è annotato nel registro delle aggressioni. Ogni conquista pesa sei, ogni attacco a un mercante pesa due. Le difese non pesano niente.',
   'Art. 4 — I rottami di una battaglia appartengono a chi li raccoglie per primo, purché non siano già agganciati da un raggio traente altrui.',
   'Art. 5 — Le stazioni orbitali sono territorio del pianeta che le ospita. Assaltarle è atto di guerra.',
   'Art. 6 — Il personale di stazione non riceve stipendio: è pagato con una quota del guadagno che produce. È vietato trattenere più di quanto pattuito.',
   'Art. 7 — Ogni nave colonia deve essere del modello approvato dalla Repubblica.',
   'Art. 9 — Le fortezze della solitudine non possono essere perquisite. Ciò che vi si legge resta tra il lettore e il mare.',
   'Art. 10 — È vietato vendere a '+(civ?civ.name:'una potenza nemica')+' armi o leghe durante una guerra dichiarata.',
   'Art. 11 — Chi trova un manufatto antico deve dichiararlo entro sette giorni. Nessuno lo fa mai.',
   'Art. 12 — Un libro gettato via non è un libro perso: torna sullo scaffale di qualcun altro.',
   'Art. 13 — Chi detiene la Cittadella detiene il seggio della Repubblica. Le elezioni sono sospese finché la Cittadella non cambia mano.',
   'Art. 14 — Una nave agganciata con il cavo da traino resta proprietà del suo equipaggio. Trascinarla oltre un salto senza consenso è sequestro.',
   'Art. 15 — Chi scaglia un relitto infetto su un pianeta abitato commette crimine contro le specie. La bonifica è dovuta da chi l’ha causata.',
   'Art. 16 — Le licenze si rilasciano per carriera o per potere e prestigio. Una licenza rilasciata non si revoca.'];
  const titles=['Codice della Repubblica Solare','Regolamento dei moli','Diritto delle stazioni orbitali','Leggi di guerra del braccio','Commentario al Codice'];
  const t=titles[i%titles.length],sel=articles.slice().sort(()=>r()-.5).slice(0,6).sort((a,b)=>parseInt(a.slice(5))-parseInt(b.slice(5)));
  return {g:'leggi',m:'crown',title:t+(i>=titles.length?' (edizione '+(i+1)+')':''),pages:['Testo vigente al giorno '+D.day+'. Copia ad uso dei capitani.',sel.slice(0,3).join('\n\n'),sel.slice(3).join('\n\n'),pick(r,['Nota a margine, scritta a matita: «Nessuno ha mai letto l’articolo 9 ad alta voce».','Timbro: Tribunale dei Moli. Firma illeggibile.','Questa copia è stata corretta a mano in più punti. Le correzioni sono più severe del testo.'])]};
 }
 /* ── RACCONTI ── */
 function story(r,D){
  const crew=D.crew.length&&r()<.5?pick(r,D.crew):null,hero=crew?crew.name:person(r),role=crew?(crew.role||'membro dell’equipaggio').toLowerCase():pick(r,names.roles);
  const sys=pick(r,D.SYS)||{name:'Solaria',planets:[]},pl=planetOf(r,sys),civ=pick(r,D.CIV),sp=pick(r,D.SP),good=pick(r,D.goods).toLowerCase(),other=person(r);
  const wants=['ritrovare una sorella partita vent’anni prima su una nave di linea','consegnare un carico di '+good+' prima che il prezzo crollasse','scoprire chi aveva firmato il debito a nome di suo padre','vedere una volta sola le luci sotto il mare di '+pl,'riportare a casa la vecchia nave di famiglia','dimenticare una battaglia combattuta a '+sys.name];
  const obst=['una burrasca che chiuse il molo per nove giorni','un posto di blocco di '+(civ?.name||'una flotta straniera'),'un motore a salto che si spegneva sempre alla stessa ora','un contratto scritto in una lingua dei '+(sp?.name||'nativi'),'un gatto grigio che si rifiutava di scendere dalla stiva','la nube di rottami di una battaglia che nessuno ricordava'];
  const twists=[other+', il vecchio custode del molo, sapeva già tutto, e aspettava solo che qualcuno glielo chiedesse.','La risposta era scritta su una pagina di un libro dimenticato in una fortezza della solitudine.','Il carico non era '+good+'. Non lo era mai stato.','Ciò che cercava, per tutto quel tempo, aveva cercato a sua volta.','Il raggio traente, una notte, riportò a bordo una cassa con il suo nome sopra.','Una Camminatrice del Vuoto si fermò davanti a '+hero.split(' ')[0]+' e disse una sola parola: «Ancora».'];
  const ends=['Il ritorno a casa portò meno di quanto sperato, e più di quanto immaginato.','Nessuno seppe mai come finì. Ma da allora, a ogni tramonto, sulla nave si accendeva un fuoco.','Il giorno dopo ripartì. Il braccio è grande, e certe storie non finiscono: cambiano nave.','Sul diario di bordo, quella sera, scrisse soltanto: «Ne valeva la pena».'];
  const title=pick(r,['Diario di rotta: '+sys.name,'Una notte a '+pl,'Il viaggio di '+hero.split(' ')[0],'Ciò che portava la stiva','L’ultima rotta per '+sys.name,'Il molo di '+pl]);
  return {g:'racconti',m:'quill',title,pages:[cap(hero)+', '+role+', voleva soltanto '+pick(r,wants)+'.','Ma c’era '+pick(r,obst)+'. Per giorni non successe niente, ed è proprio quando non succede niente che succedono le cose.',pick(r,twists),pick(r,ends)]};
 }
 // v6.22 · i leviatani esistono davvero nei sistemi (src/80): il bestiario dice dove stanno e come si comportano
 function leviathanBook(r,k){
  const SPS=safe(()=>window.__levSpecies,[]),L=safe(()=>window.__leviathans(),[]);if(!SPS.length)return null;
  const au=pick(r,['Bestiario del Cartografo Cieco','Diari di un cacciatore di eco','Guardiacaccia della Frontiera','Naturalisti di Kesh']);
  const warn='Sono pacifici finché nessuno li molesta. Un leviatano colpito si volta contro chi gli ha sparato e lo insegue, morso dopo morso; se a colpirlo sei stato tu, se ne ricorda per giorni. In battaglia i vecchi capitani fanno in modo che sia il nemico ad averlo sulla linea di tiro.';
  if(k%2===0||!L.length){const s=SPS[Math.floor(k/2)%SPS.length],where=L.filter(l=>l.kind===s.n).slice(0,3).map(l=>l.system);
   return {g:'creature',m:'eye',lev:1,title:'Bestiario dei leviatani: '+s.n,author:au,pages:[
    s.n+'. Carattere: '+s.char+'. Si nutre di '+s.diet+'. Vive fino a '+s.life.toLocaleString('it-IT')+' anni, e non smette mai di crescere: i più giovani sono grandi come una nave, i più vecchi, di rado, più di un pianeta.',
    'Comportamento: '+s.beh+'. '+({balena:'Chi segue il loro canto salta tra le stelle spendendo meno.',cantore:'Avverte i capitani quando sente arrivare i pirati.',spazzino:'Mangia solo i rottami già depredati: sulle nubi intatte fa soltanto finta.',geode:'I più vecchi portano una colonia sul dorso, che commercia con chi attracca.',pellegrino:'Chi li segue da vicino trova la rotta verso un’altra galassia.',corona:'Se qualcuno la molesta, la sua stella erutta per giorni.',cingimondo:'Dai pianeti che abbraccia lo si vede attraversare il cielo.'}[s.k]||''),
    'Amore: '+s.mate+'. Prole: '+s.prole+'.',
    (where.length?'Avvistamenti certi: '+where.join(', ')+'. ':'Non ne è stato ancora avvistato nessuno da queste parti. ')+warn]}}
  const l=L[k%L.length],s=SPS.find(x=>x.n===l.kind)||SPS[0];
  const title=pick(r,['Il leviatano di ','Diario di una caccia mancata a ','Chi nuota a ','Il canto che viene da '])+l.system;
  return {g:'creature',m:'eye',lev:1,title,author:au,pages:[
   (l.attach==='star'?'Attorno alla stella di '+l.system+' è avvolta':l.attach==='planet'?'Attorno a un pianeta di '+l.system+' è avvolto':'A '+l.system+' nuota')+' un esemplare di '+s.n.toLowerCase()+' che i piloti chiamano «'+l.name+'». Ha circa '+l.age.toLocaleString('it-IT')+' anni.',
   'Mangia '+s.diet+' ed è '+s.char+'. '+s.beh[0].toUpperCase()+s.beh.slice(1)+'.',
   'Nella stagione degli amori '+s.mate+'. Poi, '+s.prole+'.',
   warn+' '+pick(r,['«È l’unica alleata che non chiede la paga», diceva uno di loro.','Chi ci ha provato racconta di non aver mai visto una flotta ritirarsi così in fretta.','Ma attenzione: dopo un po’ si calma, e torna a nuotare dove le pare.'])]};
 }
 // v6.26 · racconti sui leviatani: storie brevi con esemplari, sistemi e specie veri del gioco
 function leviathanTale(r,k){
  const L=safe(()=>window.__leviathans(),[]),SPS=safe(()=>window.__levSpecies,[]);if(!L.length||!SPS.length)return null;
  const l=L[(k*7)%L.length],s=SPS.find(x=>x.n===l.kind)||SPS[0],sys=l.system,nm=l.name;
  const cap=pick(r,['Iria Valdes','Tomas Okafor','Mira Seddon','Bram Kessler','Juno Alvaro','Teodor Vance','Lin Hadar','Sasha Morell']),nave=pick(r,['Lenta Speranza','Coda di Cometa','Ultima Rotta','Madre di Ferro','Vela Grigia','Sentinella Pigra']);
  const T=[
   ()=>({t:'L’orfano della '+nave,p:[
    'Il primo giorno lo trovarono attaccato allo scafo, piccolo come una scialuppa, che piangeva sulle frequenze di servizio. Della madre, una '+s.n.toLowerCase()+', restava una carcassa ai margini di '+sys+'.',
    cap+' non voleva tenerlo. Poi il piccolo imparò a seguire la nave da una stella all’altra, e la ciurma cominciò a lasciargli i rottami delle battaglie come si lascia il latte a un gatto.',
    'In battaglia si nascondeva dietro l’ammiraglia. Un giorno un colpo pirata lo sfiorò, e la '+nave+' sparò come non aveva mai sparato. Dopo, nessuno a bordo lo chiamò più «il piccolo».',
    'Non è mai morto. Quando lo colpiscono troppe volte si allontana dallo scontro, aspetta che finisca, e torna. «È più testardo di me», scrisse '+cap+' sul diario. «E vive più a lungo.»']}),
   ()=>({t:'L’ultima fuocina',p:[
    'I balenieri di '+sys+' cacciavano '+nm+' da tre generazioni. Ci vollero diciotto navi, legate l’una all’altra, per tenere il cavo teso quando finalmente la fuocina entrò.',
    'Il leviatano non scappò. Si voltò verso le navi e cantò, e i ricevitori di tutte le diciotto plance gracchiarono la stessa nota per un giorno intero.',
    'Quando il cavo si spezzò, nessuno lo riavvolse. '+cap+', che comandava la caccia, vendette l’ambra al mercato nero e con i soldi comprò una nave da trasporto, e non tornò più a '+sys+'.',
    'Dicono che il branco si ricordi ancora delle diciotto navi. Chi ci passa con una baleniera in formazione trova occhi rossi ad aspettarlo.']}),
   ()=>({t:'Il canto per '+sys,p:[
    'Le balene del vuoto non sanno di essere cartografe. Cantano, e il loro canto rimbalza sulle pieghe dello spazio come l’acqua sulle rocce, disegnando i passaggi più corti.',
    cap+' lo scoprì per caso: ogni volta che saltava da '+sys+' mentre il branco cantava, il motore consumava meno. Ci mise anni a convincere la Repubblica.',
    'Oggi nelle scuole di volo lo insegnano come una curiosità. Ma i vecchi piloti aspettano ancora il canto prima di saltare, e lo chiamano «il passaggio».',
    '«Non sono loro che ci seguono», diceva '+cap+'. «Siamo noi che finalmente abbiamo imparato ad ascoltare.»']}),
   ()=>({t:'Una città sul dorso',p:[
    'Sul dorso di un geode errante di novemila anni c’è una città. Duecento persone, tre generazioni, nessuna bandiera: vivono tra i cristalli che gli crescono sulla schiena.',
    'Comprano minerali da chiunque attracchi, li danno da mangiare al geode, e in cambio il geode li porta in giro per la galassia senza chiedere niente.',
    cap+' ci passò una notte sola. Ne ripartì con un cristallo vivo in stiva e la sensazione di essere stato ospite in casa di qualcun altro.',
    'Il geode non sa della città. O forse sì, e la porta in giro apposta, come una conchiglia porta il mare.']}),
   ()=>({t:'Dentro la carcassa',p:[
    'I leviatani muoiono di vecchiaia, prima o poi. Quello che resta è uno scheletro lungo come una stazione, che gira piano attorno alla stella finché qualcuno non lo trova.',
    cap+' entrò nella carcassa di '+nm+' con una torcia e quattro uomini. Le costole erano coperte di cristalli e qualcosa, nel buio, si muoveva ancora.',
    'Nel cranio trovarono un baule. Non era del leviatano: era di qualcuno che ci era entrato prima di loro, e non era più uscito.',
    'Ne uscirono in tre. Il baule era pieno di tecnologia, e '+cap+' non raccontò mai a nessuno cosa avesse visto in fondo alla spina dorsale.']}),
   ()=>({t:'I pellegrini',p:[
    'Ogni qualche anno una mandria di pellegrini intergalattici attraversa i sistemi di confine. Non si fermano, non mangiano, non guardano nessuno.',
    cap+' li seguì per venticinque secondi esatti, la distanza massima che il motore reggeva. Bastò: davanti alla prua si aprì la rotta verso un’altra galassia.',
    'Nessuno sa dove vadano. Sappiamo solo che tornano, migliaia di anni dopo, e che i piccoli nati durante il viaggio sono già grandi quanto una nave.',
    '«Sono il motivo per cui le galassie non sono isole», scrisse '+cap+'. «Qualcuno, da sempre, fa la spola.»']}),
   ()=>({t:'La stella che si arrabbiò',p:[
    'Attorno alla stella di '+sys+' vive una corona vivente: un anello di carne e luce che porta idrogeno alla stella e in cambio si scalda.',
    'Durante l’assedio di '+sys+' le flotte spararono per ore. Molti colpi finirono sulla stella. La corona si mosse, e la stella eruttò.',
    'Per otto giorni nessuna nave poté avvicinarsi. I brillamenti colpivano chiunque, amici e nemici, senza distinguere le bandiere.',
    'Alla fine dell’ottavo giorno la corona tornò a dormire. L’assedio non ricominciò: '+cap+', che comandava, disse che c’era già un padrone, in quel sistema.']}),
   ()=>({t:'Gli spazzini di '+sys,p:[
    'Dopo ogni battaglia arrivano gli spazzini corazzati. Si fermano ai bordi della nube di rottami e aspettano.',
    'Non mangiano subito. Annusano, girano, fanno finta di masticare. Mangiano davvero solo quando la nube è già stata depredata: non rubano mai a chi ha combattuto.',
    cap+' li osservò per una settimana dalla '+nave+'. Alla fine della settimana la nube era sparita, e gli spazzini con lei.',
    '«I più educati del cielo», li chiamava. «Aspettano che il padrone di casa abbia finito di mangiare.»']})];
  const x=T[(k+Math.floor(r()*3))%T.length]();return {g:'racconti',m:'quill',lev:1,title:x.t,author:cap,pages:x.p};
 }
 const GEN=['misteri','creature','avvenimenti','regole','leggi','racconti'];
 // libri deterministici per seme e indice: lo stesso scaffale resta uguale finché non butti un libro
 window.fortressLoreBooks=function(seed,count,skip){
  const D=data(),out=[],seen=new Set(skip||[]);let i=0;
  while(out.length<count&&i<count*6){
   const g=GEN[i%GEN.length],k=Math.floor(i/GEN.length),r=rng((seed|0)*7919+i*104729+13);i++;
   let b=null;
   try{b=g==='misteri'?mystery(r,D):g==='creature'?((k%3===1&&leviathanBook(r,k))||creature(r,D)):g==='avvenimenti'?events(r,D):g==='regole'?rules(r,D,k):g==='leggi'?laws(r,D,k):(k%2===0&&window.dynastyBook?window.dynastyBook((Math.abs(seed|0)+k/2)%50):(k%4===1&&leviathanTale(r,k))||story(r,D))}catch(e){b=null}
   if(!b||seen.has(b.title))continue;seen.add(b.title);
   b.author=b.author||pick(r,AUTH[b.g]);b.col=pick(r,COLS[b.g]);b.lore=1;
   // v6.21 · alcuni misteri e bestiari dicono il vero: a matita, l'ultima pagina indica dove cercare
   if((g==='misteri'||g==='creature')&&!b.lev){let h=7;for(let j=0;j<b.title.length;j++)h=(h*31+b.title.charCodeAt(j))>>>0;
    const SY=safe(()=>systems,[]);if(h%3===0&&SY.length>2){let si=h%SY.length;if(si===safe(()=>state.system,-1))si=(si+1)%SY.length;const sn=SY[si]&&SY[si].name;
     if(sn){b.pages=b.pages.concat(['Sull’ultima pagina, a matita, una mano diversa: «È tutto vero. Cercate in '+sn+'.»']);b.secret={si}}}}
   out.push(b);
  }
  return out;
 };
 window.FORTRESS_GEN_NAMES={creature:'Creature',avvenimenti:'Avvenimenti',regole:'Regole del gioco',leggi:'Leggi',racconti:'Racconti'};
})();
