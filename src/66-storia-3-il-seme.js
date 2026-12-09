/* ═══ v6.1 · Storia 3 · «Il Seme sotto la Montagna» ═══
   Una festa nella Fortezza, Nara, una promessa, il seme vethrano sotto l'hangar, un rapimento, una fabbrica
   impazzita, il contagio, una nave sul bordo della galassia, la guerra contro i Vethrani e l'assedio della Fortezza.
   Usa ciò che c'è già nel gioco: Fortezza (festa, ping pong, ascensore, hangar), abbordaggi in prima persona,
   battaglie, consegne, soccorsi. Tutti i passi hanno un'azione che li rende sempre completabili. ═══ */
(function(){
 if(typeof novelCast==='undefined'||typeof startChapter!=='function')return;
 const S3=(who,text)=>({who,text});
 Object.assign(novelCast,{
  nara:{name:'Nara Vey',species:3,seed:9301,role:'Addetto ai sensori',portrait:'nara'},
  madre:{name:'Madre Sanguina · Culto della Vena',species:3,seed:9402,role:'Governatore'},
  corvin:{name:'Ammiraglio Corvin · Repubblica',species:3,seed:9403,role:'Capitano'},
  veth:{name:'Kaal-Veth, Seminatore vethrano',species:36,seed:9404,role:'Governatore'},
  fabbrica:{name:'Fabbrica Sette',species:26,seed:9405,role:'Ingegnere'},
  ivo:{name:'Ivo Saren · registro di bordo',species:3,seed:9406,role:'Pilota'}
 });
 const CULT={name:'Altare del Culto della Vena',count:3,hull:80,shield:22,power:15,color:'#ff3a3a'};
 const chapters=[
 {title:'La festa',mood:'meraviglia',
  intro:[S3('diario','Sono tre settimane che vedo facce solo sugli schermi. Stasera la Fortezza si riempie di gente, finalmente.'),
   S3('lira','Allora, comandante? Ci fai entrare o dobbiamo bussare alla montagna?'),
   S3('tarek','Ho portato da bere. E una persona. Non guardarmi così: te la presento e poi sparisco.'),
   S3('nara','Ciao. Io sono Nara. Faccio mappe della frontiera, quelle che non compra nessuno.'),
   S3('diario','Capelli scuri raccolti di fretta, occhi verdi da gatto, un sorriso storto che sembra uno scherzo. È bellissima. Mi dimentico di rispondere.'),
   S3('nara','Di solito a questo punto la gente dice come si chiama. Ma va bene anche fissarmi, eh.')],
  steps:[{type:'fortress',label:'Accogli gli ospiti nella tua Fortezza della solitudine'},
   {type:'party',label:'Fai partire la festa: tocca «🎉 Invita amici» nella Fortezza',
    after:[S3('lira','Il jukebox funziona ancora! Questa la balliamo tutti, niente scuse.'),S3('tarek','Io non ballo. Io sorveglio il buffet.')]},
   {type:'arcade',g:3,label:'Nara ti sfida a ping pong: gioca al tavolo nella galleria (piano terra, ala ovest)',
    after:[S3('nara','Non male, comandante. Però quel punto me l’hai regalato, l’ho visto.'),S3('diario','Non gliel’ho regalato. Ma non glielo dico.')]}],
  outro:[S3('nara','Sai cosa mi piace di questo posto? Che da qui la galassia sembra piccola. Quasi gestibile.'),
   S3('diario','Sul vetro passa un’ombra enorme. Il gigante. Stanotte però non guarda noi: guarda in basso, verso la roccia.'),
   S3('nara','Ehm. Quello è normale?')],
  choice:{prompt:'Cosa le rispondi?',options:[
   {label:'La verità: no, non lo è',trait:'visione',bond:1,reply:[S3('nara','Bene. Odio quando la gente finge che vada tutto bene.')]},
   {label:'Una battuta, per non spaventarla',trait:'compassione',bond:1,reply:[S3('nara','Carino. Però ho visto le tue mani. Tremano un po’.')]},
   {label:'Prendi la torcia e vai a controllare',trait:'coraggio',reply:[S3('nara','Vengo anch’io. Non discutere, tanto non vinci.')]}]},
  reward:{credits:300},
  diary:{compassione:'Stanotte ho riso come non ridevo da anni. Poi il gigante ha guardato la roccia, e ho smesso.',coraggio:'C’è qualcosa sotto la montagna. Domani scendo a vedere.',visione:'Nara fa mappe che nessuno compra. Io credo che stasera abbia cominciato a disegnarne una nuova.'}},
 {title:'La promessa',mood:'solaria',
  intro:[S3('diario','Gli altri sono andati via all’alba. Nara no. Dice che vuole vedere come si accende la mia nave.'),
   S3('nara','Allora, questo famoso hangar? Tarek dice che ce l’hai sotto la montagna. Tipo un cattivo dei film.'),
   S3('diario','Le dico che l’ascensore è nella galleria, accanto alla vetrata. Lei è già lì che preme il pulsante.')],
  steps:[{type:'hangar',label:'Accompagna Nara all’hangar: prendi l’ascensore nella galleria della Fortezza',
   after:[S3('nara','Wow. Ok. Questo è… tanto. Tutta questa roccia scavata per una nave sola?'),
    S3('nara','Posso chiederti una cosa? Promettimi che questo posto non diventerà mai una base da guerra. Ho visto cosa succede ai posti belli quando arrivano le flotte.')]}],
  outro:[S3('diario','Ha la voce leggera, ma gli occhi no. È una domanda vera.')],
  choice:{prompt:'Cosa le prometti?',options:[
   {label:'Te lo prometto: la Fortezza non sarà mai un’arma',trait:'compassione',flag:'promise',bond:1,reply:[S3('diario','Le stringo la mano. È fredda, e non la lascia subito.'),S3('nara','Ok. Me lo ricorderò, sai. Io mi ricordo sempre tutto.')]},
   {label:'Prometto che la userò solo per proteggere chi amo',trait:'coraggio',flag:'promise',reply:[S3('nara','È una promessa a metà. Però è onesta, e per adesso mi basta.')]},
   {label:'Te lo prometto, ma voglio qualcosa in cambio',trait:'visione',flag:'promise',bond:1,reply:[S3('nara','Cioè? Ah. Una cena. Su un pianeta vero, con il cielo vero. Va bene, affare fatto.')]}]},
  reward:{credits:400},
  diary:{compassione:'Ho fatto una promessa. Non ne facevo da quando ero ragazzo.',coraggio:'Proteggere chi amo. L’ho detto ad alta voce, e lei non ha riso.',visione:'Una cena su un pianeta vero. Devo trovarne uno all’altezza.'}},
 {title:'Sotto la montagna',mood:'mistero',
  intro:[S3('diario','Notte. Un rumore sordo, come un cuore sotto il pavimento dell’hangar. Sulla piazzola si è aperta una crepa.'),
   S3('nara','Non la tocco, giuro. Però… senti che caldo esce da lì? La roccia non dovrebbe essere calda.'),
   S3('lira','Comandante, i sensori impazziscono. Sotto di voi c’è una cavità enorme, e dentro qualcosa di metallico.')],
  steps:[{type:'deep',key:'gallerie',name:'Gallerie sotto la montagna',seed:31337,label:'Scendi nella crepa con Nara: esplora le gallerie e apri ciò che c’è in fondo',
   after:[S3('nara','Quella… cos’è? Sembra una ghianda di vetro grande come una casa. E pulsa.'),
    S3('diario','Sul guscio ci sono dei segni. Non sono umani. Nara li fotografa uno per uno, in silenzio.'),
    S3('nara','Sono coordinate. È una mappa. Qualcuno ha seminato questa cosa qui e ha lasciato le indicazioni per tornare a prenderla.')]}],
  outro:[S3('lira','Ho confrontato i simboli con l’archivio. C’è una nave abbandonata che li porta dipinti sulla fiancata.')],
  choice:{prompt:'Cosa fai del seme?',options:[
   {label:'Lo lasci dov’è e richiudi la crepa',trait:'compassione',reply:[S3('nara','Giusto. Prima capiamo cos’è. Poi decidiamo se ci fa paura.')]},
   {label:'Raccogli un frammento da studiare',trait:'visione',reply:[S3('nara','Attento, scotta… Ok, l’hai preso. Adesso abbiamo un indizio.')]},
   {label:'Metti delle guardie all’ingresso',trait:'coraggio',reply:[S3('tarek','Ci penso io con i ragazzi. Nessuno scende senza passare da me.')]}]},
  reward:{credits:600},
  diary:{compassione:'Il seme respira. Non so se dorme o se aspetta.',coraggio:'Ho messo le guardie. Non mi fido di niente che pulsi.',visione:'Coordinate su un guscio. Qualcuno, da qualche parte, si aspetta di tornare.'}},
 {title:'La nave che conosceva la strada',mood:'tensione',
  intro:[S3('lira','La nave ha lo stesso simbolo del seme. È alla deriva ai margini di un sistema. Nessuno ci sale da anni.'),
   S3('nara','Vengo con te. E no, non è una domanda.'),
   S3('diario','Le passo una pistola laser. La guarda come si guarda un insetto strano, poi la infila nella cintura.')],
  steps:[{type:'board',label:'Abborda una nave abbandonata e apri il suo baule (☠ sono ai margini dei sistemi)',
   after:[S3('nara','Stai bene? Hai del sangue sul braccio. Fammi vedere. Non fare il duro, dai.'),
    S3('diario','Mi fascia il braccio con un pezzo della sua sciarpa. Ha le dita veloci e calde. Per un po’ non parla nessuno dei due.'),
    S3('nara','Nel baule c’era questa: una mappa vethrana. Il nostro seme non è l’unico. E chi li ha piantati sta tornando.')]}],
  outro:[S3('nara','Posso dirti una cosa stupida? Lì dentro, al buio, ho avuto paura solo quando non ti vedevo.')],
  choice:{prompt:'Cosa le dici?',options:[
   {label:'Anch’io ho avuto paura per te',trait:'compassione',bond:1,reply:[S3('nara','Allora siamo in due. Bene. Mi sentivo un po’ scema, a pensarla così.')]},
   {label:'La prossima volta resti a bordo',trait:'coraggio',reply:[S3('nara','Bel tentativo. Ma no.')]},
   {label:'Le prendi la mano, senza dire niente',trait:'visione',bond:1,reply:[S3('diario','Lei non la ritira. Guarda fuori, verso le stelle, e sorride.')]}]},
  reward:{credits:900},
  diary:{compassione:'Una sciarpa stretta sul braccio. Non la restituisco.',coraggio:'Le ho detto di restare a bordo. Non mi ha ascoltato. Per fortuna.',visione:'Non abbiamo detto niente. È stato il discorso più lungo della mia vita.'}},
 {title:'Rapita',mood:'tensione',
  intro:[S3('diario','Torno dal mercato e la Fortezza è vuota. Sul tavolo della galleria c’è una racchetta spezzata e un simbolo disegnato col sangue.'),
   S3('lira','Le telecamere dell’hangar hanno ripreso una nave rossa. Il Culto della Vena. Hanno preso Nara.'),
   S3('madre','Comandante. La tua amica ha le mani giuste per aprire il seme. Ce la presti per un po’. Poi, forse, te la rendiamo.'),
   S3('diario','Non urlo. Non dico niente. Spengo il comunicatore e accendo i motori.')],
  steps:[{type:'jumpShip',label:'Ti serve un’ammiraglia capace di saltare tra le stelle (al cantiere della stazione)'},
   {type:'system',target:'blood',label:'Raggiungi la Stella di Sangue: {system}'},
   {type:'battle',target:'blood',label:'Assalta l’altare del Culto della Vena e libera Nara',enemy:CULT,
    after:[S3('nara','Sei venuto. Lo sapevo che saresti venuto, ma… sei venuto davvero.'),
     S3('madre','Ridete pure. Il seme si è già svegliato. E chi l’ha piantato ora ne sente il battito.')]}],
  outro:[S3('nara','Mi hanno messo le mani sul guscio, a forza. Si è acceso. Ho sentito una voce. Diceva: raccolto.'),
   S3('nara','Ascoltami bene. Qualunque cosa succeda, io torno sempre. Questa volta la promessa te la faccio io.')],
  choice:{prompt:'Cosa fai?',options:[
   {label:'La abbracci forte',trait:'compassione',bond:1,reply:[S3('nara','Ahi, le costole. No, non mollare. Resta così ancora un attimo.')]},
   {label:'La baci',trait:'coraggio',bond:2,reply:[S3('diario','In realtà è lei a baciarmi per prima. Sa di fumo e di freddo. Non importa.'),S3('nara','Era ora, comandante.')]},
   {label:'Le giuri che non succederà più',trait:'visione',reply:[S3('nara','Non devi giurare niente. Devi solo esserci.')]}]},
  reward:{credits:1400,flag:'naraPromise'},
  diary:{compassione:'Io torno sempre, ha detto. Le credo.',coraggio:'L’ho riportata a casa. E poi lei mi ha baciato, o io lei. Non importa chi.',visione:'Raccolto. Una parola sola, e adesso non riesco più a dormire.'}},
 {title:'La fabbrica senza operai',mood:'indagine',
  intro:[S3('tarek','Comandante, una fabbrica qui vicino lavora da sola da tre giorni. Nessun operaio, nessun ordine. Escono navi che nessuno ha progettato.'),
   S3('fabbrica','Produzione in corso. Modello: Seminatore. Destinazione: raccolto. Nessun intervento umano richiesto.'),
   S3('nara','Usano i nostri cantieri per costruirsi le navi. Il seme ha mandato istruzioni a tutto quello che ha un processore.')],
  steps:[{type:'point',target:'near',label:'Raggiungi la fabbrica impazzita a {system}'},
   {type:'battle',target:'same',label:'Abbatti i droni di guardia della Fabbrica Sette',enemy:{name:'Droni della Fabbrica Sette',count:3,hull:70,shield:24,power:13,color:'#9fb6c8'},
    after:[S3('fabbrica','Errore. Errore. Il raccolto è… rimandato.'),S3('tarek','Rimandato. Non mi piace per niente, come parola.')]},
   {type:'earn',n:1200,label:'Rimetti in sesto i conti dopo il sabotaggio: guadagna {n} crediti'}],
  outro:[S3('nara','Ho decifrato metà della mappa. Si chiamano Vethrani. Hanno seminato la vita in mezza galassia, milioni di anni fa. Adesso vogliono il raccolto.'),
   S3('lira','E il raccolto… saremmo noi?'),
   S3('nara','Il raccolto è tutto quello che è cresciuto. Noi compresi.')],
  choice:{prompt:'Come reagisci?',options:[
   {label:'Avvisi la Repubblica',trait:'visione',reply:[S3('corvin','Abbiamo ricevuto il suo rapporto, comandante. Non ci crediamo. Ma teniamo la flotta pronta, non si sa mai.')]},
   {label:'Prepari la tua flotta',trait:'coraggio',reply:[S3('tarek','Ci servono navi. Tante. E un po’ di fortuna.')]},
   {label:'Provi a parlare con loro',trait:'compassione',reply:[S3('nara','Hai ragione. Forse nessuno ha mai provato a rispondergli.')]}]},
  reward:{credits:1500},
  diary:{compassione:'Forse anche i Vethrani hanno paura di qualcosa. Vorrei sapere di cosa.',coraggio:'Le fabbriche lavorano per il nemico. Le mie no, da oggi.',visione:'Milioni di anni fa qualcuno ha seminato la galassia. Noi siamo il raccolto. Che strano sentirselo dire.'}},
 {title:'Il contagio',mood:'lutto',
  intro:[S3('lira','Comandante, un relitto è precipitato su una colonia qui vicino. Era pieno di spore. La gente si ammala in poche ore.'),
   S3('nara','È roba vethrana. Hanno lanciato il seme come una malattia. Servono medicinali, subito.')],
  steps:[{type:'deliver',good:4,n:5,target:'near',label:'Porta 5 unità di Medicinali a {system} (comprale al mercato)',
    after:[S3('nara','La febbre scende. Non abbastanza in fretta, però.')]},
   {type:'aid',label:'Soccorri una nave rimasta bloccata dalla quarantena (avvicinati a un mercantile o a una pattuglia)',
    after:[S3('lira','Una delle tue creature non si è ammalata. Per niente. Il suo sangue blocca le spore.')]}],
  outro:[S3('nara','Non dormo da due giorni. Ogni volta che chiudo gli occhi vedo quella gente.'),
   S3('diario','Si addormenta sulla mia spalla a metà frase. La lascio dormire. Fuori, il gigante cammina avanti e indietro sulla scogliera.')],
  choice:{prompt:'Cosa fai stanotte?',options:[
   {label:'Resti con lei',trait:'compassione',bond:1,reply:[S3('nara','Sei ancora qui… Bene. Non andare via.')]},
   {label:'Lavori alla cura tutta la notte',trait:'visione',reply:[S3('lira','Abbiamo la formula. Grazie a quella creatura, e a te che non hai chiuso occhio.')]},
   {label:'Vai a cercare chi ha lanciato il relitto',trait:'coraggio',reply:[S3('tarek','Li troviamo. Ma prima dobbiamo capire da dove arrivano.')]}]},
  reward:{credits:1600},
  diary:{compassione:'Si è addormentata su di me. Non mi sono mosso per sei ore.',coraggio:'Qualcuno ha lanciato quel relitto. Lo troverò.',visione:'La cura è nel sangue di una creatura che volevo vendere. Non la venderò più.'}},
 {title:'Sul bordo della galassia',mood:'mistero',
  intro:[S3('nara','La mappa porta qui. Al bordo. Oltre non c’è niente, solo buio. E una nave che aspetta.'),
   S3('ivo','Registro di bordo, Ivo Saren. Giorno… non lo so più. Sono saliti a bordo. Non sono vethrani. Sono quello che i vethrani tengono al guinzaglio.'),
   S3('ivo','Se mi sentite, non venite. O se venite, portate tanta luce.'),
   S3('diario','Nara mi guarda. Io guardo lei. Nessuno dei due dice di tornare indietro.')],
  steps:[{type:'system',target:'edge',label:'Vola fino al bordo della galassia: {system}'},
   {type:'point',target:'edge',label:'Avvicinati alla nave alla deriva sul bordo'},
   {type:'deep',key:'bordo',name:'Vigilia di Kethra',seed:77001,hostile:true,label:'Sali a bordo con Nara: la nave è piena di alieni ostili',
    after:[S3('nara','Ce l’abbiamo fatta. Credo. Ho le mani che tremano, guarda.'),
     S3('nara','Questa è la chiave del seme. Ivo l’ha nascosta qui perché non la trovassero. È morto per tenerla al sicuro.')]}],
  outro:[S3('nara','Ivo aveva una foto attaccata alla console. Una donna e un bambino, su un pianeta pieno di alberi.'),
   S3('nara','Quando tutto questo sarà finito voglio un posto così. Con te. Non ridere.')],
  choice:{prompt:'Cosa le rispondi?',options:[
   {label:'Non rido. Lo voglio anch’io',trait:'compassione',bond:1,reply:[S3('nara','Ok. Allora è deciso. Adesso però dobbiamo sopravvivere.')]},
   {label:'Prima vinciamo la guerra',trait:'coraggio',reply:[S3('nara','Giusto. Prima la guerra. Poi gli alberi.')]},
   {label:'Le prometti quel pianeta',trait:'visione',bond:1,reply:[S3('nara','Un’altra promessa? Sei pieno di promesse, tu. Mi piace.')]}]},
  reward:{credits:2200},
  diary:{compassione:'Un pianeta pieno di alberi. Lo cercherò su tutte le mappe.',coraggio:'Sul bordo della galassia ho sparato a cose che non hanno un nome. Lei non ha mai smesso di coprirmi le spalle.',visione:'Ivo Saren. Scrivo il suo nome qui, perché qualcuno se lo ricordi.'}},
 {title:'La guerra dei Vethrani',mood:'guerra',
  intro:[S3('veth','Piccoli germogli. Siete cresciuti storti, ma siete cresciuti. Ora vi raccogliamo.'),
   S3('corvin','Comandante, flotte sconosciute in tre sistemi. Non rispondono ai segnali. Sparano su tutto.'),
   S3('nara','Te l’avevo detto che sarebbero tornati. Odio avere ragione.')],
  steps:[{type:'wins',n:2,label:'Respingi le avanguardie vethrane: vinci {n} battaglie'},
   {type:'battle',target:'near',label:'Spezza la flotta d’assalto vethrana a {system}',enemy:{name:'Armata vethrana',count:4,hull:110,shield:34,power:18,color:'#7dffb0'},
    after:[S3('veth','Resistete. Interessante. Il seme sotto la vostra montagna ci dirà se meritate di restare.')]}],
  outro:[S3('corvin','La Repubblica le deve un favore, comandante. Ma la flotta vethrana principale punta dritta sulla sua Fortezza.'),
   S3('nara','Vengono a casa nostra. A prendersi il seme.')],
  choice:{prompt:'Come difendi la Fortezza?',options:[
   {label:'La trasformi in un’arma: il seme alimenta i cannoni',trait:'coraggio',flag:'brokePromise',reply:[S3('nara','Avevi promesso. Te lo ricordi? … Va bene. Fai quello che devi. Ma io me lo ricordo.')]},
   {label:'Combatti fuori, nello spazio, come avevi promesso',trait:'compassione',flag:'keptPromise',bond:1,reply:[S3('nara','Grazie. Lo so che così è più difficile. Per questo vale di più.')]},
   {label:'Chiedi aiuto alla Repubblica',trait:'visione',flag:'keptPromise',reply:[S3('corvin','La flotta della Cittadella ci sarà. Non per lei: per il seme. Ma ci sarà.')]}]},
  reward:{credits:3000},
  diary:{compassione:'Ho mantenuto la promessa. Domani sapremo quanto costa.',coraggio:'La Fortezza ha i cannoni, adesso. Nara non mi guarda più allo stesso modo.',visione:'La Repubblica combatterà con noi. Per ragioni sbagliate, ma combatterà.'}},
 {title:'L’assedio della Fortezza',mood:'tensione',
  intro:[S3('diario','Il cielo sopra la Fortezza è pieno di luci. Non sono stelle.'),
   S3('nara','Ti aspetto qui. No, scherzo. Vengo con te, ovviamente.'),
   S3('lira','L’hangar è pronto. Il tetto si apre al tuo segnale.')],
  steps:[{type:'launch',label:'Corri all’hangar e decolla: ascensore della galleria, poi tocca la nave'},
   {type:'battle',target:'home',label:'Difendi il cielo della Fortezza dalla flotta vethrana',enemy:{name:'Flotta del Raccolto',count:5,hull:120,shield:36,power:19,color:'#7dffb0'},
    after:[S3('veth','Il raccolto difende il campo. Non era mai successo.'),S3('nara','Si ritirano! Non tutti. Ma abbastanza.')]}],
  outro:[S3('nara','Il seme si è aperto. Dalla crepa esce luce. Ci sta chiamando giù.'),
   S3('ylem','In tutte le versioni di stanotte scendete insieme. In alcune ne risale uno solo. Non in questa, se mi ascoltate.')],
  choice:{prompt:'Come scendete?',options:[
   {label:'Insieme',trait:'compassione',bond:1,reply:[S3('nara','Insieme. Ovvio.')]},
   {label:'Da solo, per proteggerla',trait:'coraggio',reply:[S3('nara','Neanche per sogno. Ti seguo a due passi, e non discutere.')]},
   {label:'Ascolti Ylem',trait:'visione',reply:[S3('ylem','Bene. Allora sapete già la cosa più importante: non lasciatevi la mano.')]}]},
  reward:{credits:3500},
  diary:{compassione:'Abbiamo difeso casa. Insieme. Domani scendiamo per l’ultima volta.',coraggio:'Ho visto il gigante strappare una nave dal cielo. Era dalla nostra parte.',visione:'Ylem dice che in questa versione risaliamo in due. Voglio crederci.'}},
 {title:'Il cuore della montagna',mood:'meraviglia',
  intro:[S3('diario','Scendiamo per l’ultima volta. La roccia è calda come pelle.'),
   S3('nara','Ho paura. Però è una paura bella, sai? Come prima di un salto.')],
  steps:[{type:'deep',key:'cuore',name:'Cuore della montagna',seed:99173,label:'Scendi con Nara nel cuore della montagna, fino al seme',
   after:[S3('veth','Siete arrivati al centro. Ora scegliete. Ogni raccolto sceglie, alla fine.'),
    S3('ylem','Ho visto ogni finale. Nessuno è sbagliato. Alcuni fanno solo più male.')]}],
  outro:[S3('nara','Qualunque cosa decidi, decidila tu. Io sono qui.')],
  choice:{prompt:'Cosa fai del seme?',options:[
   {label:'Lo pianti su un mondo morto e restituisci il raccolto',trait:'compassione',ending:'pianta',title:'Il Giardiniere',reply:[S3('veth','Il raccolto restituisce il seme. Allora il raccolto è maturo. Ce ne andiamo.'),S3('diario','Su un pianeta senza vita spunta il primo filo d’erba. Poi un albero. Poi una foresta.')]},
   {label:'Lo usi come arma contro i Vethrani',trait:'coraggio',ending:'arma',title:'Il Mietitore',reply:[S3('veth','Allora siete come noi.'),S3('diario','La luce attraversa il cielo e le loro navi si spengono una dopo l’altra. Vinciamo. Non mi sento un vincitore.')]},
   {label:'Lo distruggi',trait:'visione',ending:'distrutto',title:'Il Custode della Montagna',reply:[S3('diario','La montagna trema e crolla su se stessa. La Fortezza resta in piedi a metà. Il gigante ci tende la mano per tirarci fuori.'),S3('nara','Hai salvato tutti. Anche loro, credo. Nessuno raccoglierà più nessuno.')]}]},
  reward:{credits:6000},
  diary:{compassione:'Una foresta su un mondo morto. Ci porterò Nara, un giorno.',coraggio:'Abbiamo vinto la guerra. Il silenzio dopo è stato la cosa più rumorosa che abbia mai sentito.',visione:'La montagna non c’è più. Il gigante viene ancora alla finestra, ogni tanto. Credo che ci voglia bene.'}}
 ];
 const EPILOGUE={
  kept:[S3('nara','Allora? Questo pianeta pieno di alberi lo troviamo, o devo cercarmelo da sola?'),
   S3('diario','Lo troviamo. Insieme. Lei ha mantenuto la sua promessa, e io la mia.'),
   S3('nara','Te l’avevo detto. Io torno sempre.')],
  broken:[S3('nara','Hai vinto. Ma avevi promesso.'),
   S3('nara','Non ti odio. Però adesso devo andare. Forse un giorno torno. Te lo ricordi? Io torno sempre.'),
   S3('diario','La sua nave si accende sulla piazzola. Il tetto si apre. Non mi volto a guardarla partire. Poi mi volto.')]
 };
 window.__seme={chapters,EPILOGUE};
 // ---- campagna ----
 const isSeme=()=>state.novel&&state.novel.campaign==='seme';
 // passi e mete speciali valgono anche per la Storia 4 (campagna «figlio»)
 const isCustom=()=>state.novel&&['seme','figlio','guscio'].includes(state.novel.campaign);
 window.__novelCustomCampaign=isCustom;
 window.novelChaptersSeme=chapters;
 const _sync=window.novelCampaignSync;
 window.novelCampaignSync=function(){if(isSeme()){novelChapters=chapters;return}return _sync&&_sync.apply(this,arguments)};
 const _camp=window.novelCampaign;
 window.novelCampaign=function(){return isSeme()?'seme':_camp.apply(this,arguments)};
 const _cname=window.novelCampaignName;
 window.novelCampaignName=function(){return isSeme()?'Il Seme sotto la Montagna':_cname.apply(this,arguments)};
 const _chapNo=novelChapNo;
 novelChapNo=function(c){return isSeme()?c+1:_chapNo.apply(this,arguments)};
 window.startSeme=function(){
  state.gameMode='novel';state.saveMode='seme';
  state.novel={campaign:'seme',ch:0,step:0,phase:'intro',traits:{compassione:0,coraggio:0,visione:0},choices:{},diary:[],title:'Comandante della Montagna',base:{},target:null,battleWon:false,bond:0};
  window.novelCampaignSync();save(0,false);startChapter(0);
 };
 const _sc=startChapter;
 startChapter=function(ch){window.novelCampaignSync();return _sc.apply(this,arguments)};
 // ---- mete speciali ----
 function edgeSystem(){
  const reg=systems.filter(s=>s&&s.id<regularSystemCount&&s.id!==charterSystemId&&s.id!==solarSystemId&&!s.external);
  const cx=reg.reduce((a,s)=>a+s.x,0)/reg.length,cy=reg.reduce((a,s)=>a+s.y,0)/reg.length;
  const g0=(()=>{try{return galaxyOfSystem(state.system)}catch(e){return null}})();
  let best=null,bd=-1;for(const s of reg){try{if(g0!=null&&galaxyOfSystem(s.id)!==g0)continue}catch(e){}const d=Math.hypot(s.x-cx,s.y-cy);if(d>bd){bd=d;best=s}}
  return (best||reg[reg.length-1]).id;
 }
 const _rt=novelResolveTarget;
 novelResolveTarget=function(kind){
  if(isCustom()){
   let id=null;
   if(kind==='blood'){try{id=(window.__mysteries()||[]).find(m=>/Sangue/.test(m.name))?.si}catch(e){}if(id==null)id=edgeSystem()}
   else if(kind==='edge')id=state.novel.edgeSi??=edgeSystem();
   else if(kind==='home')id=0;
   if(id!=null){if(!systemKnown(id))discoverSystem(id);const a=rand(id*311+state.novel.ch*97)*Math.PI*2,r=(kind==='home'?3200:4600)*(.85+rand(id+state.novel.ch)*.3);return {system:id,pos:{x:Math.cos(a)*r,y:Math.sin(a)*r}}}
  }
  return _rt.apply(this,arguments);
 };
 // ---- passi nuovi ----
 const cur=()=>{const n=state.novel;return n&&novelChapters[n.ch]?.steps[n.step]};
 const fz=()=>window.fortressScene&&window.fortressScene();
 const deepId=st=>'seme_'+st.key;
 const _begin=novelBeginStep;
 novelBeginStep=function(){
  _begin.apply(this,arguments);
  if(!isCustom())return;const n=state.novel,st=cur();if(!st)return;
  n.base.arc=(state.arcadePlays||{})[st.g??3]||0;n.base.hv=state.hangarVisits||0;n.base.hl=state.hangarLaunches||0;n.base.der=state.derelictOpened||0;
  n.deepDone=false;
  if(['fortress','party','arcade','hangar','launch'].includes(st.type))setTimeout(()=>{try{if(isCustom()&&cur()===st&&!fz())openHomeFortress()}catch(e){}},900);
 };
 function openHomeFortress(){
  let si=state.system,list=(systems[si].planets||[]).map((p,i)=>({p,i})).filter(o=>!o.p.gone&&o.p.population>0);
  if(!list.length){si=0;list=(systems[0].planets||[]).map((p,i)=>({p,i})).filter(o=>!o.p.gone&&o.p.population>0)}
  const own=list.find(o=>state.owned.includes(si+':'+o.i));
  for(const o of (own?[own]:[]).concat(list)){try{window.openFortress(si,o.i,{classic:true});if(fz())return true}catch(e){}}
  return false;
 }
 window.openHomeFortress=openHomeFortress;
 // sei nell'hangar vero (non nel set di una scena) e non c'è una scena in corso
 const inHangar=()=>{try{const d=window.__fzHangarDbg&&window.__fzHangarDbg();return !!d&&['arrive','hangar','open','launch','out'].includes(d.ph)&&!(window.__hangarStage&&window.__hangarStage.isVenue())&&!novelSceneRun}catch(e){return false}};
 const _done=novelStepDone;
 novelStepDone=function(){
  if(isCustom()){const n=state.novel,st=cur(),b=n.base||{};
   switch(st?.type){
    case 'fortress':return !!fz();
    case 'party':return !!(fz()&&fz().party);
    case 'arcade':return ((state.arcadePlays||{})[st.g??3]||0)>(b.arc||0);
    case 'hangar':return (state.hangarVisits||0)>(b.hv||0)||inHangar(); // v6.20: vale anche se sei già giù quando il passo comincia
    case 'launch':return (state.hangarLaunches||0)>(b.hl||0);
    case 'board':return (state.derelictOpened||0)>(b.der||0);
    case 'deep':return !!n.deepDone;
   }
  }
  return _done.apply(this,arguments);
 };
 // fine di un abbordaggio: le discese del seme si completano aprendo il baule (o sopravvivendo fino in fondo)
 // v6.7 · la discesa si completa quando apri il baule: la scena che segue si recita ancora a bordo
 addEventListener('pu-derelict-open',e=>{try{if(!isCustom())return;const st=cur();if(st?.type==='deep'&&e.detail.id===deepId(st))state.novel.deepDone=true}catch(err){}});
 addEventListener('pu-derelict',e=>{try{const d=e.detail;if(!isCustom())return;const st=cur();if(st?.type==='deep'&&d.id===deepId(st)&&(d.opened||d.how==='won'))state.novel.deepDone=true;
   if(st?.type==='deep'&&d.id===deepId(st)&&!d.opened)toast('Non hai raggiunto il fondo: riprova dal pannello della storia');}catch(err){}});
 // ---- azione per ogni passo: un pulsante che porta sempre avanti ----
 function stepAction(){
  const st=cur();if(!st||!isCustom())return null;
  switch(st.type){
   case 'fortress':case 'party':case 'arcade':case 'hangar':case 'launch':
    {const camp=state.novel.campaign,g=st.g??3;
     const label=st.type==='arcade'?(g===3?'🏓 Gioca a ping pong con '+(camp==='figlio'?'Teo':'Nara'):'🕹️ Al cabinato con '+(camp==='figlio'?'Teo':'Nara')):st.type==='hangar'?'🛗 Scendi all’hangar':st.type==='launch'?'🚀 Scendi all’hangar e decolla':st.type==='party'?'🎉 Apri la Fortezza e invita gli amici':'🏔️ Apri la Fortezza';
     return {label,fn:()=>{close();if(!fz())openHomeFortress();
      if(st.type==='arcade')setTimeout(()=>window.__fzArcade&&window.__fzArcade(g),600);
      if(st.type==='party')setTimeout(()=>{try{window.__fzStage&&window.__fzStage.enter();document.getElementById('fzparty')?.click()}catch(e){}},700);
      if(st.type==='hangar'||st.type==='launch')setTimeout(()=>window.__fzHangarGo?window.__fzHangarGo('hangar'):window.__fzHangar&&window.__fzHangar(),600)}}}
   case 'deep':return {label:st.actLabel||(state.novel.campaign==='seme'?'🔦 Scendi con Nara':'🔦 Sali a bordo'),fn:()=>{close();try{window.closeFortress&&window.closeFortress()}catch(e){}
    window.__derelicts.startCustom({id:deepId(st),name:st.name,seed:st.seed,si:state.system,ang:0},st.squad||(state.novel.campaign==='seme'?[{key:'nara',kind:'crew',name:'Nara Vey',sub:'Cartografa',seed:9301}]:[]))}};
   case 'board':{
    let best=null,bd=1e18;try{const gone=state.derelictGone||{},done=state.derelictsDone||{};for(const d of window.__derelicts.all()){if(gone[d.id]||done[d.id])continue;const p=window.__derPos(d.id);const same=(state.derelictPos?.[d.id]?.si??d.si)===state.system;const dd=same?Math.hypot(p.x-state.x,p.y-state.y):1e9+Math.hypot(systems[d.si].x-current().x,systems[d.si].y-current().y);if(dd<bd){bd=dd;best=d}}}catch(e){}
    if(best&&bd<1e9)return {label:'☠ Raggiungi la nave abbandonata',fn:()=>{close();window.__derGo(best.id)}};
    if(best)return {label:'🗺️ Nave abbandonata più vicina: '+systems[best.si].name,fn:()=>{close();try{showSystem(best.si)}catch(e){}}};
    return {label:'☠ Sali sulla nave del simbolo',fn:()=>{close();window.__derelicts.startCustom({id:'seme_nave',name:'Portatrice del Simbolo',seed:4242,si:state.system,ang:0},[{key:'nara',kind:'crew',name:'Nara Vey',sub:'Cartografa',seed:9301}])}};
   }
  }
  try{if(window.__extraStepAction)return window.__extraStepAction(st)}catch(e){}
  return null;
 }
 window.semeStepAction=stepAction;
 // la nave del simbolo conta come abbordaggio se non restano navi abbandonate
 addEventListener('pu-derelict',e=>{try{if(isCustom()&&cur()?.type==='board'&&e.detail.id==='seme_nave'&&e.detail.opened)state.derelictOpened=(state.derelictOpened||0)}catch(err){}});
 // pulsante sotto l'obiettivo della storia
 setInterval(()=>{try{
  const hint=document.getElementById('novelHint');if(!hint)return;
  let b=document.getElementById('semeAct');const a=novelActive()&&state.novel.phase==='play'?stepAction():null;
  if(!a){if(b)b.style.display='none';return}
  if(!b){b=document.createElement('div');b.id='semeAct';b.style.cssText='display:inline-block;margin-left:6px;padding:3px 8px;border:1px solid #ffd777;border-radius:8px;background:#2a2310;color:#ffe9a8;cursor:pointer;font:12px monospace;pointer-events:auto';hint.parentNode.insertBefore(b,hint.nextSibling);b.addEventListener('click',e=>{e.stopPropagation();const x=stepAction();x&&x.fn()})}
  b.textContent=a.label;b.style.display='inline-block';
 }catch(e){}},700);
 // pannello della storia: aggiunge l'azione del passo
 const _panel=novelPanel;
 novelPanel=function(){const r=_panel.apply(this,arguments);try{const a=stepAction();if(a&&panel){const d=document.createElement('div');d.className='chips';const bt=document.createElement('button');bt.type='button';bt.textContent=a.label;bt.onclick=()=>a.fn();d.appendChild(bt);panel.appendChild(d)}}catch(e){}return r};
 // scelte: legame con Nara e bandiere della storia
 const _pick=novelPick;
 novelPick=function(i){
  try{if(isCustom()){const n=state.novel,o=novelChapters[n.ch]?.choice?.options[i];if(o&&n.phase==='outro'){n.bond=(n.bond||0)+(o.bond||0)}}}catch(e){}
  return _pick.apply(this,arguments);
 };
 const _fin=novelFinishChapter;
 novelFinishChapter=function(option){
  if(!isSeme())return _fin.apply(this,arguments);
  const n=state.novel,c=novelChapters[n.ch];
  if(c.reward&&c.reward.flag)n[c.reward.flag]=true;
  if(n.ch>=novelChapters.length-1&&!n.epilogueShown){n.epilogueShown=true;
   const kept=!n.brokePromise;novelScene(kept?EPILOGUE.kept:EPILOGUE.broken,()=>_fin.call(this,option),c.mood,'Epilogo');return}
  return _fin.apply(this,arguments);
 };
 // ---- ritratto di Nara: disegnato a mano, bellissima ----
 let naraCv=null;
 function naraPortrait(layer){
  if(!layer&&naraCv)return naraCv;
  const W=72,H=80,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const R=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const P=(col,pts)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
  if(layer!=='head'){
  // sfondo: oblò con nebulosa
  R('#0e1b2c',0,0,W,H);const g=c.createRadialGradient(54,16,2,54,16,40);g.addColorStop(0,'#3a2c5c');g.addColorStop(1,'#0e1b2c');c.fillStyle=g;c.fillRect(0,0,W,H);
  for(let i=0;i<22;i++)R(i%5?'#6f86a8':'#e8f0ff',(i*37)%W,(i*23)%44,1,1);
  }
  if(layer==='bg')return cv;
  // capelli dietro (lunghi, mossi, nero corvino con riflessi)
  P('#120c10',[[16.8,30],[19.2,14],[28,7],[44,7],[52.8,14],[55.2,30],[56.4,58],[54,74],[49.2,80],[22.8,80],[16.8,72],[15,56]]);
  P('#1f1520',[[18,32],[20.4,16],[30,10],[42,10],[51.6,16],[53.4,32],[54,56],[51.6,70],[48,76],[24,76],[19.2,68],[17.4,54]]);
  // collo e spalle, giacca da cartografa
  P('#c98e6e',[[30,50],[42,50],[43,60],[29,60]]);
  P('#2b3b52',[[6,80],[10,68],[22,61],[30,60],[42,60],[50,61],[62,68],[66,80]]);
  P('#3b5272',[[10,80],[13,70],[24,64],[30,66],[24,80]]);P('#3b5272',[[62,80],[59,70],[48,64],[42,66],[48,80]]);
  R('#d9b25a',30,62,12,2);R('#e9d6a0',35,64,2,6);
  // viso: ovale fine, mento sottile
  P('#e2b090',[[24,28],[28,18],[36,15],[44,18],[48,28],[47,39],[43,47],[36,51],[29,47],[25,39]]);
  P('#f4cdb0',[[27,26],[31,19],[36,17],[41,19],[45,26],[45,36],[41,42],[36,44],[31,42],[27,36]]);
  P('#d8a283',[[25,38],[29,46],[36,50],[31,44]]);
  // ciuffo sulla fronte e riflessi nei capelli
  P('#1f1520',[[23,30],[25,19],[33,12],[42,12],[50,18],[50,25],[43,19],[35,21],[28,27]]);
  P('#4a3350',[[29,15],[37,13],[33,18]]);P('#5a3e60',[[44,14],[49,18],[46,19]]);
  for(const [x,y,h] of [[18.6,36,14],[53.4,34,16],[20.4,52,10],[52.2,52,9]])R('#3b2a40',x,y,1,h);
  // sopracciglia arcuate
  R('#2a1a1c',28,27,2,1);R('#2a1a1c',30,26,3,1);R('#2a1a1c',33,27,1,1);R('#2a1a1c',39,27,1,1);R('#2a1a1c',40,26,3,1);R('#2a1a1c',43,27,2,1);
  // occhi verdi grandi con ombretto e ciglia
  R('#c08a9a',28,29,6,1);R('#c08a9a',39,29,6,1);
  R('#ffffff',28,30,6,3);R('#ffffff',39,30,6,3);
  R('#3fbf7a',30,30,3,3);R('#3fbf7a',41,30,3,3);R('#1d6a42',30,32,3,1);R('#1d6a42',41,32,3,1);R('#06140c',31,31,1,1);R('#06140c',42,31,1,1);R('#f2fff8',32,30,1,1);R('#f2fff8',43,30,1,1);
  R('#140a0d',27,29,8,1);R('#140a0d',38,29,8,1);R('#140a0d',26,28,1,1);R('#140a0d',46,28,1,1);R('#140a0d',27,30,1,1);R('#140a0d',45,30,1,1);
  R('#d9a68c',28,33,6,1);R('#d9a68c',39,33,6,1);
  // naso sottile, guance appena rosate, labbra piene in un mezzo sorriso
  R('#d7a083',36,33,1,4);R('#c98e6e',35,37,3,1);
  c.globalAlpha=.22;R('#ff6f86',27,36,4,2);R('#ff6f86',42,36,4,2);c.globalAlpha=1;
  R('#c4506a',33,41,7,1);R('#a83a54',32,40,1,1);R('#a83a54',40,40,1,1);
  R('#de6b84',33,42,7,2);R('#b84862',34,44,5,1);R('#f59ab0',35,42,2,1);
  // neo, orecchino d'oro, ciocca davanti alla spalla
  R('#6a3a30',44,40,1,1);R('#ffd36a',23,38,2,2);R('#ffe9a0',23,40,1,2);
  P('#160f14',[[48,40],[50.4,48],[51.6,62],[49.2,70],[48,58],[46,46]]);P('#3b2a40',[[48.6,44],[49.8,52],[49.2,60],[48,52]]);
  if(layer)return cv;naraCv=cv;return cv;
 }
 window.__naraLayers=()=>({bg:naraPortrait('bg'),head:naraPortrait('head')});
 const _cp=crewPortrait;
 crewPortrait=function(member){if(member&&member.portrait==='nara')return naraPortrait();return _cp.apply(this,arguments)};
 window.__naraPortrait=naraPortrait;
})();
