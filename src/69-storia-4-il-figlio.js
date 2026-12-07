/* ═══ v6.3 · Storia 4 · «Il Figlio delle Pieghe» ═══
   Teo, tuo figlio, ti adora. Lo addestri per farne un capitano. Il suo senso di giustizia, feroce e assoluto,
   viene segnato da tragedie personali e ingiustizie della galassia, finché dopo un litigio scompare. Intanto il
   Fronte delle Specie Libere terrorizza la Repubblica; lo combatti più volte, fino a una guerra che coinvolge
   cinque galassie e altre dimensioni. Finale a sorpresa: il Velato, capo del Fronte, è Teo stesso, venuto da
   un’altra piega del tempo. E il tuo Teo decide come finisce, nel bene e nel male.
   Riusa i passi speciali della Storia 3 (src/66): fortress, arcade, hangar, launch, deep. ═══ */
(function(){
 if(typeof novelCast==='undefined'||typeof startChapter!=='function'||!window.__seme)return;
 const S=(who,text)=>({who,text});
 Object.assign(novelCast,{
  teo:{name:'Teo',species:3,seed:9511,role:'Pilota',gender:'m',age:0,beard:0,style:3,child:1},
  teoc:{name:'Capitano Teo',species:3,seed:9511,role:'Capitano',gender:'m',age:0,beard:1,style:0},
  altrove:{name:'Teo dell’Altrove',species:3,seed:9511,role:'Capitano',gender:'m',age:2,beard:2,style:0,scar:1},
  sela:{name:'Sela',species:3,seed:9512,role:'Scienziato di bordo',gender:'f',age:1,style:1},
  jun:{name:'Jun Arka',species:3,seed:9513,role:'Addetto ai sensori',gender:'m',age:0,beard:0,style:1},
  velato:{name:'Il Velato · Fronte delle Specie Libere',species:21,seed:9514,role:'Governatore'}
 });
 const FRONTE=(n,h)=>({name:'Fronte delle Specie Libere',count:n,hull:h,shield:26,power:16,color:'#ff7a3a'});
 const TEO_SQUAD=[{key:'teo',kind:'crew',name:'Teo',sub:'Capitano',seed:9511}];
 const chapters=[
 {title:'Il primo volo',mood:'meraviglia',
  intro:[S('diario','Teo ha dodici anni e da tre giorni non parla d’altro. Oggi lo porto all’hangar.'),
   S('teo','Papà, posso tenere io la cloche? Solo un pochino. Giuro che non tocco i cannoni.'),
   S('sela','Lascialo fare. Tanto lo sappiamo tutti e due da chi ha preso la testa dura.'),
   S('teo','Mamma! Non dirlo così, sembra una cosa brutta.')],
  steps:[{type:'fortress',label:'Porta Teo alla Fortezza della solitudine'},
   {type:'arcade',g:2,label:'Prima lezione di riflessi: fai giocare Teo a Neon Racer (cabinato al piano di sopra)',
    after:[S('teo','Record! Hai visto? Ho battuto il tuo record, vero?'),S('diario','Non era il mio record. Ma da oggi lo è.')]},
   {type:'launch',label:'Decolla con Teo dall’hangar: ascensore della galleria, poi tocca la nave',
    after:[S('teo','Guarda quante stelle… Papà, quando sarò capitano le proteggerò tutte. Tutte quante.')]}],
  outro:[S('sela','Hai visto come ti guarda? Per lui sei un eroe. Stai attento a quello che gli insegni.'),
   S('diario','Lo dice sorridendo. Ma non sta scherzando.')],
  choice:{prompt:'Cosa insegni a Teo stasera?',options:[
   {label:'Che un capitano protegge prima di tutto i più deboli',trait:'compassione',bond:1,reply:[S('teo','Anche quelli cattivi? … Vabbè, ci penso.')]},
   {label:'Che un capitano non ha paura di niente',trait:'coraggio',reply:[S('teo','Io non ho paura di niente! Quasi niente. Del buio un pochino.')]},
   {label:'Che le stelle si rispettano, non si conquistano',trait:'visione',bond:1,reply:[S('teo','Si rispettano… Ok. Me lo scrivo, così non me lo scordo.')]}]},
  reward:{credits:300},
  diary:{compassione:'Teo ha chiesto se bisogna proteggere anche i cattivi. Non ho saputo rispondere subito.',coraggio:'Ha paura del buio. Glielo lascio, il buio: gli insegnerà più di me.',visione:'Ha scritto la frase sulla mano. Domani se la sarà lavata via, ma oggi c’era.'}},
 {title:'L’addestramento',mood:'solaria',
  intro:[S('diario','Quattro anni dopo. Teo ne ha sedici e mi batte a Neon Racer ogni volta. L’addestramento vero comincia oggi.'),
   S('teo','Basta simulatori, papà. Voglio una rotta vera e un nemico vero. Sono pronto.'),
   S('diario','Non lo è. Ma a sedici anni non lo è mai nessuno, e ci siamo passati tutti.')],
  steps:[{type:'point',target:'near',label:'Insegna a Teo la navigazione: raggiungete il punto di prova a {system}'},
   {type:'battle',target:'same',label:'Primo combattimento di Teo: ferma i predoni. Se perdi, la Repubblica manderà una scorta al prossimo tentativo',enemy:{name:'Predoni di confine',count:2,hull:38,shield:7,power:7,color:'#f4927b'},
    after:[S('teo','Si sono arresi! Però quello che sparava ai civili lo avrei finito. Se lo meritava.'),S('diario','Lo dice con una calma che mi gela.')]}],
  outro:[S('teo','Tu dici sempre che la giustizia è lenta. Ma se è lenta, chi la fa nel frattempo?')],
  choice:{prompt:'Cosa gli rispondi?',options:[
   {label:'La legge, anche quando è lenta',trait:'visione',reply:[S('teo','La legge. Certo. E se la legge sbaglia?')]},
   {label:'Noi, ma senza diventare come loro',trait:'compassione',bond:1,reply:[S('teo','Senza diventare come loro. Ok. Ci provo.')]},
   {label:'Chi ha il coraggio di farla',trait:'coraggio',flag:'zeal',reply:[S('teo','Allora la farò io. Sei tu che mi hai insegnato a non avere paura.')]}]},
  reward:{credits:500},
  diary:{compassione:'Ha risparmiato i predoni. Ha detto che ci prova. Mi basta.',coraggio:'Mio figlio vuole fare giustizia da solo. Gli ho dato ragione. Spero di non pentirmene.',visione:'E se la legge sbaglia? Non ho trovato una risposta che non fosse una bugia.'}},
 {title:'Il Fronte',mood:'tensione',
  intro:[S('corvin','Comandante, una colonia di confine è stata attaccata. Sui muri hanno scritto: liberi da ogni cielo.'),
   S('diario','Il Fronte delle Specie Libere. Umani, keth, vesh: gente di dieci razze che odia la Repubblica più di quanto si odi tra loro.'),
   S('velato','Repubblica. Tu ci chiami terroristi. Noi ti chiamiamo padrone. Oggi abbiamo smesso di obbedire.'),
   S('teo','Papà, su quella colonia ci sono dei bambini. Andiamo. Adesso.')],
  steps:[{type:'deliver',good:4,n:4,target:'near',label:'Porta 4 unità di Medicinali alla colonia attaccata: {system}'},
   {type:'aid',label:'Soccorri le navi civili in fuga dal confine (avvicinati a un mercantile o a una pattuglia)',
    after:[S('teo','Una bambina mi ha chiesto se tornano. Le ho detto di no. Le ho mentito, vero?')]}],
  outro:[S('jun','Teo, c’è una cosa che devi sapere. Mio fratello sta col Fronte. Non è un mostro. È solo stanco.'),
   S('teo','Stanco? Hanno bruciato una colonia, Jun!')],
  choice:{prompt:'Come intervieni?',options:[
   {label:'Dici a Teo di ascoltare Jun',trait:'compassione',bond:1,reply:[S('jun','Grazie, comandante. Di solito ascolta solo lei.')]},
   {label:'Dai ragione a Teo',trait:'coraggio',flag:'zeal',reply:[S('teo','Visto? Anche papà lo sa. Non c’è niente da capire.')]},
   {label:'Chiedi a Jun di aiutarvi a capirli',trait:'visione',reply:[S('jun','Posso provarci. Ma se lo scoprono, mi ammazzano.')]}]},
  reward:{credits:800},
  diary:{compassione:'Jun ha un fratello nel Fronte. Anche i terroristi hanno qualcuno che li aspetta a casa.',coraggio:'Ho dato ragione a Teo davanti al suo amico. Jun ha abbassato gli occhi.',visione:'Capire il nemico. Lo dico sempre. Stavolta ho mandato un ragazzo a farlo per me.'}},
 {title:'Jun',mood:'lutto',
  intro:[S('diario','Jun voleva parlare con suo fratello. Gli abbiamo dato una navetta e un canale sicuro. Non è tornato.'),
   S('velato','Il ragazzo era una spia. Lo abbiamo trattato come si trattano le spie. Riferiscilo al tuo cucciolo.'),
   S('teo','Lo hanno ucciso. Jun. Gli avevo prestato la mia giacca, aveva freddo…')],
  steps:[{type:'battle',target:'near',label:'Trova la nave del Fronte che ha preso Jun: {system}',enemy:FRONTE(2,70)},
   {type:'deep',key:'f4_jun',name:'Nave del Fronte',seed:41001,squad:TEO_SQUAD,actLabel:'🔦 Sali a bordo con Teo',label:'Sali a bordo della nave del Fronte con Teo e cercate Jun',
    after:[S('diario','Troviamo la giacca di Teo, piegata su una branda. Dentro c’è un biglietto: mi dispiace, ci ho provato.'),
     S('teo','Da oggi non ci sono più fratelli stanchi. Ci sono solo nemici.')]}],
  outro:[S('sela','Teo non dorme. Sta seduto nell’hangar a guardare la nave. Parlagli tu. Io non ci riesco più.')],
  choice:{prompt:'Cosa fai?',options:[
   {label:'Lo abbracci senza dire niente',trait:'compassione',bond:2,reply:[S('teo','Non è giusto, papà. Niente di tutto questo è giusto.')]},
   {label:'Gli dici che la vendetta non lo riporterà indietro',trait:'visione',bond:1,reply:[S('teo','Lo so. Ma lo sa anche lui, quello che l’ha ucciso?')]},
   {label:'Gli prometti che li troverete',trait:'coraggio',flag:'zeal',reply:[S('teo','Promesso? Allora li troviamo. E poi decido io.')]}]},
  reward:{credits:1000},
  diary:{compassione:'L’ho tenuto stretto finché non ha smesso di tremare. Ha diciassette anni. Ne dimostrava dodici.',coraggio:'Ho promesso a mio figlio una caccia. Gliel’ho promessa con la voce di mio padre.',visione:'La vendetta non riporta indietro nessuno. Lo so. Ma non so se lo sa lui.'}},
 {title:'Capitano',mood:'meraviglia',
  intro:[S('diario','Sei anni. Teo ne ha ventidue e oggi la Repubblica gli affida una nave. La sua.'),
   S('corvin','Capitano Teo, la Repubblica le affida la fregata Aurora. Che serva con onore.'),
   S('teoc','Servirò con giustizia, ammiraglio. L’onore lo lascio a chi può permetterselo.'),
   S('sela','Hai sentito? Ha la tua voce quando fa il serio. E i miei occhi quando sbaglia.')],
  steps:[{type:'point',target:'solar',label:'Accompagna Teo alla cerimonia nella Sede galattica della Repubblica ({system})'},
   {type:'wins',n:2,label:'Prime missioni insieme: vincete {n} battaglie',
    after:[S('teoc','Due navi del Fronte. Nessun prigioniero, stavolta. Non guardarmi così: si sono rifiutati di arrendersi.')]}],
  outro:[S('teoc','Papà… grazie. Per tutto. Lo so che a volte ti faccio paura. A volte la faccio anche a me.')],
  choice:{prompt:'Cosa gli dici?',options:[
   {label:'Che sei fiero di lui',trait:'compassione',bond:1,reply:[S('teoc','Davvero? Ok. Questa me la tengo stretta.')]},
   {label:'Di tenere sempre vivo almeno un prigioniero',trait:'visione',reply:[S('teoc','Un prigioniero parla, un morto no. Va bene, ho capito la lezione.')]},
   {label:'Gli regali la tua vecchia pistola',trait:'coraggio',reply:[S('teoc','La tua pistola… Non la userò mai contro chi non se lo merita.')]}]},
  reward:{credits:1500},
  diary:{compassione:'Gli ho detto che sono fiero di lui. Avrei dovuto dirglielo più spesso.',coraggio:'Gli ho dato la mia pistola. Ha giurato. I giuramenti dei ventenni pesano poco e durano molto.',visione:'Un prigioniero vivo. Speriamo che se lo ricordi quando sarà stanco.'}},
 {title:'Gli ordini ingiusti',mood:'tensione',
  intro:[S('corvin','Capitano Teo, il pianeta rifugio è in mano al Fronte. Ordine della Repubblica: bombardamento orbitale. Completo.'),
   S('teoc','Ammiraglio, là sotto ci sono diecimila profughi. Non sono del Fronte. Sono quelli che il Fronte ha trascinato via.'),
   S('corvin','Sono ordini. Lei non deve capirli, deve eseguirli.'),
   S('teoc','Papà. Tu cosa faresti?')],
  steps:[{type:'system',target:'far',label:'Raggiungi il pianeta rifugio: {system}'},
   {type:'aid',label:'Aiuta Teo a far evacuare i profughi prima del bombardamento (soccorri una nave)'},
   {type:'battle',target:'same',label:'La Repubblica apre il fuoco: difendi le navette dei profughi',enemy:{name:'Squadra punitiva della Repubblica',count:3,hull:90,shield:30,power:16,color:'#9fd0ff'},
    after:[S('teoc','Abbiamo sparato sulla nostra flotta. Ho sparato sulla nostra flotta, papà.'),
     S('corvin','Capitano Teo, è sollevato dal comando. E lei, comandante, ringrazi che sia suo figlio.')]}],
  outro:[S('teoc','Ho salvato diecimila persone e mi trattano come un traditore. Ditemi voi chi sono i cattivi, adesso.')],
  choice:{prompt:'Cosa gli dici?',options:[
   {label:'Hai fatto la cosa giusta',trait:'compassione',bond:1,reply:[S('teoc','Lo so. È questo che mi fa paura: la cosa giusta e la legge non sono più la stessa cosa.')]},
   {label:'Hai disobbedito, e ne pagheremo il prezzo',trait:'visione',reply:[S('teoc','Il prezzo. Sempre il prezzo. Lo paghiamo sempre noi, mai loro.')]},
   {label:'La Repubblica ha sbagliato, non tu',trait:'coraggio',flag:'zeal',reply:[S('teoc','Allora qualcuno dovrà dirglielo. Con qualcosa di più forte di una lettera.')]}]},
  reward:{credits:2000},
  diary:{compassione:'Diecimila vite. Un comando perso. Lo rifarei, e lo rifarebbe anche lui.',coraggio:'La Repubblica ha sbagliato. L’ho detto ad alta voce, davanti a lui. Ora lo pensa anche lui, e più forte.',visione:'Il prezzo lo paghiamo noi. Ha ragione. Non so più cosa insegnargli.'}},
 {title:'Sela',mood:'lutto',
  intro:[S('diario','Torniamo a casa per riposare. Il cielo sopra la Fortezza è nero di fumo.'),
   {...S('sela','Sono qui… sono nell’hangar. Sono entrati dalla scogliera. Teo… dov’è Teo?'),via:'radio'},
   S('velato','Questa è la casa di chi ha sparato sulla flotta della Repubblica e sui nostri. Nessuno è innocente, comandante. Nemmeno tu.')],
  steps:[{type:'battle',target:'home',label:'Difendi la Fortezza dalle navi del Fronte',enemy:FRONTE(3,80)},
   {type:'hangar',label:'Corri nell’hangar da Sela: ascensore della galleria',
    after:[{...S('sela','Non piangere. Non adesso. Teo… stagli vicino. È fatto come te, ma senza il freno.'),pose:'lie'},
     S('diario','La tengo stretta finché smette di parlare. Teo arriva un minuto dopo. Un minuto.')]}],
  outro:[S('teoc','Un minuto. Se tu non avessi voluto riposare… se mi avessi lasciato inseguirli…')],
  choice:{prompt:'Cosa dici a Teo?',options:[
   {label:'Non è colpa di nessuno dei due',trait:'compassione',bond:1,reply:[S('teoc','Non è colpa di nessuno. E allora di chi è? Delle stelle?')]},
   {label:'È colpa del Fronte, e pagheranno',trait:'coraggio',flag:'zeal',reply:[S('teoc','Pagheranno. Tutti. Anche quelli che si nascondono dietro i profughi.')]},
   {label:'Adesso dobbiamo restare uniti',trait:'visione',bond:1,reply:[S('teoc','Uniti. Sì. Ci provo, papà. Te lo giuro che ci provo.')]}]},
  reward:{credits:1500},
  diary:{compassione:'Sela. Scrivo il suo nome e non riesco a scrivere altro.',coraggio:'Pagheranno, ho detto. Teo mi ha guardato come si guarda un ordine.',visione:'Uniti. Siamo rimasti in due. Basterà?'}},
 {title:'Il litigio',mood:'lutto',
  intro:[S('teoc','Ho trovato chi guida il Fronte. Il Velato. So dove si nasconde. Andiamo e finiamo tutto stanotte.'),
   S('diario','Teo, sono informazioni strappate a un prigioniero sotto tortura. Non sappiamo nemmeno se sono vere.'),
   S('teoc','Tortura? Lui ha ucciso la mamma! E tu stai ancora a parlare di regole?'),
   S('teoc','Sai qual è il problema? Che tu sei sempre stato buono. E per colpa dei buoni muoiono le persone come lei.')],
  steps:[{type:'fortress',label:'Torna alla Fortezza: Teo non risponde più'},
   {type:'hangar',label:'Scendi all’hangar con l’ascensore della galleria',
    after:[S('diario','La piazzola è vuota. C’è solo la sua vecchia racchetta da ping pong, e la pistola che gli avevo regalato.'),
     {...S('teoc','Non cercarmi, papà. Vado a fare quello che tu non hai mai avuto il coraggio di fare. Ti voglio bene. Per questo me ne vado.'),via:'msg'}]}],
  outro:[S('ylem','Va dove vanno quelli che hanno perso tutto. In molte versioni non torna. In alcune torna diverso.')],
  choice:{prompt:'Cosa fai?',options:[
   {label:'Lo cercherai ovunque',trait:'compassione',bond:1,reply:[S('ylem','Ovunque è un posto grande. Ma tu sei testardo quanto lui.')]},
   {label:'Lo lasci andare',trait:'visione',reply:[S('ylem','Lasciar andare non vuol dire smettere di amare. Lui lo capirà tardi.')]},
   {label:'Ti prepari alla guerra',trait:'coraggio',reply:[S('ylem','La guerra sta già venendo da te. E ha il suo passo.')]}]},
  reward:{credits:1000},
  diary:{compassione:'Ha lasciato la pistola. Vuol dire che non vuole usarla contro di me. Me lo ripeto ogni sera.',coraggio:'Mio figlio pensa che io sia un vigliacco. Forse un po’ lo sono stato.',visione:'Torna diverso, ha detto Ylem. Purché torni.'}},
 {title:'Navi senza bandiera',mood:'guerra',
  intro:[S('corvin','Comandante, il Fronte è cambiato. Attacchi precisi, rapidi, impossibili da prevedere. Come se li guidasse qualcuno che conosce le nostre rotte.'),
   S('velato','Stai cercando tuo figlio, comandante. Anch’io lo cercavo, una volta. Poi l’ho trovato.')],
  steps:[{type:'wins',n:3,label:'Combatti le navi del Fronte: vinci {n} battaglie'},
   {type:'battle',target:'far',label:'Intercetta la flotta del Fronte a {system}',enemy:FRONTE(4,95)},
   {type:'deep',key:'f4_comando',name:'Ammiraglia del Fronte',seed:41077,hostile:true,squad:[],actLabel:'🔦 Abborda l’ammiraglia',label:'Abborda la nave comando del Fronte',
    after:[S('diario','Nella cabina del comandante c’è una foto. Io, Sela e Teo sulla scogliera. È la stessa foto che ho io. Ma è vecchia di trent’anni.'),
     S('diario','Non può essere. Quella foto l’abbiamo scattata sei anni fa.')]}],
  outro:[S('ylem','Ora cominci a vedere le pieghe. Non tutto quello che arriva dal Fronte arriva da questo mondo.')],
  choice:{prompt:'Cosa pensi?',options:[
   {label:'Che Teo è con loro',trait:'compassione',reply:[S('ylem','Sì. Ma non è lui a guidarli.')]},
   {label:'Che qualcuno gioca con il tempo',trait:'visione',bond:1,reply:[S('ylem','Con il tempo, con le dimensioni. E con te.')]},
   {label:'Che non importa: li fermerai',trait:'coraggio',reply:[S('ylem','Fermarli costerà più di quanto credi.')]}]},
  reward:{credits:2500},
  diary:{compassione:'Teo è con loro. Lo sento come si sente il freddo prima della neve.',coraggio:'Tre navi, un’ammiraglia, una foto. Domani ne affondo altre tre.',visione:'Una foto vecchia di trent’anni. Qualcuno, da qualche parte, ha vissuto la mia vita più a lungo di me.'}},
 {title:'Cinque galassie',mood:'guerra',
  intro:[S('corvin','Comandante, si aprono varchi in tutti i sistemi di confine. Flotte da Andromeda, dal Triangolo, da Vela, da Orione e dal Nexus. Tutte col simbolo del Fronte.'),
   S('velato','Cinque galassie stanche di obbedire, comandante. E altre che non sapete nemmeno che esistano. Stanotte la Repubblica cade.'),
   S('teoc','Papà, sono io. Non rispondere, ascolta. Non è come pensi. Difendi la Cittadella. Ti trovo io.')],
  steps:[{type:'battle',target:'solar',label:'Difendi la Sede galattica della Repubblica dalle flotte delle cinque galassie',enemy:{name:'Armata delle Cinque Galassie',count:5,hull:120,shield:36,power:19,color:'#ff7a3a'}},
   {type:'battle',target:'far',label:'Chiudi il varco di Andromeda e del Triangolo a {system}',enemy:FRONTE(4,110)},
   {type:'wins',n:2,label:'Respingi le flotte di Vela, Orione e Nexus: vinci {n} battaglie',
    after:[S('corvin','La Cittadella regge. Per ora. Ma i varchi non si chiudono: qualcuno li tiene aperti dall’altra parte.')]}],
  outro:[S('teoc','Sono dentro il Fronte da due anni, papà. Il Velato… devi vederlo coi tuoi occhi. Vieni oltre la piega. Ti aspetto.')],
  choice:{prompt:'Come rispondi?',options:[
   {label:'Ci vai da solo',trait:'coraggio',reply:[S('teoc','Lo sapevo. Sei sempre stato così.')]},
   {label:'Chiedi aiuto a Ylem',trait:'visione',reply:[S('ylem','Ti apro io la strada. Ma oltre la piega non posso proteggerti.')]},
   {label:'Gli dici che gli vuoi bene',trait:'compassione',bond:2,reply:[S('teoc','Anch’io, papà. Non scordartelo, qualunque cosa vedrai.')]}]},
  reward:{credits:3500},
  diary:{compassione:'Ha detto «anch’io». Due parole, e ho smesso di avere paura per mezz’ora.',coraggio:'Cinque galassie contro di noi. Ho dormito tre ore. Domani vado oltre la piega.',visione:'Qualcuno tiene aperti i varchi dall’altra parte. Ylem sa chi è. Non me lo dice.'}},
 {title:'Oltre la piega',mood:'mistero',
  intro:[S('ylem','Questa è una delle pieghe. Una versione in cui sei morto il giorno del primo volo, e tuo figlio è cresciuto da solo, con la rabbia per padre.'),
   S('diario','Il cielo è viola. Le stelle sono le stesse, ma nei posti sbagliati.')],
  steps:[{type:'deep',key:'f4_piega',name:'Dimensione Specchio',seed:41313,hostile:true,squad:[],actLabel:'🌀 Attraversa la piega',label:'Attraversa la Dimensione Specchio fino al cuore del Fronte',
   after:[S('velato','Ciao, papà. Quanto tempo.'),
    S('diario','Si toglie la maschera. Ha cinquant’anni, una cicatrice sull’occhio e gli occhi di sua madre. È Teo. Un altro Teo.'),
    S('altrove','Nel mio mondo sei morto quando avevo dodici anni. La mamma non è sopravvissuta alla guerra. Nessuno mi ha insegnato il freno. Così ho costruito il Fronte.'),
    S('altrove','Sono venuto nella tua piega per impedire che lui diventasse come me. E invece gli ho insegnato tutto.'),
    S('teoc','Papà. Vuole distruggere la Repubblica in tutte le dimensioni. Crede che sia l’unico modo per fermare le guerre. E sai qual è la cosa peggiore? A volte gli credo.')]}],
  outro:[S('altrove','Tuo figlio deve scegliere. Non tu. Lui.')],
  choice:{prompt:'Cosa fai davanti all’altro Teo?',options:[
   {label:'Lo abbracci',trait:'compassione',bond:1,reply:[S('altrove','Non… non farlo. Non mi ricordo più come si fa.')]},
   {label:'Dici al tuo Teo che la scelta è sua',trait:'visione',bond:1,reply:[S('teoc','Grazie. È la prima volta che non mi dici cosa fare.')]},
   {label:'Punti la pistola contro l’altro Teo',trait:'coraggio',reply:[S('altrove','La mia vecchia pistola. Me l’hai regalata tu, sai? In un’altra vita.')]}]},
  reward:{credits:3000},
  diary:{compassione:'Ho abbracciato mio figlio a cinquant’anni. Era rigido come un albero morto. Poi, per un istante, no.',coraggio:'Ho puntato una pistola contro mio figlio. Contro uno dei miei figli. Non so più quanti ne ho.',visione:'La scelta è sua. Per la prima volta l’ho detto e l’ho pensato davvero.'}},
 {title:'Padre e figlio',mood:'guerra',
  intro:[S('diario','Torniamo indietro attraverso il varco, inseguiti dalla flotta del Fronte. Sopra la Fortezza ci aspetta l’ultima battaglia.'),
   S('altrove','Tutte le flotte, tutte le galassie, tutte le pieghe. Stanotte finisce. In un modo o nell’altro.')],
  steps:[{type:'launch',label:'Decolla dall’hangar per l’ultima battaglia'},
   {type:'battle',target:'home',label:'Battaglia finale sopra la Fortezza contro l’armata del Fronte',enemy:{name:'Armata del Velato',count:6,hull:130,shield:40,power:21,color:'#ff7a3a'},
    after:[S('teoc','Papà! È qui, sulla tua nave! L’altro me è salito a bordo!'),
     S('altrove','Eccoci. Padre, figlio e figlio. Come in una brutta favola.')]}],
  outro:[S('teoc','Basta. Lasciatemi parlare. Per una volta decido io come finisce.')],
  choice:{prompt:'Cosa farà Teo? Dipende da quanto ti ascolta.',options:[
   {label:'Fidati di lui',trait:'compassione',ending:'ritorno',title:'Il Padre del Capitano',reply:[S('teoc','Mi dispiace per tutto quello che hai perso. Ma io non sono te. Io un padre ce l’ho avuto.'),
    S('diario','Teo spara. Non all’altro sé stesso: al nucleo del varco che lo tiene in vita. L’altro Teo sorride e diventa luce. I varchi si chiudono uno dopo l’altro, in cinque galassie.')]},
   {label:'Lascia che sia lui a prendere il comando',trait:'visione',ending:'trono',title:'Il Padre del Tiranno',reply:[S('teoc','Il Fronte adesso è mio. E anche la Repubblica. Nessuno sparerà più sui profughi. Nessuno sparerà più su niente, se non lo dico io.'),
    S('diario','Le guerre finiscono quella notte. Comincia la pace di mio figlio. Ha il suo sorriso, e a volte mi fa paura.')]},
   {label:'Proteggilo con il tuo corpo',trait:'coraggio',ending:'anello',title:'Il Padre dell’Anello',reply:[S('altrove','No! Non di nuovo!'),
    S('diario','Mi metto davanti a Teo. Lui urla, spara, e il varco esplode trascinandolo dall’altra parte. Lo vedo invecchiare in un istante e cadere in un mondo viola, dove io sono morto.'),
    S('ylem','Adesso capisci. Il Velato non è venuto da un’altra piega. È sempre stato tuo figlio. Questo tuo figlio. E il cerchio si chiude.')]}]},
  reward:{credits:8000},
  diary:{compassione:'Mio figlio ha chiuso cinque galassie con un colpo solo. Poi è venuto a sedersi accanto a me, sulla scogliera.',coraggio:'L’ho perso per salvarlo. Ylem dice che in tutte le versioni torna a salutarmi.',visione:'Mio figlio comanda la galassia. È giusto. È terribile. Forse le due cose sono sempre state una sola.'}}
 ];
 const EPI={
  ritorno_hi:[S('teoc','Ho chiesto di essere degradato, sai? Voglio ricominciare da mozzo. Da te.'),S('diario','Gli dico di no. Gli dico: da capitano. Come avrebbe voluto sua madre.'),S('teoc','Allora domani mi insegni a perdere a ping pong? Mi hanno detto che è un’arte.')],
  ritorno_lo:[S('teoc','Ho salvato tutti. Ma l’ho guardato morire, e aveva la mia faccia. Non so se riuscirò mai più a dormire.'),S('diario','Neanch’io, figlio mio. Ma possiamo restare svegli insieme.')],
  trono:[S('teoc','Vieni a cena alla Cittadella, domenica? Non è un ordine. Be’, tecnicamente lo è.'),S('diario','Ci vado. Ci vado sempre. È mio figlio, anche quando è l’imperatore di cinque galassie.')],
  anello:[S('diario','Ogni tanto, la notte, una nave senza bandiera si ferma davanti alle vetrate. Non spara. Resta lì un minuto, poi se ne va. Un minuto.'),S('ylem','Ti saluta. In tutte le versioni, ti saluta.')]
 };
 window.__figlio={chapters,EPI};
 const isF=()=>state.novel&&state.novel.campaign==='figlio';
 window.novelChaptersFiglio=chapters;
 const _sync=window.novelCampaignSync;window.novelCampaignSync=function(){if(isF()){novelChapters=chapters;return}return _sync&&_sync.apply(this,arguments)};
 const _camp=window.novelCampaign;window.novelCampaign=function(){return isF()?'figlio':_camp.apply(this,arguments)};
 const _cname=window.novelCampaignName;window.novelCampaignName=function(){return isF()?'Il Figlio delle Pieghe':_cname.apply(this,arguments)};
 const _chapNo=novelChapNo;novelChapNo=function(c){return isF()?c+1:_chapNo.apply(this,arguments)};
 window.startFiglio=function(){
  state.gameMode='novel';state.saveMode='figlio';
  state.novel={campaign:'figlio',ch:0,step:0,phase:'intro',traits:{compassione:0,coraggio:0,visione:0},choices:{},diary:[],title:'Padre di Teo',base:{},target:null,battleWon:false,bond:0};
  window.novelCampaignSync();save(0,false);startChapter(0);
 };
 const _sc=startChapter;startChapter=function(){window.novelCampaignSync();return _sc.apply(this,arguments)};
 function inTraining(n){return n?.campaign==='figlio'&&n.ch===1&&n.step===1}
 const resolveTraining=finishBattle;
 finishBattle=function(outcome){
  const n=state.novel,b=battle;
  if(inTraining(n)&&b?.training&&!b.result&&outcome!=='victory'){
   n.trainingLoss=true;n.phase='play';n.battleWon=false;
   toast('Teo e suo padre si ritirano. Una scorta della Repubblica vi raggiungerà al segnale.');
  }
  return resolveTraining.apply(this,arguments);
 };
 const restoreTraining=applySave;
 applySave=function(){
  const result=restoreTraining.apply(this,arguments),n=state.novel;
  if(inTraining(n)&&(n.phase==='play'||n.phase==='scene')){
   if(n.phase==='scene'){n.phase='play';n.battleWon=true}
   if(!n.target?.pos)n.target=novelResolveTarget('near');
   if(!n.battleWon&&(n.retryAt>state.playtime||window.__heroTest.hero().alive===false)){
    n.trainingLoss=true;n.retryAt=0;const h=window.__heroTest.hero();h.alive=true;h.adrift=null;
   }
  }
  return result;
 };
 // legame con Teo (le scelte con «bond»): lo stesso contatore della Storia 3, per campagna
 const _pick=novelPick;
 novelPick=function(i){try{if(isF()){const n=state.novel,o=novelChapters[n.ch]?.choice?.options[i];if(o&&n.phase==='outro')n.bond=(n.bond||0)+(o.bond||0)}}catch(e){}return _pick.apply(this,arguments)};
 const _fin=novelFinishChapter;
 novelFinishChapter=function(option){
  if(!isF())return _fin.apply(this,arguments);
  const n=state.novel;
  if(n.ch>=novelChapters.length-1&&!n.epilogueShown){n.epilogueShown=true;
   const e=option?.ending||n.ending,lines=e==='trono'?EPI.trono:e==='anello'?EPI.anello:((n.bond||0)>=6&&!n.zeal?EPI.ritorno_hi:EPI.ritorno_lo);
   novelScene(lines,()=>_fin.call(this,option),'lutto','Epilogo');return}
  return _fin.apply(this,arguments);
 };
})();
