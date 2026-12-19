/* ───────── v6.23 · Leviatani spaziali ─────────
   Dieci specie (palette LEV): colori scuri, gusti, carattere, comportamento, corteggiamento e prole.
   - Vivono migliaia di anni; la taglia cresce con l'età: da quella di una nave di classe 1 fino, di rado, a più di un pianeta.
   - Pacifici se nessuno li molesta. In battaglia chi li colpisce li fa infuriare contro la propria flotta; se a colpirli
     sei tu, se ne ricordano per un po' (occhi rossi, ti seguono, entrano infuriati nelle battaglie in quel sistema).
   - Branchi liberi in un sistema su sei; abbracciapianeti attorno a un pianeta su quaranta; un simbionte attorno a una
     stella su cinquanta; pellegrini in migrazione tra la nostra galassia e le vicine (mappa della galassia).
   - Stagione degli amori: le coppie danzano a spirale; finita la stagione nasce un piccolo che segue la madre e cresce
     (1 giorno di gioco = 1 anno di vita del leviatano).
   API: window.__levSpecies, window.__leviathans(), window.__levHere(), window.__levDbg(). Il bestiario (src/54) le legge. */
(function(){
 'use strict';
 const TAU=Math.PI*2,clampV=(v,a,b)=>v<a?a:v>b?b:v;
 const hs=n=>{n=Math.imul(n^n>>>16,0x7feb352d);n=Math.imul(n^n>>>15,0x846ca68b);return (n^n>>>16)>>>0};
 const rn=n=>hs(n)/4294967296;
 /* ══════════ palette delle specie ══════════ */
 // shape: whale | serpent | manta | ring | jelly | armor | lyre | geode | pilgrim · hab: outer | inner | shadow | planet | star | drift | debris | ship | belt | migrate
 const LEV=[
  {k:'balena',n:'Balena del vuoto',body:'#22364a',glow:'#7fe9ff',shape:'whale',seg:14,fat:1,hab:'outer',life:4200,min:40,max:320,pod:[2,5],calves:1,period:60,
   diet:'ghiaccio delle comete e polvere fredda',char:'placida e malinconica',beh:'nuota in branco lungo le orbite esterne e canta: i ricevitori di bordo gracchiano quando passa',
   mate:'la coppia nuota affiancata in larghi cerchi sincroni, accendendo le macchie luminose a turno',prole:'un solo piccolo a stagione, che nuota sotto la pinna della madre per secoli'},
  {k:'serpe',n:'Serpe delle maree solari',body:'#46202c',glow:'#ffb36b',shape:'serpent',seg:24,fat:.55,hab:'inner',life:2600,min:30,max:260,pod:[1,2],calves:3,period:45,
   diet:'plasma dei brillamenti stellari',char:'irrequieta e gelosa del suo tratto di cielo, ma non attacca',beh:'si avvolge vicino alla stella e cavalca le maree di plasma',
   mate:'due serpi si annodano l’una all’altra in una spirale stretta che dura giorni',prole:'tre piccoli che nascono dalla corona della stella e si disperdono presto'},
  {k:'manta',n:'Manta d’ombra',body:'#2c2846',glow:'#c49bff',shape:'manta',seg:8,fat:1.4,hab:'shadow',life:6000,min:35,max:240,pod:[1,3],calves:1,period:70,
   diet:'luce delle stelle filtrata dalle ali',char:'timidissima',beh:'si nasconde nel cono d’ombra dei pianeti e si allontana se una nave si avvicina',
   mate:'le ali si sovrappongono in una danza lenta, finché le due ombre sembrano una sola',prole:'un cucciolo che viaggia sul dorso della madre'},
  {k:'cingimondo',n:'Cingimondo',body:'#243622',glow:'#9cff9a',shape:'ring',seg:30,fat:.7,hab:'planet',life:20000,min:260,max:900,pod:[1,1],calves:0,period:400,
   diet:'l’umidità delle alte atmosfere',char:'sonnolento, quasi immobile per secoli',beh:'si avvolge attorno a un pianeta come un anello vivente e gira lentissimo',
   mate:'si accoppia una volta ogni mille anni, quando due anelli si incrociano sullo stesso mondo',prole:'germogli che si staccano e vanno a dormire attorno alle lune vicine'},
  {k:'corona',n:'Corona vivente',body:'#3a1c10',glow:'#ffd36b',shape:'ring',seg:40,fat:.8,hab:'star',life:100000,min:500,max:1400,pod:[1,1],calves:0,period:999,
   diet:'il calore della sua stella, in cambio dell’idrogeno che le porta dalle nubi',char:'antica e indifferente',beh:'vive in simbiosi con una stella su cinquanta, avvolta attorno a lei',
   mate:'nessuno l’ha mai visto accoppiarsi',prole:'ogni qualche secolo una scintilla le si stacca dal corpo e se ne va'},
  {k:'medusa',n:'Medusa abissale',body:'#1e2e3e',glow:'#6bf0ff',shape:'jelly',seg:1,fat:1,hab:'drift',life:1200,min:22,max:150,pod:[5,11],calves:2,period:30,
   diet:'gas e polvere delle nebulose',char:'passiva: si lascia portare dalle correnti',beh:'fluttua in sciami e pulsa di luce',
   mate:'lo sciame lampeggia tutto insieme, sempre più in fretta',prole:'polipi minuscoli che restano attaccati allo sciame'},
  {k:'spazzino',n:'Spazzino corazzato',body:'#3a2e24',glow:'#ff8a5a',shape:'armor',seg:10,fat:1.1,hab:'debris',life:3000,min:28,max:220,pod:[1,3],calves:2,period:50,
   diet:'il metallo dei relitti e i rottami delle battaglie',char:'opportunista e curioso',beh:'pascola nelle nubi di rottami e segue le navi per vedere se lasciano qualcosa',
   mate:'i maschi si prendono a testate, poi la coppia pascola insieme',prole:'due piccoli che imparano a rosicchiare i rottami'},
  {k:'cantore',n:'Cantore dei fasci',body:'#2a2240',glow:'#ff7ad9',shape:'lyre',seg:12,fat:.75,hab:'ship',life:1800,min:25,max:170,pod:[1,2],calves:1,period:40,
   diet:'onde radio e segnali delle navi',char:'curiosissimo e giocherellone',beh:'si avvicina alle navi e le accompagna a distanza, ascoltando le comunicazioni',
   mate:'duetti di cinguettii radio che si sentono anche a bordo',prole:'un piccolo che imita i segnali delle navi'},
  {k:'geode',n:'Geode errante',body:'#24303a',glow:'#bff6ff',shape:'geode',seg:8,fat:1.45,hab:'belt',life:9000,min:45,max:380,pod:[1,2],calves:1,period:120,
   diet:'i minerali degli asteroidi',char:'lento e testardo',beh:'pascola nelle fasce di asteroidi, con cristalli che gli crescono sul dorso',
   mate:'una volta ogni mille anni i cristalli di due geodi si fondono',prole:'un uovo di pietra lasciato nella fascia, che si schiude dopo secoli'},
  {k:'pellegrino',n:'Pellegrino intergalattico',body:'#1c2034',glow:'#a8c4ff',shape:'pilgrim',seg:18,fat:.9,hab:'migrate',life:30000,min:60,max:420,pod:[4,8],calves:1,period:90,
   diet:'nulla: vive delle riserve accumulate in millenni',char:'solenne, sempre in viaggio',beh:'migra in mandrie tra una galassia e l’altra e attraversa i sistemi di confine',
   mate:'si accoppia durante il viaggio, senza fermarsi',prole:'i piccoli nascono in volo e crescono dentro la mandria'},
  // v6.28 · cinque specie misteriose
  {k:'tessitrice',n:'Tessitrice di orbite',body:'#2b2633',glow:'#e8d9ff',shape:'weaver',seg:6,fat:.6,hab:'outer',life:7000,min:30,max:300,pod:[1,1],calves:2,period:80,
   diet:'comete che restano impigliate nelle reti che tende tra le lune',char:'paziente, ossessionata dalla simmetria',beh:'tende fili lunghi migliaia di chilometri tra le lune e li ripara ogni notte; se una nave ne spezza uno, lo rifà identico, nodo per nodo',
   mate:'la femmina tesse una rete-corredo e il maschio deve attraversarla senza romperne un filo, altrimenti viene mangiato',prole:'due piccoli chiusi in un bozzolo di fili, che per i primi secoli sono un filo solo',
   cycle:'Nasce come un unico filo luminoso e ogni secolo aggiunge un filo al proprio corpo. Muore disfacendosi: i suoi fili diventano una nebulosa sottile, a righe, che le altre tessitrici usano come telaio.',
   lore:'I navigatori antichi credevano che le orbite dei pianeti le avesse tessute lei. I Vhel’Nur dicono che è vero, ma solo per le orbite sbagliate.'},
  {k:'eco',n:'Eco postumo',body:'#26303e',glow:'#d6f0ff',shape:'ghost',seg:14,fat:1,hab:'drift',life:5000,min:20,max:520,pod:[1,1],calves:0,period:500,rev:true,
   diet:'i ricordi delle navi che sfiora: chi gli passa accanto perde l’ultimo minuto',char:'malinconico, sembra riconoscerti',beh:'vive all’indietro nel tempo e si lascia davanti copie trasparenti dei punti in cui sarà',
   mate:'si accoppia una volta sola, con un esemplare che per lui è il futuro e per l’altro è il passato',prole:'nessuna: i suoi piccoli sono i suoi genitori, visti dall’altra parte del tempo',
   cycle:'Compare all’improvviso, vecchissimo e grande come una luna. Ogni giorno è un po’ più giovane e più piccolo; alla fine è un cucciolo e scompare nel punto esatto in cui, da qualche parte, un altro eco è appena nato vecchio.',
   lore:'I capitani che lo incontrano giurano che li saluta come si saluta qualcuno che non si vede da tanto. Nessuno sa cosa abbiano fatto insieme, nel futuro.'},
  {k:'cartografo',n:'Cartografo cieco',body:'#1f2a2a',glow:'#9fffe0',shape:'map',seg:10,fat:1.2,hab:'outer',life:12000,min:40,max:360,pod:[1,2],calves:1,period:150,
   diet:'il silenzio tra le stelle: si nutre di onde gravitazionali deboli',char:'metodico e senza occhi',beh:'emette impulsi di gravità e “vede” i sistemi come mappe; sulla sua pelle si accendono come tatuaggi le rotte di ogni sistema che ha attraversato',
   mate:'due cartografi si toccano con il ventre e si scambiano le mappe, poi si separano senza voltarsi',prole:'un piccolo che nasce con la mappa della madre già incisa addosso, e passa la vita a completarla',
   cycle:'La larva è trasparente. La pelle si scurisce un sistema alla volta; quando non c’è più spazio per nuove rotte smette di nuotare e va alla deriva come un atlante aperto.',
   lore:'Il «Bestiario del Cartografo Cieco» porta il suo nome: chi lo scrisse passò vent’anni a ricopiarne la pelle.'},
  {k:'orologiaio',n:'Orologiaio',body:'#2e2418',glow:'#ffe2a0',shape:'clock',seg:6,fat:1,hab:'inner',life:60000,min:60,max:500,pod:[1,1],calves:0,period:999,
   diet:'il tempo: vicino a lui gli orologi di bordo rallentano',char:'puntuale fino alla crudeltà',beh:'il corpo è fatto di anelli concentrici che girano a velocità diverse; batte un colpo ogni secolo e tutte le navi del sistema lo sentono nello stomaco',
   mate:'due orologiai si avvicinano finché i loro anelli non ingranano; girano insieme per un giorno, poi si staccano portandosi via un dente dell’altro',prole:'un «tic»: un anello minuscolo che si stacca e che fra diecimila anni sarà un orologiaio',
   cycle:'Nasce come un solo anello e ogni millennio ne aggiunge uno dentro il precedente. Muore quando l’anello più interno è così piccolo da fermarsi: allora il corpo si blocca, e lo spazio attorno resta immobile per un attimo che non finisce.',
   lore:'Le stazioni vicine a un orologiaio tengono due ore: quella della Repubblica e quella del colpo. La seconda è sempre giusta.'},
  {k:'matrioska',n:'Matrioska',body:'#2a1d2c',glow:'#ff9ec7',shape:'nested',seg:14,fat:1,hab:'outer',life:15000,min:40,max:440,pod:[1,2],calves:0,period:200,
   diet:'quello che mangia sua madre, dentro di lei',char:'protettiva e un po’ claustrofobica',beh:'non partorisce: il figlio cresce attorno al genitore e lo inghiotte; sotto la pelle traslucida si vedono le generazioni precedenti, una dentro l’altra, ancora vive',
   mate:'due matrioske si inghiottono a metà, a turno, per giorni; ne esce un solo animale con due cuori',prole:'il figlio è il guscio: cresce intorno ai genitori e li porta dentro per sempre',
   cycle:'Al centro c’è il fondatore della stirpe; ogni generazione è più grande della precedente. Gli esemplari più vecchi contengono decine di antenati e, quando parlano sulle frequenze radio, parlano con tante voci.',
   lore:'I Vhel’Nur dicono di discendere da una matrioska che, invece di inghiottire il genitore, lo lasciò andare.'},
  // v6.32 · dieci specie delle altre galassie (solo oltre il varco)
  {k:'radicante',n:'Radicante',far:1,body:'#2a2118',glow:'#b8ff8a',shape:'tree',seg:8,fat:1,hab:'outer',life:30000,min:60,max:520,pod:[1,1],calves:3,period:300,
   diet:'luce di stelle morte, che assorbe con la chioma',char:'immobile per secoli, poi improvvisamente curioso',beh:'galleggia come un albero capovolto: radici luminose verso le stelle, chioma verso il vuoto; tra i rami vivono stormi di creature più piccole',
   mate:'due radicanti intrecciano le radici e restano uniti per mille anni',prole:'semi grandi come navi, che vagano finché non trovano una stella da cui bere',
   cycle:'Il seme vaga alla deriva per secoli. Quando trova una stella mette radici di luce e cresce; da vecchio si stacca e diventa un bosco alla deriva, abitato da intere specie.',lore:'Nelle galassie lontane si dice che le prime città fossero costruite tra i suoi rami.'},
  {k:'ammonite',n:'Ammonite del vuoto',far:1,body:'#3a2a1e',glow:'#ffcf80',shape:'spiral',seg:8,fat:1,hab:'drift',life:20000,min:40,max:380,pod:[1,3],calves:2,period:180,
   diet:'polveri di cometa filtrate con i tentacoli',char:'timida, si chiude nella conchiglia',beh:'nuota a scatti con getti di gas; la conchiglia ha camere piene di aria antica che usa per galleggiare nel vuoto',
   mate:'le conchiglie si toccano e suonano come campane',prole:'uova a spirale lasciate nelle code delle comete',
   cycle:'Ogni anno aggiunge una camera alla conchiglia; contarle dice l’età. Da morta la conchiglia resta per milioni di anni, e qualcuno ci abita.',lore:'I gusci vuoti sono le case preferite dei pirati di quelle galassie: nessuno ci cerca dentro.'},
  {k:'fioritura',n:'Fioritura',far:1,body:'#2b1a2a',glow:'#ff9ad8',shape:'bloom',seg:8,fat:1,hab:'inner',life:900,min:20,max:260,pod:[1,4],calves:5,period:30,
   diet:'vento stellare, che raccoglie aprendo i petali',char:'mansueta e vanitosa',beh:'si apre al sole e si chiude all’ombra dei pianeti; i petali cambiano colore con l’umore',
   mate:'fiorisce tutta insieme, in sincronia con il resto del branco, una volta ogni trent’anni',prole:'spore luminose che il vento stellare porta lontano',
   cycle:'Vive poco, per un leviatano: novecento anni. Muore aprendosi del tutto, e per un giorno il sistema è pieno di spore che brillano.',lore:'Assistere a una fioritura collettiva porta fortuna; perderla per un giorno, dicono, porta sette anni di rotte sbagliate.'},
  {k:'specchio',n:'Specchio',far:1,body:'#1c2430',glow:'#d8f4ff',shape:'shard',seg:6,fat:1,hab:'outer',life:80000,min:50,max:420,pod:[1,1],calves:0,period:999,
   diet:'nulla che si sappia: forse riflessi',char:'indifferente, ma imita chi lo guarda',beh:'un corpo di lame cristalline che riflettono le stelle; davanti a una nave ne copia la sagoma e la rotta',
   mate:'nessuno l’ha mai visto accoppiarsi; si pensa che si divida quando si guarda in un altro specchio',prole:'schegge che si staccano e crescono da sole',
   cycle:'Cresce per accrescimento, come un cristallo. Non muore: si opacizza, smette di riflettere e diventa un asteroide come gli altri.',lore:'Chi lo fissa troppo a lungo vede nella lama più grande la propria nave come sarà fra cent’anni.'},
  {k:'sciame',n:'Sciame-che-è-uno',far:1,body:'#1d2a24',glow:'#9effc8',shape:'swarm',seg:24,fat:1,hab:'drift',life:3000,min:30,max:340,pod:[1,1],calves:0,period:60,
   diet:'micrometeoriti',char:'giocoso, imprevedibile',beh:'migliaia di piccoli corpi che si muovono come un solo animale e prendono forme diverse: un pesce, un occhio, una mano',
   mate:'due sciami si attraversano e si scambiano metà degli individui',prole:'non c’è un figlio: lo sciame cresce e si divide in due quando è troppo grande',
   cycle:'Nasce da un pugno di individui e cresce per migliaia di anni. Quando si divide, le due metà restano vicine per un secolo, come gemelli.',lore:'Gli sciami imitano le forme che vedono: in un sistema dove passano molte navi, a volte prendono la forma di una nave.'},
  {k:'bastione',n:'Bastione',far:1,body:'#2b2a20',glow:'#ffe39a',shape:'turtle',seg:10,fat:1.4,hab:'outer',life:120000,min:80,max:640,pod:[1,1],calves:1,period:999,
   diet:'asteroidi interi, masticati lentamente',char:'calmo, paziente, quasi immortale',beh:'una tartaruga corazzata con un bosco e laghi sul guscio; intere civiltà minori vivono sulla sua schiena senza saperlo',
   mate:'una sola volta in centomila anni',prole:'un unico piccolo, che la madre porta sotto il guscio per diecimila anni',
   cycle:'Cresce lentissimo e vive più delle stelle che incontra. Quando muore il guscio resta, e sul guscio la civiltà che ci abitava continua senza accorgersene.',lore:'Su uno di questi gusci vive un popolo che crede di abitare un pianeta. Nessuno ha ancora avuto il coraggio di dirglielo.'},
  {k:'pettine',n:'Anguilla a pettine',far:1,body:'#151c2a',glow:'#8af0ff',shape:'serpent',seg:22,fat:.55,hab:'drift',life:2500,min:20,max:300,pod:[2,5],calves:4,period:40,comb:1,
   diet:'scariche elettriche delle tempeste di plasma',char:'nervosa e veloce',beh:'lungo il corpo corrono file di ciglia che scompongono la luce in arcobaleni; nuotano in branchi elettrici',
   mate:'i maschi si caricano di elettricità e si illuminano fino a diventare bianchi',prole:'piccoli che nascono già carichi e fanno scintille',
   cycle:'Vive di tempesta in tempesta. Quando le tempeste finiscono si spegne lentamente, come una lampada.',lore:'I motori delle navi di quelle galassie usano le ciglia morte delle anguille come conduttori.'},
  {k:'seppia',n:'Seppia dei bagliori',far:1,body:'#2a1a18',glow:'#ffb070',shape:'manta',seg:12,fat:1,hab:'inner',life:1800,min:20,max:280,pod:[1,3],calves:3,period:50,chroma:1,
   diet:'piccoli leviatani',char:'intelligente, ipnotica',beh:'onde di colore le corrono sulla pelle e ipnotizzano le prede; può imitare il colore dei pianeti per nascondersi',
   mate:'si corteggiano a colori, in silenzio, per giorni',prole:'uova trasparenti nascoste negli anelli dei pianeti',
   cycle:'Vive in fretta e muore dopo aver deposto le uova, in un ultimo lampo di tutti i colori.',lore:'Il suo linguaggio fatto di colori è stato tradotto: dice soprattutto «mio».'},
  {k:'brina',n:'Respiro di brina',far:1,body:'#1c2632',glow:'#e0f6ff',shape:'jelly',seg:10,fat:1,hab:'outer',life:6000,min:20,max:240,pod:[3,6],calves:6,period:120,frost:1,
   diet:'ghiaccio delle comete',char:'fragile, malinconico',beh:'meduse di ghiaccio che lasciano scie di neve; dove passano i pianeti hanno inverni più lunghi',
   mate:'si fondono a due a due in un’unica medusa, poi si separano ghiacciate',prole:'fiocchi grandi come lune che si sciolgono in piccole meduse',
   cycle:'Nasce dal ghiaccio e torna al ghiaccio: alla fine si ferma, si cristallizza e diventa una cometa.',lore:'Le comete più belle, dicono, sono meduse di brina che si sono addormentate.'},
  {k:'ombra',n:'Ombra lunga',far:1,body:'#000000',glow:'#6c7cff',shape:'void',seg:14,fat:1.2,hab:'outer',life:400000,min:100,max:900,pod:[1,1],calves:0,period:999,
   diet:'luce: dove passa, le stelle si spengono per un attimo',char:'sconosciuto',beh:'non si vede: si vede solo il buco che lascia tra le stelle e la luce che si piega attorno al suo corpo',
   mate:'sconosciuto',prole:'sconosciuta',
   cycle:'Nessuno sa quando nasca. Si pensa che le più vecchie abbiano visto nascere la loro galassia.',lore:'Gli astronomi di quelle galassie misurano la sua presenza contando le stelle che mancano.'}];


 const NAMES=['Vecchio Re','Madre Grigia','L’Ospite','Senzanome','Cicatrice','Lanterna','Il Lento','Vedova d’Ambra','Coro','Sette Lune','Ossa Bianche','Il Pellegrino','Ninnananna','Zanna di Brina','La Sposa','Tuono Sordo','Occhio Lungo','Ruggine','Ultimo Canto','Mareggiata','Fumo','Antica','Brace','Silenzio','Pietra Viva','Velo','Re dei Pozzi','Nonna Luna','Ferro Dolce','Eco'];
 const SP=Object.fromEntries(LEV.map(s=>[s.k,s]));
 window.__levSpecies=LEV.map(s=>({k:s.k,n:s.n,cycle:s.cycle,lore:s.lore,rare:!!s.cycle,diet:s.diet,char:s.char,beh:s.beh,mate:s.mate,prole:s.prole,life:s.life,col:s.body}));

 /* ══════════ chi vive dove ══════════ */
 const nameFor=h=>NAMES[h%NAMES.length]; // deterministico: lo stesso esemplare ha sempre lo stesso nome
 const sizeAt=(sp,age)=>sp.rev?sp.max-(sp.max-sp.min)*(1-Math.exp(-age/(sp.life*.33))):sp.min+(sp.max-sp.min)*(1-Math.exp(-age/(sp.life*.33)));
 function edgeSystem(i){try{const s=systems[i];let far=0;for(const o of systems)far=Math.max(far,Math.hypot(o.x,o.y));return Math.hypot(s.x,s.y)>far*.82}catch(e){return false}}
 const pods=new Map();
 function podsOf(si){
  if(pods.has(si))return pods.get(si);
  const out=[],s=systems[si];if(!s||!s.planets||!s.planets.length||(typeof charterSystemId!=='undefined'&&si===charterSystemId)){pods.set(si,out);return out}
  const mk=(sp,h,n,extra)=>{const P={id:'L'+si+'_'+out.length,si,sp,seed:h,members:[],off:hs(h+9)%sp.period,ph:rn(h+4)*TAU,dir:rn(h+6)<.5?-1:1,spd:.004+rn(h+3)*.006,...extra};
   for(let i=0;i<n;i++){const age=i===0&&rn(h+50)<.12?sp.life*(.85+rn(h+51)*.14):sp.life*(.15+rn(h+60+i)*.6);P.members.push({id:P.id+'_'+i,age,sex:i%2?'m':'f',name:i<2||n<4?nameFor(hs(h+i*13)):null,k:i})}
   out.push(P);return P};
  // simbionte di una stella su cinquanta
  {const h=hs(si*131+7);if(h%50===0)mk(SP.corona,h,1,{attach:'star'})}
  // abbracciapianeti
  s.planets.forEach((p,j)=>{const h=hs(si*977+j*31+5);if(!p.gone&&h%40===0)mk(SP.cingimondo,h,1,{attach:'planet',pj:j})});
  // branco libero in un sistema su sei
  {const h=hs(si*7919+311);if(h%6===0){const free=['balena','serpe','manta','medusa','spazzino','cantore','geode','balena','spazzino','medusa'],sp=SP[free[hs(h)%free.length]];
   const n=sp.pod[0]+hs(h+2)%(sp.pod[1]-sp.pod[0]+1);mk(sp,h,n,{})}}
  // mandria di pellegrini che attraversa i sistemi di confine
  {const h=hs(si*313+17);if(h%5===0&&edgeSystem(si)){const sp=SP.pellegrino;mk(sp,h,sp.pod[0]+hs(h+2)%(sp.pod[1]-sp.pod[0]+1),{cross:true})}}
  // v6.28 · specie misteriose: una in un sistema su undici
  // v6.32 · specie delle altre galassie: in ogni galassia oltre il varco ne vivono quattro, una in un sistema su tre
  {let gi=-1;try{gi=galaxyOfSystem(si)}catch(e){}if(gi>=0){const h=hs(si*9133+77);if(h%3===0){const FAR=LEV.filter(s=>s.far).map(s=>s.k),k=FAR[(gi*3+hs(h+5)%4)%FAR.length],sp=SP[k];mk(sp,h,sp.pod[0]+hs(h+2)%(sp.pod[1]-sp.pod[0]+1),{})}}}
  {const h=hs(si*4441+29);if(h%11===0){const RARE=['tessitrice','eco','cartografo','orologiaio','matrioska'],sp=SP[RARE[hs(h+1)%RARE.length]];mk(sp,h,sp.pod[0]+hs(h+2)%(sp.pod[1]-sp.pod[0]+1),{})}}
  pods.set(si,out);return out;
 }
 // v6.24 · spazzini attirati dalle battaglie (visitatori per qualche giorno) e leviatani morti (cacciati)
 const dead=id=>!!(state.levDead&&state.levDead[id]);
 const vcache=new Map();
 function podsAll(si){const base=podsOf(si),v=(state.levVisitors||{})[si];if(!v||v.until<(state.day||0))return base;
  const key=si+':'+v.seed;let P=vcache.get(key);if(!P){const sp=SP.spazzino,h=hs(v.seed),n=1+h%3;P={id:'V'+si+'_'+v.seed,si,sp,seed:h,members:[],off:h%sp.period,ph:rn(h+4)*TAU,dir:1,spd:.006,visitor:true};
   for(let i=0;i<n;i++)P.members.push({id:P.id+'_'+i,age:sp.life*(.2+rn(h+i)*.4),sex:i%2?'m':'f',name:i===0?nameFor(hs(h+3)):null,k:i});vcache.set(key,P)}
  return base.concat([P])}
 const alive=P=>P.members.filter(m=>!dead(m.id));
 window.__levPods=podsAll;window.__levAlive=alive;window.__levPosMap=new Map();
 window.__leviathans=()=>{const out=[];for(let i=0;i<systems.length;i++)for(const P of podsOf(i))for(const m of P.members)if(m.name&&!dead(m.id))out.push({si:i,name:m.name,kind:P.sp.n,k:P.sp.k,age:Math.round(m.age+(state.day||0)),system:systems[i].name,attach:P.attach||null});return out};
 /* ══════════ stagioni, piccoli, età ══════════ */
 const day=()=>state.day||0;
 function season(P){const t=(day()+P.off)%P.sp.period;return t<4}
 function calvesOf(P){const sp=P.sp,out=[];if(!sp.calves)return out;
  const moms=alive(P).filter(m=>m.sex==='f'&&alive(P).some(x=>x.sex==='m'));
  for(const mom of moms){const lastEnd=Math.floor((day()+P.off-4)/sp.period)*sp.period-P.off+4;
   for(let c=0;c<2;c++){const born=lastEnd-c*sp.period;if(born<1||born>day())continue;const age=day()-born;
    for(let j=0;j<sp.calves;j++){
     const id=mom.id+'_c'+born+'_'+j;
     if(!state.levCalvesTaken?.[id])out.push({mom,age:age+j*.3,id,j,calf:true});
    }}}
  return out}
 /* ══════════ posizione sulla mappa del sistema ══════════ */
 const RT=new Map(); // stato di movimento per individuo
 function sysRadii(si){let R=900,first=null;try{for(const p of activePlanets(systems[si])){const q=planetPos(p),r=Math.hypot(q.x,q.y)+p.size*systemPlanetScale;R=Math.max(R,r)}}catch(e){}
  let belt=null;try{const a=asteroids();if(a&&a.length)belt=Math.hypot(a[0].pos.x,a[0].pos.y)}catch(e){}return {R,belt}}
 function anchorOf(P,t){
  const si=P.si,sp=P.sp,{R,belt}=sysRadii(si);let sun=380;try{sun=sunRadiusFor(systems[si])}catch(e){}
  if(P.attach==='star')return {x:0,y:0,ring:sun*1.32,rot:t*.01};
  if(P.attach==='planet'){try{const p=systems[si].planets[P.pj],q=planetPos(p);return {x:q.x,y:q.y,ring:p.size*systemPlanetScale*1.35,rot:t*.02*P.dir}}catch(e){return null}}
  if(P.cross){const L=R+2200,per=420,k=((t/per+P.ph/TAU)%1)*2-1,a=P.ph;return {x:Math.cos(a)*L*k-Math.sin(a)*R*.3,y:Math.sin(a)*L*k+Math.cos(a)*R*.3,a}}
  let r=R+520+rn(P.seed+9)*300;
  if(sp.hab==='inner')r=sun*2.6+rn(P.seed+9)*sun;
  if(sp.hab==='belt'&&belt)r=belt+(rn(P.seed+9)-.5)*200;
  const a=P.ph+P.dir*t*P.spd*(sp.hab==='inner'?2.2:1);
  let x=Math.cos(a)*r,y=Math.sin(a)*r*.9;
  if(sp.hab==='shadow'){try{const ps=activePlanets(systems[si]),p=ps[hs(P.seed)%ps.length],q=planetPos(p),L=Math.hypot(q.x,q.y)||1,d=p.size*systemPlanetScale*2.4+80*Math.sin(t*.05+P.ph);x=q.x+q.x/L*d;y=q.y+q.y/L*d}catch(e){}}
  if(sp.hab==='debris'){try{const cl=(state.debrisClouds||{})[si];if(cl&&cl.length){const lo=cl.filter(c=>c.looted),src=lo.length?lo:cl,c=src[hs(P.seed)%src.length];x=c.x+Math.cos(t*.03+P.ph)*260;y=c.y+Math.sin(t*.03+P.ph)*140}}catch(e){}}
  if(sp.hab==='drift'){x+=Math.sin(t*.02+P.ph)*400;y+=Math.cos(t*.017+P.ph)*300}
  return {x,y}}
 const grudge=id=>{const g=(state.levGrudge||{})[id];return g&&day()-g<15};
 function layout(P,t,dt){
  const A=anchorOf(P,t);if(!A)return [];const sp=P.sp,list=[];
  if(A.ring!=null){const m=P.members[0];if(dead(m.id))return [];list.push({m,ring:A.ring,cx:A.x,cy:A.y,rot:A.rot,size:sizeAt(sp,m.age+day())});return list}
  // dove vuole andare il branco: curiosi verso la nave, timidi lontano, rancorosi addosso
  const MB=alive(P);if(!MB.length)return [];let tx=A.x,ty=A.y;const lead=MB[0],dS=Math.hypot(state.x-A.x,state.y-A.y),angry=MB.some(m=>grudge(m.id)),friend=(state.levFriends||{})[P.id]>=(state.day||0);
  if(state.system===P.si){
   if(angry&&dS<4000){tx=state.x+120;ty=state.y+80}
   else if((sp.hab==='ship'||sp.k==='spazzino'||friend)&&dS<(friend?5000:1800)){const k=Math.atan2(A.y-state.y,A.x-state.x);tx=state.x+Math.cos(k)*380;ty=state.y+Math.sin(k)*380}
   else if(sp.hab==='shadow'&&dS<900){const k=Math.atan2(A.y-state.y,A.x-state.x);tx=A.x+Math.cos(k)*900;ty=A.y+Math.sin(k)*900}}
  let R0=RT.get(P.id);if(!R0){R0={x:tx,y:ty,a:A.a||0};RT.set(P.id,R0)}
  const k=Math.min(1,dt*(angry?.9:.35));const ox=R0.x,oy=R0.y;R0.x+=(tx-R0.x)*k;R0.y+=(ty-R0.y)*k;
  const vx=R0.x-ox,vy=R0.y-oy;if(Math.hypot(vx,vy)>.02)R0.a+=Math.atan2(Math.sin(Math.atan2(vy,vx)-R0.a),Math.cos(Math.atan2(vy,vx)-R0.a))*Math.min(1,dt*1.5);
  else if(A.a!=null)R0.a=A.a;else R0.a+=dt*.05*P.dir;
  const dance=season(P),sz0=sizeAt(sp,lead.age+day());
  MB.forEach((m,i)=>{const size=sizeAt(sp,m.age+day());let x=R0.x,y=R0.y,a=R0.a;
   if(i>0){const row=Math.ceil(i/2),side=i%2?1:-1,back=row*sz0*1.6,lat=side*row*sz0*.9*(sp.k==='medusa'?1.6:1);
    x=R0.x-Math.cos(a)*back-Math.sin(a)*lat;y=R0.y-Math.sin(a)*back+Math.cos(a)*lat;
    x+=Math.sin(t*.4+i)*sz0*.2;y+=Math.cos(t*.37+i)*sz0*.2;
    if(dance&&m.sex==='m'){const mom=MB[i-1]||lead,mp=list[i-1]||{x:R0.x,y:R0.y};const ang=t*(sp.k==='serpe'?1.6:.8)+i;x=mp.x+Math.cos(ang)*size*1.3;y=mp.y+Math.sin(ang)*size*1.3;a=ang+Math.PI/2}}
   list.push({m,x,y,a,size,dance:dance&&MB.length>1,angry:grudge(m.id)})});
  for(const c of calvesOf(P)){const mm=list.find(q=>q.m===c.mom);if(!mm)continue;const size=sizeAt(sp,c.age)*.9,off=sp.k==='manta'&&c.age<3?0:mm.size*(.9+c.j*.5);
   list.push({m:c,x:mm.x-Math.cos(mm.a)*off+Math.sin(t*1.1+c.j)*size*.4,y:mm.y-Math.sin(mm.a)*off+Math.cos(t*.9+c.j)*size*.4,a:mm.a,size,calf:true})}
  return list}
 /* ══════════ disegno (v6.24): sagome lisce lungo una spina dorsale, chiaroscuro, pinne, bioluminescenza ══════════ */
 const hexRgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16,(n>>8)&255,n&255]};
 const rgba=(h,a,f)=>{const c=hexRgb(h),k=f||1;return 'rgba('+Math.min(255,c[0]*k|0)+','+Math.min(255,c[1]*k|0)+','+Math.min(255,c[2]*k|0)+','+a+')'};
 function shade(hex,f){return rgba(hex,1,f)}
 // spina: dalla testa (x,y) all'indietro lungo ang, con un'onda che cresce verso la coda
 function spineOf(x,y,ang,len,n,amp,t,ph,freq){const P=[];const ca=Math.cos(ang),sa=Math.sin(ang);
  for(let i=0;i<=n;i++){const u=i/n,w=Math.sin(t*1.6-u*(freq||4)+ph)*amp*u*u;P.push({x:x-ca*u*len-sa*w,y:y-sa*u*len+ca*w,u})}
  for(let i=0;i<=n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],dx=a.x-b.x,dy=a.y-b.y,L=Math.hypot(dx,dy)||1;P[i].nx=-dy/L;P[i].ny=dx/L;P[i].a=Math.atan2(dy,dx)}
  return P}
 function bodyPath(c,P,W){c.beginPath();for(let i=0;i<P.length;i++){const p=P[i],w=W(p.u);i?c.lineTo(p.x+p.nx*w,p.y+p.ny*w):c.moveTo(p.x+p.nx*w,p.y+p.ny*w)}
  for(let i=P.length-1;i>=0;i--){const p=P[i],w=W(p.u);c.lineTo(p.x-p.nx*w,p.y-p.ny*w)}c.closePath()}
 function bodyFill(c,P,W,sp,A){const m=P[Math.floor(P.length*.3)],w=W(m.u)*1.2;const g=c.createLinearGradient(m.x+m.nx*w,m.y+m.ny*w,m.x-m.nx*w,m.y-m.ny*w);
  g.addColorStop(0,shade(sp.body,1.75));g.addColorStop(.35,shade(sp.body,1.15));g.addColorStop(.7,sp.body);g.addColorStop(1,shade(sp.body,.55));
  bodyPath(c,P,W);c.fillStyle=g;c.fill();c.strokeStyle=rgba(sp.body,.9,.45);c.lineWidth=Math.max(.6,W(.3)*.06);c.stroke()}
 function at(P,u){const f=u*(P.length-1),i=Math.min(P.length-2,Math.floor(f)),k=f-i,a=P[i],b=P[i+1];return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,nx:a.nx,ny:a.ny,a:a.a}}
 function fin(c,p,side,len,wid,sweep,col){const ax=Math.cos(p.a),ay=Math.sin(p.a),bx=p.nx*side,by=p.ny*side;
  c.beginPath();c.moveTo(p.x+ax*wid*.5,p.y+ay*wid*.5);c.quadraticCurveTo(p.x+bx*len*.7+ax*len*sweep*.2,p.y+by*len*.7+ay*len*sweep*.2,p.x+bx*len-ax*len*sweep,p.y+by*len-ay*len*sweep);
  c.quadraticCurveTo(p.x+bx*len*.4-ax*wid,p.y+by*len*.4-ay*wid,p.x-ax*wid*.6,p.y-ay*wid*.6);c.closePath();c.fillStyle=col;c.fill()}
 function dots(c,P,W,sp,t,A,k,side,dens){c.fillStyle=sp.glow;for(let i=1;i<P.length-1;i+=dens||2){const p=P[i],w=W(p.u)*(side||.45);for(const s of [1,-1]){c.globalAlpha=A*(.35+.45*Math.sin(t*2.2+i*.9+s))*(k||1);c.beginPath();c.arc(p.x+p.nx*w*s,p.y+p.ny*w*s,Math.max(.6,W(p.u)*.1),0,TAU);c.fill()}}c.globalAlpha=A}
 function eye(c,p,w,sp,angry,side){const ex=p.x+p.nx*w*(side||.55),ey=p.y+p.ny*w*(side||.55),r=Math.max(.9,w*.16);c.fillStyle='#05060a';c.beginPath();c.arc(ex,ey,r*1.35,0,TAU);c.fill();
  c.fillStyle=angry?'#ff3020':sp.glow;c.beginPath();c.arc(ex,ey,r*.8,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(ex-r*.3,ey-r*.3,r*.28,0,TAU);c.fill()}
 function drawBeast(c,x,y,ang,size,sp,t,angry,alpha,glowK){
  const A=alpha==null?1:alpha,s=size,ph=(x*.013+y*.007)%TAU,gk=glowK||1;c.save();c.globalAlpha=A;c.lineJoin='round';c.lineCap='round';
  // alone
  const ha=c.createRadialGradient(x-Math.cos(ang)*s,y-Math.sin(ang)*s,0,x-Math.cos(ang)*s,y-Math.sin(ang)*s,s*3);ha.addColorStop(0,rgba(sp.glow,.12*gk));ha.addColorStop(1,rgba(sp.glow,0));c.fillStyle=ha;c.beginPath();c.arc(x-Math.cos(ang)*s,y-Math.sin(ang)*s,s*3,0,TAU);c.fill();
  const sh=sp.shape;
  if(sh==='whale'||sh==='pilgrim'||sh==='geode'){
   const len=s*(sh==='pilgrim'?4.2:sh==='geode'?2.9:3.5),wid=s*(sh==='geode'?.62:sh==='pilgrim'?.36:.48);
   const P=spineOf(x,y,ang,len,20,s*.22,t,ph,3.2),W=u=>wid*Math.pow(Math.sin(Math.PI*Math.min(1,u*.92+.06)),.6)*(1-u*.62)+s*.03;
   // pinne pettorali (dietro), pinna caudale
   const pp=at(P,.3),fl=Math.sin(t*1.4+ph)*.25;fin(c,pp,1,s*(.9+fl*.3),s*.28,.55,shade(sp.body,.75));fin(c,pp,-1,s*(.9-fl*.3),s*.28,.55,shade(sp.body,.75));
   const tl=P[P.length-1],tw=s*(sh==='pilgrim'?.5:.75);for(const sd of [1,-1]){c.beginPath();c.moveTo(tl.x+Math.cos(tl.a)*s*.15,tl.y+Math.sin(tl.a)*s*.15);c.quadraticCurveTo(tl.x+tl.nx*sd*tw*.6,tl.y+tl.ny*sd*tw*.6,tl.x+tl.nx*sd*tw-Math.cos(tl.a)*s*.45,tl.y+tl.ny*sd*tw-Math.sin(tl.a)*s*.45);c.quadraticCurveTo(tl.x+tl.nx*sd*tw*.35-Math.cos(tl.a)*s*.1,tl.y+tl.ny*sd*tw*.35-Math.sin(tl.a)*s*.1,tl.x-Math.cos(tl.a)*s*.05,tl.y-Math.sin(tl.a)*s*.05);c.fillStyle=shade(sp.body,.8);c.fill()}
   if(sh==='pilgrim'){c.lineWidth=Math.max(.5,s*.04);for(const sd of [1,-1]){let px=tl.x,py=tl.y;for(let k=1;k<=10;k++){const d=k*s*.36,w=Math.sin(t*1.8-k*.6+sd)*s*.1*k*.1,nx2=tl.x-Math.cos(tl.a)*d+tl.nx*(sd*s*(.12+k*.05)+w),ny2=tl.y-Math.sin(tl.a)*d+tl.ny*(sd*s*(.12+k*.05)+w);c.strokeStyle=rgba(sp.glow,.4*(1-k/11)*gk);c.beginPath();c.moveTo(px,py);c.lineTo(nx2,ny2);c.stroke();px=nx2;py=ny2}}}
   bodyFill(c,P,W,sp,A);
   if(sh==='whale'){c.strokeStyle=rgba(sp.glow,.18);c.lineWidth=Math.max(.5,s*.02);for(let k=0;k<4;k++){c.beginPath();for(let i=2;i<10;i++){const p=P[i],w=W(p.u)*(-.25-k*.15);i===2?c.moveTo(p.x+p.nx*w,p.y+p.ny*w):c.lineTo(p.x+p.nx*w,p.y+p.ny*w)}c.stroke()}}
   if(sh==='geode'){for(let i=2;i<16;i++){const p=P[i],w=W(p.u),sd=i%2?1:-1,h=w*(.75+((i*7)%4)*.22),ox=p.x+p.nx*sd*w*.12,oy=p.y+p.ny*sd*w*.12,tx=ox+p.nx*sd*h-Math.cos(p.a)*w*.25,ty=oy+p.ny*sd*h-Math.sin(p.a)*w*.25;
     const g=c.createLinearGradient(ox,oy,tx,ty);g.addColorStop(0,rgba(sp.glow,.2));g.addColorStop(.7,rgba(sp.glow,.75));g.addColorStop(1,'rgba(255,255,255,.95)');c.fillStyle=g;
     const bx=Math.cos(p.a)*w*.22,by=Math.sin(p.a)*w*.22;c.beginPath();c.moveTo(ox-bx,oy-by);c.lineTo(tx,ty);c.lineTo(ox+bx,oy+by);c.closePath();c.fill();c.strokeStyle=rgba(sp.glow,.5);c.lineWidth=Math.max(.4,w*.03);c.stroke()}
    c.fillStyle='rgba(0,0,0,.25)';for(let i=3;i<17;i+=3){const p=P[i];c.beginPath();c.arc(p.x-p.nx*W(p.u)*.3,p.y-p.ny*W(p.u)*.3,W(p.u)*.18,0,TAU);c.fill()}}
   if(sh==='pilgrim'){c.fillStyle='rgba(210,220,255,.25)';for(let i=3;i<18;i+=2){const p=P[i];c.beginPath();c.arc(p.x+p.nx*W(p.u)*.5,p.y+p.ny*W(p.u)*.5,Math.max(.5,s*.04),0,TAU);c.fill()}}
   dots(c,P,W,sp,t,A,gk,.42,sh==='geode'?3:2);eye(c,at(P,.07),W(.07),sp,angry,.5);
  }else if(sh==='serpent'){
   const len=s*5.6,P=spineOf(x,y,ang,len,34,s*.5,t,ph,7),W=u=>s*(.3*(1-u)+.05)*(u<.06?.75+u*4:1);
   // cresta dorsale
   for(let i=3;i<P.length-2;i+=2){const p=P[i],w=W(p.u);c.fillStyle=i%4?shade(sp.body,1.4):rgba(sp.glow,.6*gk);c.beginPath();c.moveTo(p.x+p.nx*w*.6,p.y+p.ny*w*.6);c.lineTo(p.x+p.nx*w*2.1-Math.cos(p.a)*w*.6,p.y+p.ny*w*2.1-Math.sin(p.a)*w*.6);c.lineTo(p.x-Math.cos(p.a)*w*1.4+p.nx*w*.6,p.y-Math.sin(p.a)*w*1.4+p.ny*w*.6);c.fill()}
   bodyFill(c,P,W,sp,A);
   c.strokeStyle=rgba(sp.glow,.55*gk);c.lineWidth=Math.max(.5,s*.03);c.beginPath();P.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();
   // testa con mascelle
   const h=P[0],hw=s*.24;c.fillStyle=shade(sp.body,1.2);c.beginPath();c.ellipse(h.x+Math.cos(ang)*hw*.4,h.y+Math.sin(ang)*hw*.4,hw*1.3,hw*.85,ang,0,TAU);c.fill();
   c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=Math.max(.5,s*.02);c.beginPath();c.moveTo(h.x+Math.cos(ang)*hw*1.6,h.y+Math.sin(ang)*hw*1.6);c.lineTo(h.x-Math.cos(ang)*hw*.2,h.y-Math.sin(ang)*hw*.2);c.stroke();
   eye(c,{x:h.x+Math.cos(ang)*hw*.5,y:h.y+Math.sin(ang)*hw*.5,nx:h.nx,ny:h.ny},hw,sp,angry,.55);
  }else if(sh==='manta'){
   const fl=Math.sin(t*1.3+ph),span=s*1.9,ca=Math.cos(ang),sa=Math.sin(ang),nx=-sa,ny=ca,L=s*1.5;
   const pt=(f,l)=>({x:x-ca*f*L+nx*l,y:y-sa*f*L+ny*l});
   // coda
   c.strokeStyle=shade(sp.body,1.1);c.lineWidth=Math.max(.6,s*.05);c.beginPath();const t0=pt(1,0);c.moveTo(t0.x,t0.y);for(let k=1;k<=8;k++){const q=pt(1+k*.32,Math.sin(t*2+k*.7)*s*.08*k*.3);c.lineTo(q.x,q.y)}c.stroke();
   const g=c.createLinearGradient(pt(0,0).x,pt(0,0).y,pt(1,0).x,pt(1,0).y);g.addColorStop(0,shade(sp.body,1.5));g.addColorStop(.5,sp.body);g.addColorStop(1,shade(sp.body,.6));c.fillStyle=g;
   const sp2=span*(1-.1*fl),tf=.72+fl*.05;
   c.beginPath();for(const sd of [1,-1]){const n0=pt(0,sd*s*.3),c1=pt(.02,sd*sp2*.8),tip=pt(tf,sd*sp2),c2=pt(.6,sd*sp2*.32),root=pt(.95,sd*s*.14);
    if(sd===1){c.moveTo(n0.x,n0.y);c.bezierCurveTo(c1.x,c1.y,pt(.3,sd*sp2*1.02).x,pt(.3,sd*sp2*1.02).y,tip.x,tip.y);c.quadraticCurveTo(c2.x,c2.y,root.x,root.y)}
    else{c.lineTo(root.x,root.y);c.quadraticCurveTo(c2.x,c2.y,tip.x,tip.y);c.bezierCurveTo(pt(.3,sd*sp2*1.02).x,pt(.3,sd*sp2*1.02).y,c1.x,c1.y,n0.x,n0.y)}}c.closePath();
   const rg=c.createRadialGradient(pt(.35,0).x,pt(.35,0).y,s*.1,pt(.35,0).x,pt(.35,0).y,sp2*1.05);rg.addColorStop(0,shade(sp.body,1.7));rg.addColorStop(.45,shade(sp.body,1.05));rg.addColorStop(1,shade(sp.body,.55));c.fillStyle=rg;c.fill();
   c.strokeStyle=rgba(sp.glow,.35*gk);c.lineWidth=Math.max(.5,s*.025);c.stroke();
   // corna cefaliche
   c.fillStyle=shade(sp.body,1.3);for(const sd of [1,-1]){const b=pt(0,sd*s*.26),tip=pt(-.28,sd*s*.38);c.beginPath();c.moveTo(b.x,b.y);c.quadraticCurveTo(tip.x,tip.y,pt(-.18,sd*s*.16).x,pt(-.18,sd*s*.16).y);c.lineTo(pt(.05,sd*s*.1).x,pt(.05,sd*s*.1).y);c.fill()}
   {const r0=pt(.08,0),r1=pt(.95,0);c.strokeStyle=rgba(sp.body,.8,1.9);c.lineWidth=Math.max(.6,s*.05);c.beginPath();c.moveTo(r0.x,r0.y);c.lineTo(r1.x,r1.y);c.stroke()}
   c.fillStyle=sp.glow;for(let k=0;k<8;k++){const f=.22+(k>>1)*.12,l=(k%2?1:-1)*sp2*(.35+((k>>1)%2)*.2);const q=pt(f,l);c.globalAlpha=A*(.3+.4*Math.sin(t*1.7+k))*gk;c.beginPath();c.arc(q.x,q.y,Math.max(.7,s*.05),0,TAU);c.fill()}c.globalAlpha=A;
   eye(c,{x:x-ca*s*.12,y:y-sa*s*.12,nx,ny},s*.28,sp,angry,.9);
  }else if(sh==='jelly'){
   const pul=1+Math.sin(t*2.4+ph)*.12,ca=Math.cos(ang),sa=Math.sin(ang),nx=-sa,ny=ca,R=s*.75;
   // tentacoli lunghi e braccia orali
   for(let i=-4;i<=4;i++){c.strokeStyle=rgba(sp.glow,i%2?.22:.38);c.lineWidth=Math.max(.4,s*(i%2?.015:.03));c.beginPath();const b={x:x+nx*i*R*.2,y:y+ny*i*R*.2};c.moveTo(b.x,b.y);
    for(let k=1;k<=12;k++){const d=k*s*.32,w=Math.sin(t*2-k*.5+i)*s*.1*Math.min(1,k/4);c.lineTo(b.x-ca*d+nx*w,b.y-sa*d+ny*w)}c.stroke()}
   for(const sd of [-1,1]){c.fillStyle=rgba(sp.body,.75,1.4);c.beginPath();const b={x:x+nx*sd*R*.15,y:y+ny*sd*R*.15};c.moveTo(b.x,b.y);for(let k=1;k<=6;k++){const d=k*s*.25,w=Math.sin(t*1.6-k*.6+sd)*s*.12+sd*s*.08;c.lineTo(b.x-ca*d+nx*w,b.y-sa*d+ny*w)}for(let k=6;k>=1;k--){const d=k*s*.25,w=Math.sin(t*1.6-k*.6+sd)*s*.12+sd*s*.08+sd*s*.12*(1-k/7);c.lineTo(b.x-ca*d+nx*w,b.y-sa*d+ny*w)}c.fill()}
   // campana
   const g=c.createRadialGradient(x+ca*R*.2,y+sa*R*.2,R*.1,x,y,R*1.1);g.addColorStop(0,rgba(sp.glow,.55));g.addColorStop(.35,rgba(sp.body,.95,1.6));g.addColorStop(1,rgba(sp.body,.9,.8));
   c.fillStyle=g;c.beginPath();c.ellipse(x+ca*R*.25,y+sa*R*.25,R*.8/pul,R*pul,ang,-Math.PI/2,Math.PI/2);c.closePath();c.fill();
   c.strokeStyle=rgba(sp.glow,.7*gk);c.lineWidth=Math.max(.5,s*.03);c.beginPath();c.ellipse(x+ca*R*.25,y+sa*R*.25,R*.8/pul,R*pul,ang,-Math.PI/2,Math.PI/2);c.stroke();
   for(let k=-3;k<=3;k++){c.fillStyle=rgba(sp.glow,.5+.4*Math.sin(t*3+k));c.beginPath();c.arc(x+nx*k*R*pul*.28,y+ny*k*R*pul*.28,Math.max(.6,s*.04),0,TAU);c.fill()}
   if(angry){c.strokeStyle='#ff3020';c.beginPath();c.arc(x,y,R*1.6,0,TAU);c.stroke()}c.restore();return;
  }else if(sh==='armor'){
   const len=s*2.6,P=spineOf(x,y,ang,len,10,s*.08,t,ph,2),W=u=>s*.5*(1-Math.pow(Math.abs(u-.4)/.6,2)*.55);
   // zampe
   c.strokeStyle=shade(sp.body,.7);c.lineWidth=Math.max(.6,s*.05);for(let i=2;i<9;i++){const p=P[i],w=W(p.u);for(const sd of [1,-1]){const sw=Math.sin(t*6+i+sd)*s*.08;c.beginPath();c.moveTo(p.x+p.nx*sd*w*.8,p.y+p.ny*sd*w*.8);c.lineTo(p.x+p.nx*sd*(w+s*.28)+Math.cos(p.a)*sw,p.y+p.ny*sd*(w+s*.28)+Math.sin(p.a)*sw);c.stroke()}}
   bodyFill(c,P,W,sp,A);
   // placche sovrapposte
   for(let i=1;i<P.length;i++){const p=P[i],w=W(p.u);c.strokeStyle=rgba(sp.body,.95,1.9);c.lineWidth=Math.max(.6,s*.035);c.beginPath();c.moveTo(p.x+p.nx*w*.95,p.y+p.ny*w*.95);c.quadraticCurveTo(p.x+Math.cos(p.a)*w*.35,p.y+Math.sin(p.a)*w*.35,p.x-p.nx*w*.95,p.y-p.ny*w*.95);c.stroke()}
   const h=P[0];c.strokeStyle=shade(sp.body,1.4);c.lineWidth=Math.max(.5,s*.03);for(const sd of [1,-1]){c.beginPath();c.moveTo(h.x+h.nx*sd*s*.15,h.y+h.ny*sd*s*.15);c.quadraticCurveTo(h.x+Math.cos(ang)*s*.7+h.nx*sd*s*.4,h.y+Math.sin(ang)*s*.7+h.ny*sd*s*.4,h.x+Math.cos(ang)*s*1.1+h.nx*sd*s*.7*(1+.1*Math.sin(t*3+sd)),h.y+Math.sin(ang)*s*1.1+h.ny*sd*s*.7);c.stroke()}
   c.fillStyle=sp.glow;for(let i=2;i<P.length-1;i+=2){const p=P[i];c.globalAlpha=A*(.4+.4*Math.sin(t*2+i))*gk;c.beginPath();c.arc(p.x,p.y,Math.max(.6,s*.05),0,TAU);c.fill()}c.globalAlpha=A;
   eye(c,h,W(0)+s*.1,sp,angry,.45);
  }else if(sh==='lyre'){
   const len=s*3.4,P=spineOf(x,y,ang,len,22,s*.3,t,ph,5),W=u=>s*.2*Math.pow(Math.sin(Math.PI*Math.min(1,u*.9+.08)),.7)*(1-u*.5)+s*.015;
   const tl=P[P.length-1];c.strokeStyle=rgba(sp.glow,.4*gk);c.lineWidth=Math.max(.4,s*.02);for(let f=-1;f<=1;f++){c.beginPath();c.moveTo(tl.x,tl.y);for(let k=1;k<=9;k++){const d=k*s*.3,w=Math.sin(t*2.2-k*.5+f)*s*.12+f*s*.1*k*.2;c.lineTo(tl.x-Math.cos(tl.a)*d+tl.nx*w,tl.y-Math.sin(tl.a)*d+tl.ny*w)}c.stroke()}
   const pp=at(P,.35);fin(c,pp,1,s*.7,s*.16,.8,shade(sp.body,.8));fin(c,pp,-1,s*.7,s*.16,.8,shade(sp.body,.8));
   bodyFill(c,P,W,sp,A);
   // corna a lira con corde luminose
   const h=P[0],ca=Math.cos(ang),sa=Math.sin(ang),horn=sd=>({x:h.x+ca*s*.9+h.nx*sd*s*.55,y:h.y+sa*s*.9+h.ny*sd*s*.55});
   c.strokeStyle=shade(sp.body,1.6);c.lineWidth=Math.max(.7,s*.05);for(const sd of [1,-1]){const tp=horn(sd);c.beginPath();c.moveTo(h.x+h.nx*sd*s*.1,h.y+h.ny*sd*s*.1);c.quadraticCurveTo(h.x+ca*s*.2+h.nx*sd*s*.7,h.y+sa*s*.2+h.ny*sd*s*.7,tp.x,tp.y);c.stroke()}
   c.strokeStyle=rgba(sp.glow,(.5+.4*Math.sin(t*5))*gk);c.lineWidth=Math.max(.4,s*.015);for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(h.x+ca*s*.25+h.nx*k*s*.12,h.y+sa*s*.25+h.ny*k*s*.12);c.lineTo(h.x+ca*s*.85+h.nx*k*s*.3,h.y+sa*s*.85+h.ny*k*s*.3);c.stroke()}
   for(let r=1;r<=2;r++){const k=((t*.8+r*.5)%1);c.strokeStyle=rgba(sp.glow,.25*(1-k)*gk);c.beginPath();c.arc(h.x+ca*s*.6,h.y+sa*s*.6,s*(.4+k*1.4),ang-.8,ang+.8);c.stroke()}
   dots(c,P,W,sp,t,A,gk,.3,3);eye(c,h,W(.05)+s*.05,sp,angry,.5);
  }else if(sh==='weaver'){
   // tessitrice: corpo a goccia al centro di una ragnatela a raggiera tesa nello spazio
   const ca=Math.cos(ang),sa=Math.sin(ang),N=7,RW=s*3.2,rot=ang+t*.02;
   const spoke=i=>{const a=rot+i/N*TAU,l=RW*(.82+((i*37)%5)*.06)*(1+.02*Math.sin(t*.7+i));return {x:x+Math.cos(a)*l,y:y+Math.sin(a)*l*.86,a}};
   c.lineWidth=Math.max(.35,s*.012);
   for(let i=0;i<N;i++){const p=spoke(i);c.strokeStyle=rgba(sp.glow,.32*gk);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+p.x)/2+Math.sin(t+i)*s*.08,(y+p.y)/2,p.x,p.y);c.stroke()}
   for(let r=1;r<=6;r++){const f=r/6.4;c.strokeStyle=rgba(sp.glow,(.12+.1*(r%2))*gk);c.beginPath();for(let i=0;i<=N;i++){const p=spoke(i%N),m=spoke((i+.5)%N),q={x:x+(p.x-x)*f,y:y+(p.y-y)*f};if(!i)c.moveTo(q.x,q.y);else{const pr=spoke((i-1)%N),mx=x+(m.x-x)*f*.93,my=y+(m.y-y)*f*.93;c.quadraticCurveTo(x+((pr.x+p.x)/2-x)*f*.9,y+((pr.y+p.y)/2-y)*f*.9,q.x,q.y)}}c.stroke()}
   // gocce di rugiada luminose sui nodi
   c.fillStyle=sp.glow;for(let i=0;i<N;i++)for(let r=2;r<=6;r+=2){const p=spoke(i),f=r/6.4;c.globalAlpha=A*(.3+.5*Math.sin(t*2+i*3+r))*gk;c.beginPath();c.arc(x+(p.x-x)*f,y+(p.y-y)*f,Math.max(.6,s*.03),0,TAU);c.fill()}c.globalAlpha=A;
   // zampe sottili e corpo
   c.strokeStyle=shade(sp.body,1.3);c.lineWidth=Math.max(.5,s*.035);for(let k=0;k<8;k++){const a=ang+(k<4?1:-1)*(.5+(k%4)*.38),kn=s*(.55+.1*Math.sin(t*3+k)),ft=s*(1.05+(k%4)*.08);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*kn+Math.cos(ang)*s*.2,y+Math.sin(a)*kn+Math.sin(ang)*s*.2,x+Math.cos(a)*ft,y+Math.sin(a)*ft);c.stroke()}
   const g=c.createRadialGradient(x+ca*s*.1,y+sa*s*.1,s*.05,x,y,s*.6);g.addColorStop(0,shade(sp.body,2));g.addColorStop(1,shade(sp.body,.7));c.fillStyle=g;
   c.beginPath();c.ellipse(x-ca*s*.18,y-sa*s*.18,s*.5,s*.34,ang,0,TAU);c.fill();c.beginPath();c.ellipse(x+ca*s*.28,y+sa*s*.28,s*.2,s*.17,ang,0,TAU);c.fill();
   c.strokeStyle=rgba(sp.glow,.6*gk);c.lineWidth=Math.max(.4,s*.02);for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(x-ca*s*.6+(-sa)*k*s*.12,y-sa*s*.6+ca*k*s*.12);c.lineTo(x-ca*s*.3+(-sa)*k*s*.2,y-sa*s*.3+ca*k*s*.2);c.stroke()}
   for(let k=0;k<4;k++){const ex=x+ca*s*.38+(-sa)*(k-1.5)*s*.07,ey=y+sa*s*.38+ca*(k-1.5)*s*.07;c.fillStyle=angry?'#ff3020':sp.glow;c.beginPath();c.arc(ex,ey,Math.max(.5,s*.025),0,TAU);c.fill()}
  }else if(sh==='ghost'){
   // eco postumo: balena trasparente che si lascia davanti copie di dove sarà
   const base={...sp,shape:'whale'};for(let k=3;k>=1;k--){const d=s*2.2*k,xx=x+Math.cos(ang)*d,yy=y+Math.sin(ang)*d;drawBeast(c,xx,yy,ang+Math.sin(t*.4+k)*.05,size*(1-k*.06),base,t+k*.9,false,A*(.1+.05*(3-k)),.4)}
   drawBeast(c,x,y,ang,size,base,t,angry,A*.55,1.3);
   c.strokeStyle=rgba(sp.glow,.18*gk);c.lineWidth=Math.max(.4,s*.015);c.setLineDash([s*.1,s*.18]);c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(ang)*s*7,y+Math.sin(ang)*s*7);c.stroke();c.setLineDash([]);
  }else if(sh==='map'){
   // cartografo cieco: verme piatto con i bordi che ondeggiano e la mappa delle rotte accesa sul dorso
   const ca=Math.cos(ang),sa=Math.sin(ang),nx=-sa,ny=ca,L=s*1.6,Wd=s*.8,M=26;
   const rim=(k,side)=>{const u=k/M,f=1-2*u,w=Wd*Math.sqrt(Math.max(0,1-f*f))*(1+.12*Math.sin(t*3-k*.9+side)),d=f*L;return {x:x+ca*d+nx*w*side,y:y+sa*d+ny*w*side}};
   for(let r=1;r<=3;r++){const k=((t*.35+r/3)%1);c.strokeStyle=rgba(sp.glow,.22*(1-k)*gk);c.lineWidth=Math.max(.5,s*.03);c.beginPath();c.ellipse(x,y,s*(1+k*3),s*(.7+k*2.4),ang,0,TAU);c.stroke()}
   c.beginPath();for(let k=0;k<=M;k++){const p=rim(k,1);k?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)}for(let k=M;k>=0;k--){const p=rim(k,-1);c.lineTo(p.x,p.y)}c.closePath();
   const g=c.createRadialGradient(x,y,s*.1,x,y,L);g.addColorStop(0,shade(sp.body,1.6));g.addColorStop(.7,sp.body);g.addColorStop(1,shade(sp.body,.55));c.fillStyle=g;c.fill();c.strokeStyle=rgba(sp.glow,.3*gk);c.lineWidth=Math.max(.4,s*.02);c.stroke();
   c.save();c.clip();const pts=[];for(let i=0;i<11;i++){const h=(i*2654435761)>>>0,f=((h%1000)/1000-.5)*1.6,l=(((h>>10)%1000)/1000-.5)*1.2;pts.push({x:x+ca*f*L*.8+nx*l*Wd*.8,y:y+sa*f*L*.8+ny*l*Wd*.8})}
   c.strokeStyle=rgba(sp.glow,.5*gk);c.lineWidth=Math.max(.4,s*.018);for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i*3+1)%pts.length];c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
   for(let i=0;i<pts.length;i++){c.fillStyle=sp.glow;c.globalAlpha=A*(.4+.5*Math.sin(t*1.5+i))*gk;c.beginPath();c.arc(pts[i].x,pts[i].y,Math.max(.6,s*.045),0,TAU);c.fill()}c.globalAlpha=A;c.restore();
   if(angry){c.strokeStyle='#ff3020';c.lineWidth=Math.max(.6,s*.03);c.beginPath();c.ellipse(x,y,L*1.1,Wd*1.2,ang,0,TAU);c.stroke()}
  }else if(sh==='clock'){
   // orologiaio: anelli concentrici dentati che girano a velocità diverse attorno a un nucleo
   const R=s*1.25,K=6;
   const halo=c.createRadialGradient(x,y,0,x,y,R*1.4);halo.addColorStop(0,rgba(sp.glow,.25*gk));halo.addColorStop(1,rgba(sp.glow,0));c.fillStyle=halo;c.beginPath();c.arc(x,y,R*1.4,0,TAU);c.fill();
   for(let k=0;k<K;k++){const r=R*(1-k/K*.82),w=R/K*.55,rot=ang+t*(k%2?-1:1)*(.08+k*.05),teeth=10+k*4;
    c.fillStyle=shade(sp.body,.7+k*.18);c.beginPath();for(let i=0;i<=teeth*2;i++){const a=rot+i/(teeth*2)*TAU,rr=r+(i%2?w*.35:0);i?c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):c.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();c.fill();
    c.fillStyle='#05060a';c.beginPath();c.arc(x,y,r-w,0,TAU);c.fill();
    c.strokeStyle=rgba(sp.glow,(.25+.2*Math.sin(t*2+k))*gk);c.lineWidth=Math.max(.4,s*.02);c.beginPath();c.arc(x,y,r-w*.5,0,TAU);c.stroke();
    c.fillStyle=sp.glow;for(let i=0;i<3;i++){const a=rot+i/3*TAU;c.globalAlpha=A*.7*gk;c.beginPath();c.arc(x+Math.cos(a)*(r-w*.5),y+Math.sin(a)*(r-w*.5),Math.max(.5,w*.22),0,TAU);c.fill()}c.globalAlpha=A}
   const beat=Math.max(0,Math.sin(t*.5))**12;c.fillStyle=angry?'#ff3020':sp.glow;c.globalAlpha=A*(.6+.4*beat);c.beginPath();c.arc(x,y,R*.12*(1+beat*.5),0,TAU);c.fill();c.globalAlpha=A;
   if(beat>.3){c.strokeStyle=rgba(sp.glow,.4*beat*gk);c.lineWidth=Math.max(.6,s*.03);c.beginPath();c.arc(x,y,R*(1.2+beat*.6),0,TAU);c.stroke()}
  }else if(sh==='nested'){
   // matrioska: le generazioni una dentro l'altra, viste attraverso la pelle traslucida
   const base={...sp,shape:'whale'},n=4;
   drawBeast(c,x,y,ang,size,base,t,angry,A*.32,.6);
   for(let k=1;k<n;k++){const f=Math.pow(.68,k);drawBeast(c,x-Math.cos(ang)*s*1.55*(1-f),y-Math.sin(ang)*s*1.55*(1-f),ang+Math.sin(t*.5+k)*.12,size*f,base,t+k*1.3,false,A*(.3+k*.18),.6+k*.25)}
   c.strokeStyle=rgba(sp.glow,.15*gk);c.lineWidth=Math.max(.4,s*.02);c.beginPath();c.ellipse(x-Math.cos(ang)*s*1.6,y-Math.sin(ang)*s*1.6,s*1.9,s*.62,ang,0,TAU);c.stroke();
  }else if(sh==='tree'){
   // radicante: albero capovolto, radici di luce verso la direzione di marcia, chioma scura dietro
   const ca=Math.cos(ang),sa=Math.sin(ang),nx=-sa,ny=ca;
   for(let k=0;k<9;k++){const sd=(k-4)/4,len=s*(1.4+((k*37)%5)*.15);c.strokeStyle=rgba(sp.glow,(.35+.25*Math.sin(t*1.5+k))*gk);c.lineWidth=Math.max(.5,s*.05*(1-Math.abs(sd)*.5));c.beginPath();c.moveTo(x+ca*s*.3,y+sa*s*.3);
    const mx=x+ca*len*.6+nx*sd*s*.5+Math.sin(t+k)*s*.08,my=y+sa*len*.6+ny*sd*s*.5,ex=x+ca*len+nx*sd*s*1.1,ey=y+sa*len+ny*sd*s*1.1;c.quadraticCurveTo(mx,my,ex,ey);c.stroke()}
   c.fillStyle=shade(sp.body,1.1);c.beginPath();c.moveTo(x+ca*s*.4+nx*s*.12,y+sa*s*.4+ny*s*.12);c.lineTo(x-ca*s*.6+nx*s*.2,y-sa*s*.6+ny*s*.2);c.lineTo(x-ca*s*.6-nx*s*.2,y-sa*s*.6-ny*s*.2);c.lineTo(x+ca*s*.4-nx*s*.12,y+sa*s*.4-ny*s*.12);c.fill();
   for(let k=0;k<14;k++){const a=ang+Math.PI+((k*2.399)%2.2-1.1),r=s*(.6+((k*53)%10)/14),cx2=x-ca*s*.7+Math.cos(a)*r*.7,cy2=y-sa*s*.7+Math.sin(a)*r*.7,rr=s*(.32+((k*29)%7)/20);
    const g=c.createRadialGradient(cx2,cy2,0,cx2,cy2,rr);g.addColorStop(0,shade(sp.body,1.6));g.addColorStop(1,shade(sp.body,.6));c.fillStyle=g;c.globalAlpha=A*.9;c.beginPath();c.arc(cx2,cy2,rr,0,TAU);c.fill()}
   c.globalAlpha=A;for(let k=0;k<12;k++){const a=t*.3+k*.52,r=s*(.5+(k%4)*.25);c.fillStyle=sp.glow;c.globalAlpha=A*(.3+.4*Math.sin(t*3+k))*gk;c.beginPath();c.arc(x-ca*s*.8+Math.cos(a)*r,y-sa*s*.8+Math.sin(a)*r,Math.max(.6,s*.025),0,TAU);c.fill()}c.globalAlpha=A;
   if(angry){c.fillStyle='#ff3020';c.beginPath();c.arc(x+ca*s*.35,y+sa*s*.35,Math.max(1,s*.07),0,TAU);c.fill()}
  }else if(sh==='spiral'){
   // ammonite: conchiglia a spirale a camere, tentacoli che pulsano davanti
   const ca=Math.cos(ang),sa=Math.sin(ang),cx2=x-ca*s*.3,cy2=y-sa*s*.3;
   c.strokeStyle=rgba(sp.glow,.5*gk);c.lineWidth=Math.max(.6,s*.05);for(let k=0;k<8;k++){const off=(k-3.5)*s*.08,pl=Math.sin(t*4+k)*s*.12;c.beginPath();c.moveTo(x+ca*s*.4-sa*off,y+sa*s*.4+ca*off);c.quadraticCurveTo(x+ca*s*.9-sa*(off+pl),y+sa*s*.9+ca*(off+pl),x+ca*s*(1.3+.1*Math.sin(t*3+k))-sa*off*1.5,y+sa*s*(1.3+.1*Math.sin(t*3+k))+ca*off*1.5);c.stroke()}
   const turns=2.6,N=90;c.beginPath();for(let i=0;i<=N;i++){const u=i/N,th=ang+Math.PI+u*turns*TAU,rr=s*1.05*Math.exp(-u*1.15);const px=cx2+Math.cos(th)*rr,py=cy2+Math.sin(th)*rr;i?c.lineTo(px,py):c.moveTo(px,py)}
   const g=c.createRadialGradient(cx2-s*.3,cy2-s*.3,s*.1,cx2,cy2,s*1.1);g.addColorStop(0,shade(sp.body,2.2));g.addColorStop(.6,sp.body);g.addColorStop(1,shade(sp.body,.5));c.fillStyle=g;c.beginPath();c.arc(cx2,cy2,s*1.05,0,TAU);c.fill();
   c.strokeStyle=shade(sp.body,.45);c.lineWidth=Math.max(.6,s*.04);c.beginPath();for(let i=0;i<=N;i++){const u=i/N,th=ang+u*turns*TAU,rr=s*1.05*Math.exp(-u*1.15);const px=cx2+Math.cos(th)*rr,py=cy2+Math.sin(th)*rr;i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke();
   for(let i=1;i<18;i++){const u=i/18,th=ang+u*turns*TAU,r1=s*1.05*Math.exp(-u*1.15),r0=s*1.05*Math.exp(-(u+1/turns)*1.15);c.strokeStyle=rgba(sp.glow,.22*gk);c.beginPath();c.moveTo(cx2+Math.cos(th)*r0,cy2+Math.sin(th)*r0);c.lineTo(cx2+Math.cos(th)*r1,cy2+Math.sin(th)*r1);c.stroke()}
   c.fillStyle=angry?'#ff3020':sp.glow;c.beginPath();c.arc(x+ca*s*.38-sa*s*.12,y+sa*s*.38+ca*s*.12,Math.max(1,s*.07),0,TAU);c.fill();
  }else if(sh==='bloom'){
   // fioritura: corolla che si apre e si chiude col respiro
   const open=.55+.45*Math.sin(t*.6),N=9;
   for(let ring=0;ring<2;ring++)for(let k=0;k<N;k++){const a=ang+k/N*TAU+ring*Math.PI/N+t*.05,L=s*(ring?.85:1.25)*(.55+.45*open),w=s*(ring?.28:.38);const px=x+Math.cos(a)*L,py=y+Math.sin(a)*L;
    const g=c.createLinearGradient(x,y,px,py);g.addColorStop(0,shade(sp.body,1.4));g.addColorStop(1,ring?sp.glow:shade(sp.body,2.6));c.fillStyle=g;c.globalAlpha=A*(ring?.85:.75);
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a-.5)*L*.6,y+Math.sin(a-.5)*L*.6,px,py);c.quadraticCurveTo(x+Math.cos(a+.5)*L*.6,y+Math.sin(a+.5)*L*.6,x,y);c.fill();
    if(!ring){c.strokeStyle=rgba(sp.glow,.35*gk);c.lineWidth=Math.max(.4,s*.015);c.beginPath();c.moveTo(x,y);c.lineTo(px,py);c.stroke()}}
   c.globalAlpha=A;const cg=c.createRadialGradient(x,y,0,x,y,s*.35);cg.addColorStop(0,'#fff3c0');cg.addColorStop(.5,sp.glow);cg.addColorStop(1,shade(sp.body,.8));c.fillStyle=cg;c.beginPath();c.arc(x,y,s*.3,0,TAU);c.fill();
   for(let k=0;k<10;k++){const a=k*.63+t*.4,r=s*(.4+.9*((t*.2+k*.1)%1));c.fillStyle=sp.glow;c.globalAlpha=A*.5*(1-((t*.2+k*.1)%1))*gk;c.beginPath();c.arc(x+Math.cos(a)*r*1.6,y+Math.sin(a)*r*1.6,Math.max(.5,s*.02),0,TAU);c.fill()}c.globalAlpha=A;
   if(angry){c.strokeStyle='#ff3020';c.lineWidth=Math.max(.6,s*.04);c.beginPath();c.arc(x,y,s*.34,0,TAU);c.stroke()}
  }else if(sh==='shard'){
   // specchio: lame cristalline che riflettono le stelle
   const N=11;for(let k=0;k<N;k++){const a=ang+((k*2.399)%TAU),L=s*(.7+((k*41)%10)/9),w=s*(.1+((k*17)%5)/40),px=x+Math.cos(a)*L,py=y+Math.sin(a)*L,nx=-Math.sin(a)*w,ny=Math.cos(a)*w;
    const g=c.createLinearGradient(x+nx,y+ny,x-nx,y-ny),fl=.5+.5*Math.sin(t*1.2+k*1.7);g.addColorStop(0,'rgba(230,246,255,'+(.25+.6*fl).toFixed(2)+')');g.addColorStop(.5,shade(sp.body,1.8));g.addColorStop(1,'#0a0f16');
    c.fillStyle=g;c.globalAlpha=A*.92;c.beginPath();c.moveTo(x+nx,y+ny);c.lineTo(px,py);c.lineTo(x-nx,y-ny);c.closePath();c.fill();c.strokeStyle=rgba(sp.glow,.5*gk);c.lineWidth=Math.max(.4,s*.012);c.stroke()}
   c.globalAlpha=A;const tw=Math.max(0,Math.sin(t*2.3))**20;if(tw>.1){c.strokeStyle=rgba('#ffffff',tw*.9);c.lineWidth=Math.max(.5,s*.02);c.beginPath();c.moveTo(x-s*.5,y);c.lineTo(x+s*.5,y);c.moveTo(x,y-s*.5);c.lineTo(x,y+s*.5);c.stroke()}
   c.fillStyle=angry?'#ff3020':'rgba(255,255,255,.85)';c.beginPath();c.arc(x,y,Math.max(1,s*.08),0,TAU);c.fill();
  }else if(sh==='swarm'){
   // sciame: migliaia di corpi che fanno una forma sola (pesce, occhio, mano…)
   const form=Math.floor(t/9)%3,ph=(t%9)/9,N=60;
   for(let i=0;i<N;i++){const u=i/N;let px,py;const h=(i*2654435761>>>0)/4294967296;
    if(form===0){const tt=u*TAU,r=s*(1.1+.25*Math.sin(tt*2));px=Math.cos(tt)*r*1.3*(1-.5*(Math.cos(tt)<-.4?1:0));py=Math.sin(tt)*r*.55}
    else if(form===1){const tt=u*TAU*3,r=s*(.2+u*.9);px=Math.cos(tt)*r;py=Math.sin(tt)*r*.6}
    else{const f=Math.floor(u*5),v=(u*5)%1;px=-s*.5+v*s*1.6;py=(f-2)*s*.3*(1-v*.3)}
    const cs=Math.cos(ang),sn=Math.sin(ang),jx=Math.sin(t*3+i)*s*.08,jy=Math.cos(t*2.6+i*1.3)*s*.08,rx=x+(px+jx)*cs-(py+jy)*sn,ry=y+(px+jx)*sn+(py+jy)*cs;
    c.fillStyle=h<.2?sp.glow:shade(sp.body,1.3+h);c.globalAlpha=A*(.6+.4*Math.sin(t*4+i));c.beginPath();c.ellipse(rx,ry,Math.max(.6,s*.06),Math.max(.4,s*.035),ang,0,TAU);c.fill()}
   c.globalAlpha=A;if(angry){c.fillStyle='#ff3020';c.beginPath();c.arc(x,y,Math.max(1,s*.08),0,TAU);c.fill()}
  }else if(sh==='turtle'){
   // bastione: tartaruga corazzata con boschi e laghi sul guscio
   const ca=Math.cos(ang),sa=Math.sin(ang),nx=-sa,ny=ca,pd=Math.sin(t*.8);
   c.fillStyle=shade(sp.body,.9);for(const [f,sd] of [[.55,1],[.55,-1],[-.55,1],[-.55,-1]]){const px=x+ca*s*f+nx*s*.95*sd,py=y+sa*s*f+ny*s*.95*sd,a=ang+sd*(f>0?.6+.3*pd*sd:2.4-.3*pd*sd);c.beginPath();c.ellipse(px+Math.cos(a)*s*.25,py+Math.sin(a)*s*.25,s*.42,s*.16,a,0,TAU);c.fill()}
   c.beginPath();c.ellipse(x+ca*s*1.25,y+sa*s*1.25,s*.32,s*.26,ang,0,TAU);c.fill();
   const g=c.createRadialGradient(x-ca*s*.2-nx*s*.3,y-sa*s*.2-ny*s*.3,s*.1,x,y,s*1.15);g.addColorStop(0,shade(sp.body,2.2));g.addColorStop(.7,sp.body);g.addColorStop(1,shade(sp.body,.5));c.fillStyle=g;c.beginPath();c.ellipse(x,y,s*1.15,s*.95,ang,0,TAU);c.fill();
   c.strokeStyle=shade(sp.body,.55);c.lineWidth=Math.max(.5,s*.03);for(let k=0;k<6;k++){const a=k/6*TAU+ang;c.beginPath();c.moveTo(x+Math.cos(a)*s*.35,y+Math.sin(a)*s*.3);c.lineTo(x+Math.cos(a)*s*1.05,y+Math.sin(a)*s*.88);c.stroke()}c.beginPath();c.ellipse(x,y,s*.4,s*.33,ang,0,TAU);c.stroke();
   for(let k=0;k<16;k++){const h=(k*2654435761>>>0)/4294967296,a=h*TAU,r=s*(.2+.6*((k*0.37)%1)),px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.82;c.fillStyle=k%5===0?'rgba(120,180,220,.8)':'rgba(70,110,60,.85)';c.beginPath();c.arc(px,py,Math.max(.6,s*(k%5===0?.09:.06)),0,TAU);c.fill()}
   for(let k=0;k<5;k++){const a=k*1.3+t*.1,px=x+Math.cos(a)*s*.5,py=y+Math.sin(a)*s*.4;c.fillStyle=sp.glow;c.globalAlpha=A*(.4+.4*Math.sin(t*2+k))*gk;c.beginPath();c.arc(px,py,Math.max(.5,s*.02),0,TAU);c.fill()}c.globalAlpha=A;
   c.fillStyle=angry?'#ff3020':sp.glow;for(const sd of [-1,1]){c.beginPath();c.arc(x+ca*s*1.38+nx*s*.12*sd,y+sa*s*1.38+ny*s*.12*sd,Math.max(.6,s*.04),0,TAU);c.fill()}
  }else if(sh==='void'){
   // ombra lunga: un buco tra le stelle, con la luce che si piega attorno
   const ca=Math.cos(ang),sa=Math.sin(ang);
   for(let r=3;r>=1;r--){c.strokeStyle=rgba(sp.glow,(.06*r)*gk);c.lineWidth=Math.max(1,s*.06*r);c.beginPath();c.ellipse(x-ca*s*.5,y-sa*s*.5,s*(1.7+r*.12),s*(.65+r*.08),ang,0,TAU);c.stroke()}
   c.fillStyle='#000';c.globalAlpha=A;c.beginPath();c.ellipse(x-ca*s*.5,y-sa*s*.5,s*1.7,s*.62,ang,0,TAU);c.fill();
   c.beginPath();c.moveTo(x-ca*s*2.1,y-sa*s*2.1);c.lineTo(x-ca*s*2.9+sa*s*.5*Math.sin(t*.7),y-sa*s*2.9-ca*s*.5);c.lineTo(x-ca*s*2.9-sa*s*.5,y-sa*s*2.9+ca*s*.5*Math.sin(t*.7+1));c.fill();
   for(let k=0;k<8;k++){const a=t*.15+k*.785,px=x-ca*s*.5+Math.cos(a)*s*1.9,py=y-sa*s*.5+Math.sin(a)*s*.8;c.fillStyle='rgba(200,210,255,'+(.4+.3*Math.sin(t+k)).toFixed(2)+')';c.fillRect(px,py,Math.max(1,s*.025),Math.max(1,s*.006))}
   if(angry){c.fillStyle='#ff3020';for(const sd of [-1,1]){c.beginPath();c.arc(x+ca*s*.9+(-sa)*sd*s*.15,y+sa*s*.9+ca*sd*s*.15,Math.max(.8,s*.04),0,TAU);c.fill()}}
  }
  // v6.32 · rifiniture di specie: ciglia iridescenti, onde di colore, brina
  if(sp.comb){const ca=Math.cos(ang),sa=Math.sin(ang);for(let i=0;i<26;i++){const u=i/26,d=s*.3+u*s*3.6,w=Math.sin(u*6-t*3)*s*.18,px=x-ca*d-sa*w,py=y-sa*d+ca*w;c.fillStyle='hsla('+((i*24+t*120)%360)+',90%,70%,'+(.55*gk).toFixed(2)+')';c.beginPath();c.arc(px,py,Math.max(.5,s*.035),0,TAU);c.fill()}}
  if(sp.chroma){const ca=Math.cos(ang),sa=Math.sin(ang);for(let r=4;r>=1;r--){c.strokeStyle='hsla('+((t*90+r*50)%360)+',85%,60%,'+(.25*gk).toFixed(2)+')';c.lineWidth=Math.max(.6,s*.06);c.beginPath();c.ellipse(x-ca*s*.4,y-sa*s*.4,s*.25*r,s*.16*r,ang,0,TAU);c.stroke()}}
  if(sp.frost){for(let i=0;i<10;i++){const a=i*.63+t*.2,r=s*(1+((t*.3+i*.1)%1)*1.6);c.strokeStyle=rgba('#e8f8ff',(.5*(1-((t*.3+i*.1)%1)))*gk);c.lineWidth=Math.max(.4,s*.015);const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.6+s*.4,q=s*.05;c.beginPath();c.moveTo(px-q,py);c.lineTo(px+q,py);c.moveTo(px,py-q);c.lineTo(px,py+q);c.stroke()}}
  if(angry&&!['jelly','weaver','ghost','map','clock','nested','tree','spiral','bloom','shard','swarm','turtle','void'].includes(sh)){c.globalAlpha=.35+.25*Math.sin(t*9);c.strokeStyle='#ff3020';c.lineWidth=Math.max(1,size*.04);c.beginPath();c.arc(x-Math.cos(ang)*s,y-Math.sin(ang)*s,size*2,0,TAU);c.stroke()}
  c.restore()}
 // anello vivente attorno a un pianeta o a una stella: banda liscia a spessore variabile, creste, luci, testa con occhio; la corona ha fiamme
 function drawRing(c,cx,cy,R,rot,size,sp,t,glowK){
  const arc=TAU*.88,th=Math.min(size*.16,R*.11),N=90,gk=glowK||1,fy=.92;c.save();c.lineJoin='round';
  const halo=c.createRadialGradient(cx,cy,R*.75,cx,cy,R*1.3);halo.addColorStop(0,rgba(sp.glow,0));halo.addColorStop(.5,rgba(sp.glow,.12*gk));halo.addColorStop(1,rgba(sp.glow,0));c.fillStyle=halo;c.beginPath();c.arc(cx,cy,R*1.3,0,TAU);c.fill();
  const pt=(k,off)=>{const a=rot-k*arc,w=Math.sin(t*.6-k*14)*th*.35,r=R+w+off;return {x:cx+Math.cos(a)*r,y:cy+Math.sin(a)*r*fy,a}};
  const W=k=>th*(k<.06?.55+k*7.5:1)*(1-k*.6);
  if(sp.k==='corona'){for(let i=0;i<14;i++){const k=(i+.5)/14,p=pt(k,0),l=th*(2+Math.sin(t*1.5+i*2)*1.2),a=Math.atan2(p.y-cy,p.x-cx);c.strokeStyle=rgba(sp.glow,.35*gk);c.lineWidth=Math.max(.8,th*.25);c.beginPath();c.moveTo(p.x,p.y);c.quadraticCurveTo(p.x+Math.cos(a+.6)*l,p.y+Math.sin(a+.6)*l,p.x+Math.cos(a)*l*1.6,p.y+Math.sin(a)*l*1.6);c.stroke()}}
  c.beginPath();for(let i=0;i<=N;i++){const k=i/N,p=pt(k,W(k));i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y)}for(let i=N;i>=0;i--){const k=i/N,p=pt(k,-W(k));c.lineTo(p.x,p.y)}c.closePath();
  const g=c.createRadialGradient(cx,cy,R-th,cx,cy,R+th);g.addColorStop(0,shade(sp.body,.55));g.addColorStop(.5,shade(sp.body,1.25));g.addColorStop(1,shade(sp.body,.7));c.fillStyle=g;c.fill();
  c.strokeStyle=rgba(sp.body,1,.4);c.lineWidth=Math.max(.6,th*.08);c.stroke();
  for(let i=2;i<N;i+=3){const k=i/N,a=pt(k,W(k)*.95),b=pt(k,-W(k)*.95);c.strokeStyle=rgba(sp.body,.8,1.7);c.lineWidth=Math.max(.4,th*.06);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}
  for(let i=3;i<N;i+=6){const k=i/N,p=pt(k,W(k)*.4);c.fillStyle=sp.glow;c.globalAlpha=(.3+.4*Math.sin(t+i))*gk;c.beginPath();c.arc(p.x,p.y,Math.max(.8,th*.14),0,TAU);c.fill();c.globalAlpha=1}
  const h=pt(0,0);eye(c,{x:h.x,y:h.y,nx:Math.cos(h.a),ny:Math.sin(h.a)*fy},th*.9,sp,false,.4);
  c.restore()}
 window.__levDraw={drawBeast,drawRing,SP,LEV,sizeAt};
 /* ══════════ mappa del sistema ══════════ */
 let lastT=performance.now();const tapList=[];
 if(typeof draw==='function'){const _draw=draw;draw=function(){_draw.apply(this,arguments);
  try{if(state.mode!=='system')return;const now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now;tapList.length=0;
   const P0=podsAll(state.system);if(!P0.length)return;const t=now/1000,cam=systemCameraCenter(),z=state.zoom,inB=battle&&!battle.result&&battle.system===state.system;
   ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
   for(const P of P0){const L=layout(P,t,dt);
    for(const q of L){
     if(q.ring!=null){const sx=(q.cx-cam.x)*z+W/2,sy=(q.cy-cam.y)*z+H/2,R=q.ring*z;if(sx+R*1.4<0||sy+R*1.4<0||sx-R*1.4>W||sy-R*1.4>H)continue;
      drawRing(ctx,sx,sy,R,q.rot,Math.max(8,q.size*z),P.sp,t,season(P)?1.8:1);
      tapList.push({x:sx+Math.cos(q.rot)*R,y:sy+Math.sin(q.rot)*R*.92,r:Math.max(24,q.size*z*.3),P,m:q.m});window.__levPosMap.set(q.m.id,{x:q.cx+Math.cos(q.rot)*q.ring,y:q.cy+Math.sin(q.rot)*q.ring,size:q.size,P,m:q.m,ring:true});
      if(z>.12){ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(180,240,200,.85)';ctx.fillText('🐋 '+q.m.name+' · '+P.sp.n,sx,sy+R*1.05+14)}continue}
     if(inB&&battle.levId===q.m.id)continue;
     const sx=(q.x-cam.x)*z+W/2,sy=(q.y-cam.y)*z+H/2,sz=Math.max(q.calf?3:6,q.size*z);window.__levPosMap.set(q.m.id,{x:q.x,y:q.y,a:q.a,size:q.size,P,m:q.m,calf:q.calf,sx,sy,sz});if(sx<-sz*4||sy<-sz*4||sx>W+sz*4||sy>H+sz*4)continue;
     drawBeast(ctx,sx,sy,q.a,sz,P.sp,t,q.angry,.95,q.dance?1.9:1);window.__levPosMap.set(q.m.id,{x:q.x,y:q.y,a:q.a,size:q.size,P,m:q.m,calf:q.calf,sx,sy,sz});
     if(P.sp.k==='geode'&&!q.calf&&q.m.age+day()>P.sp.life*.5){for(let k=0;k<5;k++){const d=sz*(.4+k*.35),lx=sx-Math.cos(q.a)*d+Math.sin(q.a)*sz*.08*(k%2?1:-1),ly=sy-Math.sin(q.a)*d-Math.cos(q.a)*sz*.08*(k%2?1:-1);ctx.fillStyle='rgba(255,214,150,'+(.6+.3*Math.sin(t*3+k)).toFixed(2)+')';ctx.fillRect(lx-1,ly-1,2,2)}}
     tapList.push({x:sx,y:sy,r:Math.max(20,sz),P,m:q.m,calf:q.calf});
     if(q.m.name&&!q.calf&&sz>9){ctx.font='10px monospace';ctx.textAlign='center';ctx.fillStyle=q.angry?'rgba(255,140,120,.9)':'rgba(150,230,255,.85)';ctx.fillText('🐋 '+q.m.name+' · '+P.sp.n,sx,sy+sz*1.7+12)}}}
   ctx.restore()}catch(e){}}}
 // tocco su un leviatano: chi è, quanti anni ha, cosa mangia
 try{let down=null;C.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}},true);
  C.addEventListener('pointerup',e=>{const d0=down;down=null;if(!d0||Math.hypot(e.clientX-d0.x,e.clientY-d0.y)>10||state.mode!=='system')return;
   const r=C.getBoundingClientRect(),sx=e.clientX-r.left,sy=e.clientY-r.top;
   const hits=tapList.filter(q=>Math.hypot(q.x-sx,q.y-sy)<q.r).sort((a,b)=>Math.hypot(a.x-sx,a.y-sy)-Math.hypot(b.x-sx,b.y-sy));
   for(const q of hits){if(window.__levTapHook&&window.__levTapHook(q)){e.stopImmediatePropagation();return}const sp=q.P.sp,age=Math.round(q.m.age+(q.calf?0:day()));
     toast('🐋 '+(q.calf?'Piccolo di '+(q.m.mom.name||sp.n):(q.m.name||sp.n)+' · '+sp.n)+' · '+age.toLocaleString('it-IT')+' anni · '+(season(q.P)&&!q.calf?'in amore':'mangia '+sp.diet));
     e.stopImmediatePropagation();return}},true)}catch(e){}
 window.__levHere=()=>podsAll(state.system);
 window.__levCalfPresent=(pod,id)=>calvesOf(pod).some(calf=>calf.id===id);
 window.__levDbg=()=>podsAll(state.system).map(P=>({sp:P.sp.k,attach:P.attach||null,n:P.members.length,calves:calvesOf(P).length,pos:RT.get(P.id)||anchorOf(P,performance.now()/1000),season:season(P)}));
 /* ══════════ mappa della galassia: mandrie di pellegrini in migrazione ══════════ */
 if(typeof drawGalaxy==='function'){const _ng=drawGalaxy;drawGalaxy=function(){const r=_ng.apply(this,arguments);
  try{const t=performance.now()/1000,sp=SP.pellegrino,z=state.galaxyZoom||1;ctx.save();ctx.translate(W/2-state.galaxyX*z,H/2-state.galaxyY*z);ctx.scale(z,z);
   for(let h=0;h<3;h++){const g=neighbourGalaxies[(h*2+1)%neighbourGalaxies.length],L=Math.hypot(g.x,g.y),ux=g.x/L,uy=g.y/L,a0=galaxyRadius*1.05,a1=L-g.size*.9,per=900+h*300,k=((t/per)+h*.37)%1,dirOut=h%2===0;
    const d=a0+(a1-a0)*(dirOut?k:1-k),cx=ux*d-uy*400*(h-1),cy=uy*d+ux*400*(h-1),ang=Math.atan2(uy,ux)+(dirOut?0:Math.PI);
    const U=Math.max(1,16/(110*z))*.4;/* v6.49: pellegrini in migrazione più piccoli del 60% */for(let i=0;i<6;i++){const row=Math.ceil(i/2),side=i%2?1:-1,size=(i===0?110:70+((h*7+i*3)%4)*10)*(i>4?.45:1)*U;
     drawBeast(ctx,cx-Math.cos(ang)*row*170*U-Math.sin(ang)*side*row*110*U,cy-Math.sin(ang)*row*170*U+Math.cos(ang)*side*row*110*U,ang,size,sp,t,false,.85,1)}
    if(z>.02){ctx.save();ctx.font=(12/z)+'px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(170,195,255,.8)';ctx.fillText('🐋 Pellegrini in migrazione verso '+(dirOut?g.name:'la nostra galassia'),cx,cy+260*U);ctx.restore()}}ctx.restore()}catch(e){try{ctx.restore()}catch(_){}}
  return r}}
 /* ══════════ battaglie ══════════ */
 if(typeof deployBattle==='function'){const _d=deployBattle;deployBattle=function(config){
  const r=_d.apply(this,arguments);
  try{const b=battle;if(!b||b.result||b.lev||b.boarding||config.leviathanGuardian)return r;
   const P0=podsAll(state.system).filter(P=>!P.attach),cand=[];for(const P of P0)for(const m of alive(P))cand.push({P,m});
   const mad=cand.find(c=>grudge(c.m.id));
   if(!mad&&Math.random()>(cand.length?.5:.06))return r;
   const pick=mad||(cand.length?cand.sort((a,c)=>c.m.age-a.m.age)[0]:null);
   const sp=pick?pick.P.sp:SP[['balena','serpe','manta','spazzino','cantore','geode'][Math.floor(Math.random()*6)]],age=pick?pick.m.age+day():sp.life*(.2+Math.random()*.5);
   const all=b.allies.concat(b.enemies);let cx=0,cy=0;for(const u of all){cx+=u.x;cy+=u.y}cx/=all.length;cy/=all.length;
   const big=combatWidth>1000,L=big?1500:360,a=Math.random()*TAU,size=big?clampV(sizeAt(sp,age),40,280):clampV(sizeAt(sp,age)*.25,14,60);
   b.lev={x:cx+Math.cos(a)*L,y:cy+Math.sin(a)*L,tx:cx-Math.cos(a)*L,ty:cy-Math.sin(a)*L,size,sp,name:pick&&pick.m.name||'',id:pick?pick.m.id:null,ang:a+Math.PI,
    spd:(L*2)/(big?75:60),hurt:{ally:0,hostile:0},res:Math.max(1,Math.pow((big?size:size*4)/40,1.6)),hpMax:Math.round(85*Math.pow(Math.max(40,big?size:size*4)/40,2.7)),dmg:0,angry:mad?'ally':null,calm:mad?b.time+30:0,bites:0,biteAt:0,lt:b.time};
   if(pick)b.levId=pick.m.id;
   combatLog(b,'🐋 '+(pick&&pick.m.name?pick.m.name+', '+sp.n.toLowerCase():'Un leviatano')+(mad?' ti riconosce e punta dritto su di te':' attraversa il campo di battaglia'))}catch(e){}
  return r}}
 if(typeof advanceCombatShot==='function'){const _s=advanceCombatShot;advanceCombatShot=function(b,shot,dt){
  const alive=_s.apply(this,arguments);const L=b&&b.lev;if(!alive||!L||L.gone)return alive;
  if(Math.hypot(shot.x-L.x,shot.y-L.y)>L.size*1.05)return alive;
  const side=shot.hostile?'hostile':'ally';L.hurt[side]+=shot.damage||5;L.dmg=(L.dmg||0)+(shot.damage||5);if(L.hpMax&&L.dmg>=L.hpMax&&!L.flee){L.flee=true;L.angry=null;try{combatLog(b,'🐋 '+(L.name||'Il leviatano')+' è ferito e si ritira negli abissi')}catch(e){}}try{combatEffect(b,shot.x,shot.y,L.sp.glow,'hit')}catch(e){}
  if(!L.angry&&!L.flee&&L.hurt[side]>=45*(L.res||1)){L.angry=side;L.calm=b.time+26;L.bites=0;
   if(side==='ally'&&L.id){(state.levGrudge??={})[L.id]=day()}
   try{combatLog(b,'🐋 '+(L.name||'Il leviatano')+' si infuria contro '+(side==='ally'?'la tua flotta':'la flotta nemica'));if(typeof playSfx==='function')playSfx('hit')}catch(e){}}
  return false}}
 function stepLev(b){const L=b.lev;if(!L||L.gone)return;const dt=Math.max(0,Math.min(.1,b.time-L.lt));L.lt=b.time;if(!dt)return;
  let tx=L.tx,ty=L.ty,sp=L.spd;
  if(L.flee){sp=L.spd*2.2;tx=L.x+Math.cos(L.ang)*5000;ty=L.y+Math.sin(L.ang)*5000;if(Math.hypot(L.x-L.tx,L.y-L.ty)>L.size*30||b.time-(L.fleeT??=b.time)>12)L.gone=true}
  if(L.angry&&(b.time>L.calm||L.bites>=6+Math.floor((L.res||1)*1.5))){L.angry=null;L.hurt={ally:0,hostile:0}}
  if(L.angry){const pool=(L.angry==='ally'?b.allies:b.enemies).filter(u=>u.hull>0&&!u.fled);
   if(pool.length){const t=pool.sort((u,v)=>Math.hypot(u.x-L.x,u.y-L.y)-Math.hypot(v.x-L.x,v.y-L.y))[0];tx=t.x;ty=t.y;sp=L.spd*2.4;
    if(Math.hypot(t.x-L.x,t.y-L.y)<L.size+(t.radius||12)+6&&b.time>L.biteAt){L.biteAt=b.time+1.4;L.bites++;
     try{damageCombatShip(b,t,{damage:Math.round(18+(t.maxHull||100)*.1*Math.min(2,L.size/120)),torpedo:true,x:t.x,y:t.y,tint:'#ff5a3a',shooter:null,angle:Math.atan2(t.y-L.y,t.x-L.x)})}catch(e){}}}else L.angry=null}
  const want=Math.atan2(ty-L.y,tx-L.x);let d=want-L.ang;d=Math.atan2(Math.sin(d),Math.cos(d));L.ang+=clampV(d,-dt*1.1,dt*1.1);
  L.x+=Math.cos(L.ang)*sp*dt;L.y+=Math.sin(L.ang)*sp*dt;
  if(!L.angry&&Math.hypot(L.x-L.tx,L.y-L.ty)<L.size*2)L.gone=true}
 // v6.43: il leviatano si muove, morde e si ritira anche quando la battaglia è simulata (⏩ Salta)
 if(typeof stepCombat==='function'){const _sc=stepCombat;stepCombat=function(b){const r=_sc.apply(this,arguments);try{if(b&&b.lev&&!b.lev.gone&&!b.result)stepLev(b)}catch(e){}return r}}
 if(typeof drawBattleArena==='function'){const _a=drawBattleArena;drawBattleArena=function(c,b){
  const r=_a.apply(this,arguments);try{const L=b&&b.lev;if(L&&!L.gone){drawBeast(c,L.x,L.y,L.ang,L.size,L.sp,b.time,!!L.angry,1,1)}}catch(e){}return r}}
})();
