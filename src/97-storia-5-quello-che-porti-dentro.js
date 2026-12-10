/* ═══ v6.41 · Storia 5 · «Quello che porti dentro» ═══
   Tre anni fa, in una battaglia coi pirati, la tua nave ha ucciso una matrioska (src/81: il figlio cresce attorno al
   genitore e lo porta dentro, vivo, con tutti gli antenati). Ne hai appeso il modellino in galleria, senza nome.
   Ora la sua carcassa canta: dentro c'è l'ultima della stirpe, un guscio vuoto. La allevi tu, senza dirle chi sei,
   dalla piscina sotto la montagna alla Fossa di Vetro (Madama Sale, Pietra Viva, Sordino il cantore in gabbia),
   attraverso le cinque leghe del Campionato dei Leviatani (src/93), la Linea Zero, i Vhel'Nur e l'Abisso che sogna,
   fino alla finale contro il Fondatore. Finali: verità, libertà, silenzio. Voci: Qwen3-TTS 1.7B VoiceDesign (src/98).
   Passi nuovi: pool, void, room, pay, match, train, abyss (più quelli di src/66: fortress, deep). */
(function(){
 if(typeof novelCast==='undefined'||typeof startChapter!=='function'||!window.__seme)return;
 const S=(who,text)=>({who,text});
 Object.assign(novelCast,{
  sale:{name:'Madama Sale · la Fossa di Vetro',species:3,seed:9701,role:'Governatore',gender:'f',age:2,style:4},
  pietra:{name:'Pietra Viva · leviatano geode, campione della Fossa',species:26,seed:9702,role:'Capitano'},
  sordino:{name:'Sordino · cantore in gabbia, interprete della Fossa',species:58,seed:9703,role:'Scienziato di bordo'},
  ossame:{name:'Ossame dei Vhel’Nur',species:21,seed:9704,role:'Governatore'},
  corvo:{name:'Radio Corvo',species:3,seed:9705,role:'Addetto ai sensori',gender:'m',age:2,beard:2,glasses:3},
  cronista:{name:'Il cronista delle leghe',species:3,seed:9706,role:'Pilota',gender:'m',age:1,beard:3},
  orsat:{name:'Ilda Orsat · allevamento Orsat',species:3,seed:9707,role:'Pilota',gender:'f',age:0,style:2},
  piccola:{name:'La piccola · la matrioska orfana',species:7,seed:9708,role:'Pilota'},
  coro:{name:'Il Fondatore · matrioska dei Vhel’Nur, duecento voci',species:21,seed:9709,role:'Governatore'}
 });
 // v6.44: chi compare per la prima volta si presenta (chi è, cosa fa, perché conta)
 const WHO={
  ylem:'Prima che cominci: sono Ylem, l’intelligenza di bordo della tua nave. Ricordo tutto quello che i sensori hanno visto. Anche quello che preferiresti dimenticare.',
  sale:'Ci presentiamo: Madama Sale. La Fossa di Vetro, l’arena clandestina dei leviatani, è mia. Le scommesse, i combattenti e le voci che girano là sotto passano tutti da me.',
  sordino:'Sono Sordino, un cantore: un leviatano piccolo, di quelli che imparano le lingue. Madama Sale mi tiene in gabbia nella Fossa perché traduca i grandi. Quello che dicono loro, lo dico io.',
  pietra:'Io sono Pietra Viva. Un geode: un leviatano di roccia, vecchio come una luna. Sono il campione della Fossa di Vetro e combatto per Madama Sale. Non parlo la tua lingua: Sordino presta la voce ai miei pensieri.',
  ossame:'Sono Ossame, dei Vhel’Nur: il popolo nato dai leviatani, che vola su navi vive. Custodisco le ossa dei nostri morti, e le loro voci.',
  cronista:'Per chi non mi conosce: sono il cronista delle leghe, la voce del Campionato dei Leviatani. Cinque leghe, cinque coppe, e io le racconto tutte da quarant’anni.',
  orsat:'Ilda Orsat. Gli Orsat allevano leviatani da combattimento, e io sono la terza generazione: le mie serpi vincono le leghe da prima che tu nascessi.',
  coro:'Siamo il Fondatore: la prima matrioska dei Vhel’Nur, e tutti quelli che ha portato dentro. Duecento voci in un solo guscio. I Vhel’Nur ci chiamano padre.'};
 function introduce(lines){const n=state.novel;if(!n||!Array.isArray(lines))return lines;const met=n.met??=[];let out=null;
  lines.forEach((l,i)=>{const w=l&&l.who;if(!w||!WHO[w]||met.includes(w)){if(out)out.push(l);return}met.push(w);out=out||lines.slice(0,i);out.push({who:w,text:WHO[w],intro:1},l)});return out||lines}
 // v6.46: chi è un leviatano parla col proprio volto di leviatano (non col ritratto di una razza aliena)
 Object.assign(novelCast.pietra,{lev:'geode'});Object.assign(novelCast.sordino,{lev:'cantore'});Object.assign(novelCast.piccola,{lev:'matrioska',levAge:1});Object.assign(novelCast.coro,{lev:'matrioska',levBig:1});
 function levFace(c,m,W,H,t,talk){const L=window.__levDraw,sp=L&&L.SP[m.lev];c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
  const glow=sp?sp.glow:'#9fe0ff',g=c.createRadialGradient(W*.62,H*.5,0,W*.62,H*.5,W*.9);g.addColorStop(0,'#14202e');g.addColorStop(1,'#03060c');c.fillStyle=g;c.fillRect(0,0,W,H);
  for(let i=0;i<14;i++){const x=(i*53.7+t*6*(1+i%3))%W,y=(i*37.3)%H;c.fillStyle='rgba(200,225,255,'+(.15+.15*Math.sin(t*2+i)).toFixed(2)+')';c.fillRect(W-x,y,1.5,1.5)}
  if(!sp)return;const k=talk?1.6+.9*Math.abs(Math.sin(t*9)):1.2+.25*Math.sin(t*1.5),nod=talk?Math.sin(t*7)*.06:Math.sin(t*.8)*.04;
  const s=W*(m.levBig?.34:m.levAge?.28:.32);
  try{L.drawBeast(c,W*.8+Math.sin(t*.9)*W*.02,H*.5+Math.sin(t*1.3)*H*.02,nod,s,sp,t*1.3,false,1,k)}catch(e){}
  c.strokeStyle='rgba('+[1,3,5].map(i=>parseInt(glow.slice(i,i+2),16)).join(',')+',.5)';c.lineWidth=2;c.strokeRect(1,1,W-2,H-2)}
 const LEVW=144,LEVH=160,levURL=new Map();
 const _cpL=crewPortrait;crewPortrait=function(m){if(m&&m.lev){let u=levURL.get(m.lev+(m.levAge||'')+(m.levBig||''));if(!u){const cv=document.createElement('canvas');cv.width=LEVW;cv.height=LEVH;levFace(cv.getContext('2d'),m,LEVW,LEVH,1,false);u=cv.toDataURL();levURL.set(m.lev+(m.levAge||'')+(m.levBig||''),u)}return u}return _cpL.apply(this,arguments)};
 const _ta=talkingAvatar;talkingAvatar=function(img,m,crew,cls,dw){if(m&&m.lev){const w=dw||64,id=Object.keys(novelCast).find(k=>novelCast[k]===m)||'';
   return '<span class="voice-avatar lev-av '+(cls||'')+'" style="display:inline-block;width:'+w+'px;height:'+Math.round(w*LEVH/LEVW)+'px"><canvas class="lev-face" data-who="'+id+'" width="'+LEVW+'" height="'+LEVH+'" style="width:100%;height:100%;border-radius:8px;display:block"></canvas></span>'}
  return _ta.apply(this,arguments)};
 // il fumetto della voce: niente nome di razza aliena né versi sintetici di quella razza; al loro posto il verso del leviatano
 const _vb=voiceBroadcast;voiceBroadcast=function(m,msg){const r=_vb.apply(this,arguments);try{if(m&&m.lev){const b=document.querySelector('#voiceBroadcast b');if(b)b.textContent=m.name;
   const now=performance.now();if(!m._callT||now-m._callT>6000){m._callT=now;window.__levCall&&window.__levCall(m.lev,.22,m.levAge?30:m.levBig?900:300)}}}catch(e){}return r};
 if(typeof speciesNoiseVoice==='function'){const _nv=speciesNoiseVoice;speciesNoiseVoice=function(m){return m&&m.lev?null:_nv.apply(this,arguments)}}
 setInterval(()=>{const L=document.querySelectorAll('canvas.lev-face');if(!L.length)return;const t=performance.now()/1000;
  for(const cv of L){if(!cv.isConnected||!cv.offsetParent)continue;const m=novelCast[cv.dataset.who];if(!m)continue;if(!cv.dataset.t0)cv.dataset.t0=t;
   const box=cv.closest('.rg-box'),txt=box?(box.querySelector('.rg-tx div:not(.rg-where)')||{}).textContent||'':'',talk=t-cv.dataset.t0<Math.min(9,1.2+txt.length/16);
   levFace(cv.getContext('2d'),m,LEVW,LEVH,t,talk)}},66);
 const BALENIERI={name:'Lancia dei balenieri',count:1,hull:34,shield:6,power:5,color:'#c9a36a'};
 const chapters=[
 {title:'Una carcassa che canta',mood:'mistero',radio:'Ai margini di un sistema una carcassa di leviatano canta da sola da tre notti. I balenieri girano al largo.',
  intro:[S('corvo','Qui Radio Corvo, la stazione che non ascolta nessuno. Ai margini del vostro sistema c’è una carcassa di leviatano che da tre notti canta. Da sola. I balenieri girano al largo. Io, al posto vostro, farei lo stesso.'),
   S('diario','Spengo la radio. Tre anni. Il numero mi resta in bocca come un sasso.'),
   S('ylem','Comandante, il micio è seduto in galleria da un’ora. Fissa la parete dei trofei. Uno in particolare.')],
  steps:[{type:'fortress',label:'Apri la Fortezza: Micu ti aspetta in galleria, sotto la parete dei trofei',
    after:[S('diario','È il modellino senza nome. L’ho appeso io, tre anni fa, la sera dopo la battaglia. Poi ho smesso di guardarlo.'),S('ylem','Il micio non ha smesso.')]},
   {type:'point',target:'same',label:'Raggiungi la carcassa che canta, ai margini del sistema',
    after:[S('diario','È enorme anche da morta. Sotto la pelle trasparente si vedono delle forme, una dentro l’altra, come bambole.'),
     S('ylem','Matrioska. Ogni generazione cresce attorno a quella di prima e la porta dentro, viva. Questa ne conteneva decine.')]},
   {type:'deep',key:'carcassa',name:'Carcassa della matrioska',seed:9710,actLabel:'🧑‍🚀 Esci in tuta sulla carcassa',label:'Esci in passeggiata sulla carcassa e trova chi sta cantando (il cuore, nel cranio)',
    after:[S('diario','In fondo, dove dovrebbe esserci il cuore, c’è un guscio grande come una scialuppa. È vivo. È vuoto. E canta.'),
     S('ylem','Nella parete c’è anche un arpione. Il numero di serie è della nostra nave. Comandante, l’abbiamo uccisa noi.'),
     S('diario','Lo so, Ylem. Me lo ricordo ogni notte.')]}],
  outro:[S('diario','Tre anni fa. Una battaglia coi pirati, un leviatano che attraversa il campo, i colpi che lo fanno infuriare. Ho dato un ordine solo: fuoco su tutto.'),
   S('ylem','Non hai ucciso un animale. Hai ucciso una stirpe intera, una dentro l’altra. Tranne l’ultima. Quella che doveva crescere attorno a tutte le altre.'),
   S('diario','Il guscio mi si appoggia contro lo scafo. Non sa chi sono. Per ora.')],
  choice:{prompt:'La piccola matrioska ha bisogno di un nome',options:[
   {label:'Briciola',trait:'compassione',bond:1,petName:'Briciola',reply:[S('diario','Briciola. Perché è quello che resta di tutto.')]},
   {label:'Guscio',trait:'visione',petName:'Guscio',reply:[S('ylem','Un nome onesto. Speriamo che un giorno non lo sia più.')]},
   {label:'Nessun nome, come il trofeo',trait:'coraggio',petName:'Senza Nome',reply:[S('diario','Non ho il diritto di darle un nome. Glielo darà qualcun altro, se vorrà.')]}]}},

 {title:'Il posto vuoto',mood:'lutto',
  intro:[S('ylem','Non mangia. Le matrioske mangiano quello che mangia la madre, da dentro la madre. Lei una madre non ce l’ha più.'),
   S('diario','Ha freddo. Lo sento dal suono: il canto si fa sempre più basso.'),
   S('ylem','Sotto la montagna c’è acqua calda. Una vasca non è un oceano, ma è meglio del vuoto.')],
  steps:[{type:'pool',label:'Porta la piccola nella piscina sotto la montagna (ascensore della galleria, piano −6)',
    after:[S('diario','Si è infilata in acqua come un sasso caldo. Micu ha fatto il giro della vasca tre volte, poi è saltato dentro il guscio, nel posto dove doveva esserci sua madre.'),
     S('diario','Dorme lì. Lei non si muove, per non svegliarlo.')]},
   {type:'point',target:'fossa',label:'Cerca ambra di matrioska alla Fossa di Vetro: {system}',
    after:[S('sale','Ambra di matrioska. Ne ho un barattolo solo, comandante, e costa quanto un incrociatore usato. Sai perché?'),
     S('sale','Perché l’ho comprata dagli sciacalli che hanno spolpato una matrioska tre anni fa. Una bella bestia. Qualcuno le ha fatto un buco così, proprio sotto il cuore.')]},
   {type:'pay',n:1200,label:'Compra l’ambra da Madama Sale ({n} cr)',
    after:[S('diario','Il cibo glielo do io. Ed è sua madre.')]}],
  outro:[S('ylem','Ha mangiato. Il canto è risalito di un’ottava.'),
   S('diario','Ogni boccone che le do è un pezzo di quello che le ho tolto. Non so se si chiami nutrire o restituire.'),
   S('sale','Torna quando vuoi, comandante. Ho l’impressione che noi due abbiamo molte cose in comune.')],
  choice:{prompt:'Madama Sale sa qualcosa',options:[
   {label:'Tornerai a pagarla, finché serve',trait:'compassione',bond:1,reply:[S('diario','Il prezzo lo decide lei. Il debito lo decido io.')]},
   {label:'Cerca gli sciacalli che le hanno venduto l’ambra',trait:'coraggio',reply:[S('ylem','Li ho trovati. Sono già morti, l’anno scorso, sotto un leviatano. Non stupirti se l’universo tiene i conti meglio di noi.')]},
   {label:'Chiedi a Ylem di cancellare il registro della battaglia',trait:'visione',flag:'erase',reply:[S('ylem','Non lo farò. Un giorno lei vorrà sapere, e io non sarò quello che le ha mentito.')]}]}},

 {title:'Pietra Viva',mood:'meraviglia',grow:45,
  intro:[S('sordino','Il grande vuole conoscerla. Io traduco. Mi chiamano Sordino, perché canto sottovoce: in gabbia è meglio.'),
   S('pietra','Seicento anni combatto dentro la testa di mia madre. Questa Fossa è il suo cranio. Conosco l’odore di un figlio senza madre.'),
   S('pietra','Lei ha anche un altro odore, addosso. Il tuo.')],
  steps:[{type:'point',target:'fossa',label:'Porta la piccola alla Fossa di Vetro: Pietra Viva vuole vederla ({system})',
    after:[S('sordino','Dice: una matrioska vuota non è malata. È soltanto aperta. Bisogna stare attenti a cosa ci entra.')]},
   {type:'void',label:'Scendi nella Sala del vuoto (ascensore, piano −9): falla nuotare per la prima volta nello spazio aperto',
    after:[S('diario','Sotto il pavimento di vetro passa e ripassa, sempre più veloce. Poi si ferma proprio sotto di me e mi guarda. Mi sdraio sul vetro. Restiamo così finché fa giorno.'),
     S('diario','Per la prima volta canta una nota che non è triste.')]}],
  outro:[S('pietra','Nelle nostre arene nessuno muore. Chi cede, si ritira. È l’unica legge che ho scritto io. Insegnale a mordere per far finire, non per far male.'),
   S('diario','Annuisco. Non dico a una creatura di seicento anni che io ho fatto il contrario.'),
   S('ylem','Passano due stagioni. La piccola non entra più nella vasca. Micu dorme ancora dentro di lei, ma adesso ci stanno larghi.')],
  choice:{prompt:'Come la allenerai?',options:[
   {label:'Come dice Pietra Viva: mordere per far finire',trait:'compassione',bond:1,reply:[S('pietra','Bene. Allora un giorno potrà battere anche me.')]},
   {label:'Per vincere: il mondo non fa sconti',trait:'coraggio',reply:[S('sordino','Il grande dice che lo sapeva. Dice che hai gli occhi dei balenieri.')]},
   {label:'Lasciale scegliere come combattere',trait:'visione',bond:1,reply:[S('diario','Si avvicina al bersaglio, lo annusa e gli gira intorno finché quello non si arrende da solo. Chissà da chi ha preso.')]}]}},

 {title:'Coppa delle Lune',mood:'tensione',
  intro:[S('cronista','Benvenuti alla Coppa delle Lune! Stasera debutta una matrioska. Una matrioska vuota, signore e signori! Non ha antenati da chiamare, non ha voci da usare. Ha solo il coraggio. O la fame.'),
   S('orsat','Ilda Orsat, allevamento Orsat, tre generazioni di serpi. La tua bestia è carina, comandante. Sembra un vaso.'),
   S('diario','La tribuna ride. La piccola si stringe contro la mia nave. Le parlo come si parla a un bambino prima di un esame.')],
  steps:[{type:'point',target:'champ0',label:'Raggiungi l’arena della Coppa delle Lune: {system}'},
   {type:'match',lg:0,target:'champ0',opp:{name:'Vedova d’Orsat',owner:'Allevamento Orsat',k:'serpe',age:70,tb:-.07},label:'Fai combattere la piccola contro la serpe degli Orsat',
    after:[S('cronista','Si ritira la serpe! La vuota vince il suo primo incontro! E guardate: invece di mordere ancora, le gira intorno e le canta qualcosa.'),
     S('orsat','Ha cantato alla mia serpe. Ma che razza di bestia hai allevato?')]}],
  outro:[S('corvo','Radio Corvo, notizie dalla Coppa delle Lune. Una matrioska vuota ha vinto. Nessuno sa chi fosse sua madre. Io qualche idea ce l’avrei. Buonanotte.'),
   S('diario','Spengo la radio di nuovo. Questa volta mi tremano le mani.')],
  choice:{prompt:'Dopo la vittoria',options:[
   {label:'Festeggia con lei e con Micu',trait:'compassione',bond:1,reply:[S('diario','Micu non approva lo spazio aperto. Approva lei. Resta sul davanzale della vetrata a fare da arbitro.')]},
   {label:'Chiama Radio Corvo e chiedi cosa sa',trait:'coraggio',reply:[S('corvo','So che tre anni fa una nave ha sparato a una matrioska. So il nome della nave. Non lo dico. Non ancora. Mi piace aspettare.')]},
   {label:'Torna da Pietra Viva a raccontarglielo',trait:'visione',reply:[S('pietra','Ha cantato all’avversaria. Nessuno l’aveva mai fatto, qui dentro. Forse sta riempiendo il vuoto con le cose giuste.')]}]}},

 {title:'Le voci che non ha',mood:'mistero',radio:'Una matrioska senza antenati imita le voci che sente sulla radio di bordo. Qualcuno giura di averla sentita miagolare.',
  intro:[S('ylem','Le matrioske adulte parlano alla radio con tante voci: quelle degli antenati che portano dentro. Lei ne cerca. E le prende dove le trova.'),
   S('piccola','Miao.'),
   S('diario','Ha imparato il verso di Micu. Poi il rumore della porta dell’hangar. Poi la mia risata. Me la rimanda sulla radio di bordo, più lenta e più dolce di com’è.')],
  steps:[{type:'point',target:'vhel',label:'Le navi biologiche dei Vhel’Nur hanno sentito la sua voce: raggiungile a {system}',
    after:[S('ossame','Io sono Ossame. Il mio popolo discende da una matrioska che, invece di inghiottire sua madre, la lasciò andare. Questa è la prima vuota da mille anni.'),
     S('ossame','E tu, uomo, hai addosso l’odore della madre. Lo sentiamo da qui.')]},
   {type:'aid',label:'Ossame vuole vedere se sai anche riempire: soccorri una nave in difficoltà',
    after:[S('ossame','Bene. Sai ancora riempire, oltre che svuotare.')]}],
  outro:[S('ossame','Prima che diventi adulta, portala all’Abisso che sogna. Là dormono i sogni di tutti i leviatani. Anche quello di sua madre.'),
   S('sale','Comandante. Al Trofeo del Filo io scommetto contro la tua bestia, e tu la fai perdere. Ti pago bene. E quello che so sull’ambra resta in fondo al barattolo.')],
  choice:{prompt:'La proposta di Madama Sale',options:[
   {label:'Accetta: la farai perdere (+20.000 cr)',trait:'coraggio',bond:-1,credits:20000,flag:'threw',reply:[S('sale','Lo sapevo. Noi due ci capiamo.')]},
   {label:'Rifiuta',trait:'compassione',bond:1,reply:[S('sale','Peccato. Allora vediamo quanto pesa un segreto, sul Filo.')]},
   {label:'Rifiuta: la verità gliela dirai tu',trait:'visione',bond:1,flag:'promise',reply:[S('sale','Un uomo che vuole confessare da solo. Che spreco. Nella mia Fossa avresti fatto fortuna.')]}]}},

 {title:'Il Filo',mood:'tensione',grow:150,
  intro:[S('cronista','Trofeo del Filo! Il filo è carico: chi lo tocca prende la scossa. Stasera la vuota sfida la manta di Madama Sale in persona!'),
   S('sale','Comandante. Qualunque cosa succeda stasera, io ho già vinto. Io vinco sempre.'),
   S('diario','La piccola è più grande della mia nave, ormai. Prima di entrare nel quadrato mi tocca lo scafo col muso. Fa così da quando stava nella vasca.')],
  steps:[{type:'point',target:'champ1',label:'Raggiungi il Trofeo del Filo: {system}'},
   {type:'match',lg:1,target:'champ1',opp:{name:'Fumo',owner:'Madama Sale',k:'manta',age:420,tb:.12},label:'Combatti sul Filo contro Fumo, la manta di Madama Sale',
    after:[S('cronista','Fumo tocca il filo e si ritira! La vuota resta sola nel quadrato! E Madama Sale, signori, Madama Sale applaude.'),
     S('sale','Bravo, comandante. Mi hai fatto perdere una fortuna. È la prima volta da trent’anni che mi diverto.')],
    alt:{flag:'threw',label:'L’accordo con Madama Sale: fai ritirare la piccola sul Filo',actLabel:'🏳️ Ferma la piccola',
     after:[S('diario','La fermo a metà incontro. Lei non capisce. Si gira a guardarmi mentre la manta la morde, e si ritira senza un lamento.'),
      S('sale','Un uomo di parola. Che tristezza.')]}},
   {type:'battle',target:'same',label:'All’uscita dell’arena i balenieri vi seguono: hanno sentito l’odore dell’ambra',enemy:BALENIERI,
    after:[S('ylem','Erano balenieri senza bandiera. Uno, prima di saltare via, ha chiesto via radio quanto vale un guscio di matrioska al chilo.')]}],
  outro:[S('diario','Nel quadrato la piccola ha imparato una cosa nuova: che io posso decidere per lei. Spero di non averle insegnato solo questo.'),
   S('ylem','Passano gli anni. Il guscio si è chiuso sopra la testa, ha le sue prime lune di madreperla. Non entra più nell’hangar. Dorme in orbita sopra la montagna, e Micu la guarda dalla vetrata.')],
  choice:{prompt:'Gli anni passano',options:[
   {label:'Insegnale il tuo nome',trait:'compassione',bond:1,reply:[S('piccola','Comandante.'),S('diario','Lo dice con la mia voce. Più piano.')]},
   {label:'Raccontale delle altre matrioske',trait:'visione',bond:1,reply:[S('diario','Le racconto quello che so: che portano dentro chi le ha cresciute. Mi ascolta col guscio rivolto verso di me, come una conchiglia verso il mare.')]},
   {label:'Non raccontarle niente',trait:'coraggio',reply:[S('ylem','Anche il silenzio è una voce. Lei la sta imparando.')]}]}},

 {title:'Linea Zero',mood:'meraviglia',
  intro:[S('ylem','La Corona delle Maree è lontana. E i gusci giovani si incrinano nei salti: me l’ha detto Ossame.'),
   S('ylem','Se saltiamo noi, lei resta indietro. Se la portiamo nel salto, il guscio si crepa. Nell’iperspazio una matrioska vuota non ha niente che la tenga insieme.'),
   S('ylem','Ma la Linea Zero non salta: scivola tra le stelle sulla propria coda di cometa. Chi nuota nella scia viaggia con il treno, piano, senza rompersi. I leviatani migratori lo fanno da sempre.'),
   S('diario','Allora prendiamo il treno delle comete. Lei ci nuoterà accanto, fuori dal finestrino, per tutta la linea.')],
  steps:[{type:'train',label:'Prendi la Linea Zero fino alla Corona delle Maree: la piccola non può seguirti nei salti, ma può nuotare nella scia del treno',
    after:[S('diario','Nel vagone una bambina preme il naso contro il vetro. «Mamma, quel leviatano ci segue.» «No, tesoro. Ci accompagna.»'),
     S('diario','Non so chi delle due abbia ragione. Per tutta la notte la piccola resta all’altezza del mio finestrino.')]},
   {type:'point',target:'champ2',label:'Raggiungi la Corona delle Maree: {system}'},
   {type:'match',lg:2,target:'champ2',opp:{name:'Coro di Kesh',owner:'Casa Kesh',k:'cantore',age:900,tb:.08},label:'Combatti per la Corona delle Maree contro il cantore della Casa Kesh',
    after:[S('cronista','Incredibile! La matrioska risponde al canto del cantore con… il verso di un gatto! Il cantore perde il ritmo, si confonde, si ritira! Signori, ho visto tutto, ma questo mai!')]}],
  outro:[S('diario','Sulla via del ritorno canta per ore la stessa frase, una che non le ho mai insegnato. Ylem la confronta con tutti i registri di bordo.'),
   S('ylem','È la voce di sua madre. L’ultima registrazione dei nostri sensori, tre anni fa, prima dello sparo. Non so dove l’abbia sentita. Forse l’ha sempre avuta dentro.')],
  choice:{prompt:'Il canto della madre',options:[
   {label:'Ascoltalo fino in fondo',trait:'compassione',bond:1,reply:[S('diario','Ascolto. Non capisco le parole, capisco il tono. È quello che si usa per chiamare qualcuno che è in ritardo.')]},
   {label:'Chiedi a Sordino di tradurlo',trait:'visione',reply:[S('sordino','Dice: torna dentro, piccola. Fuori fa freddo. Torna dentro.')]},
   {label:'Spegni i sensori',trait:'coraggio',reply:[S('ylem','Spenti. Lei continua lo stesso. Adesso la sentiamo solo noi due.')]}]}},

 {title:'L’Abisso che sogna',mood:'mistero',
  intro:[S('ossame','È il momento. Prima di diventare adulta ogni vuota deve vedere il sogno di chi l’ha portata. Altrimenti si riempirà di cose sbagliate.'),
   S('diario','Ossame mi guarda come si guarda qualcuno che sta per cadere.')],
  steps:[{type:'abyss',label:'Porta la piccola all’Abisso che sogna e chiedigli un sogno (o tocca l’occhio sulla mappa della galassia)',
    after:[S('diario','L’occhio si apre. La piccola smette di nuotare. Resta ferma così a lungo che temo sia morta.'),
     S('diario','Poi torna. Mi passa accanto senza toccare lo scafo. Per la prima volta da quando la conosco.')]},
   {type:'fortress',label:'Torna alla Fortezza',
    after:[S('piccola','Fuoco su tutto.'),
     S('diario','L’ha detto con la mia voce. Dalla radio della galleria, davanti al trofeo senza nome. Micu è scappato al piano di sopra.')]}],
  outro:[S('ylem','Ha visto il sogno di sua madre. Ha visto l’ultima cosa che sua madre ha visto: la nostra nave.'),
   S('diario','Lo sa. E non se n’è andata.')],
  choice:{prompt:'Lei lo sa',options:[
   {label:'Confessale tutto ora, con Sordino che traduce',trait:'compassione',bond:2,flag:'confessed',reply:[S('sordino','Lei dice… aspetta. Lei dice: lo so. Ti sentivo piangere vicino alla vasca, quando credevi che dormissi.')]},
   {label:'Togli il trofeo dalla parete',trait:'visione',bond:1,flag:'trophyDown',reply:[S('diario','Lo stacco. È più leggero di quanto pensassi. Lo porto in camera e lo metto sul cuscino, accanto al pupazzo.')]},
   {label:'Aspetta: prima il campionato',trait:'coraggio',reply:[S('ylem','Il silenzio è un debito. Cresce con gli interessi.')]}]}},

 {title:'La testa di sua madre',mood:'lutto',
  intro:[S('sale','Gran Premio dell’Abisso. Ho fatto una cosa che non faccio mai: ho liberato Pietra Viva. Stavolta combatte per sé. Contro la tua.'),
   S('pietra','Volevo battermi una volta senza padrone. E volevo farlo contro di lei.')],
  steps:[{type:'point',target:'champ3',label:'Raggiungi il Gran Premio dell’Abisso: {system}'},
   {type:'match',lg:3,target:'champ3',opp:{name:'Pietra Viva',owner:'nessuno',k:'geode',age:2000,tb:-.38},label:'L’ultimo incontro di Pietra Viva: la piccola contro di lui',
    after:[S('cronista','Pietra Viva cede! Seicento anni di Fossa, e cede a una matrioska! Ma che fa? Gli si avvolge intorno, signori, come un guscio!'),
     S('sordino','Non lo sta mangiando. Lo tiene dentro. Per un momento. Come si tiene un vecchio.')]},
   {type:'point',target:'fossa',label:'Riporta Pietra Viva nella Fossa di Vetro, dentro il cranio di sua madre: {system}',
    after:[S('pietra','Qui. Lasciami qui. Seicento anni ho combattuto dentro di lei. Adesso ci voglio soltanto dormire.'),
     S('pietra','Comandante. Ti ha perdonato?'),S('diario','Non lo so.'),
     S('pietra','Allora non ha ancora finito di crescere. Aspettala.')]}],
  outro:[S('sale','La Fossa chiude. Senza Pietra Viva nessuno scommette più. Non piangere per me, comandante. Io ho sempre vinto. Stavolta ho solo vinto qualcosa di diverso.'),
   S('diario','Madama Sale mi lascia il barattolo vuoto dell’ambra. Ci ha scritto sopra, a pennarello: «Pagato.»')],
  choice:{prompt:'Il barattolo vuoto',options:[
   {label:'Portalo in camera, accanto al pupazzo',trait:'compassione',bond:1,reply:[S('diario','Adesso sul cuscino ci sono due cose che non riesco a buttare.')]},
   {label:'Restituiscilo a Madama Sale',trait:'coraggio',reply:[S('sale','Tienilo. Io non so che farmene, delle cose pagate.')]},
   {label:'Riempilo d’acqua della piscina',trait:'visione',bond:1,reply:[S('diario','Lo riempio con l’acqua della vasca dove dormiva da piccola. Non so perché. Mi sembra giusto che non resti vuoto.')]}]}},

 {title:'Quello che porti dentro',mood:'lutto',grow:400,
  intro:[S('cronista','Campionato Supremo! L’ultima finale! Da una parte la vuota, la matrioska senza antenati che ha attraversato quattro leghe! Dall’altra… signori, che silenzio. Dall’altra Ossame dei Vhel’Nur presenta il Fondatore.'),
   S('ossame','Il Fondatore è la matrioska più antica della galassia. Porta dentro duecento generazioni. Tra loro c’è la sorella di sua madre.'),
   S('ossame','Se la tua vuota lo batte, il Fondatore le offrirà un posto dentro di sé. Una famiglia. E lei dovrà scegliere se restare con chi l’ha svuotata.')],
  steps:[{type:'room',label:'La notte prima della finale: sali in camera da letto, alla Fortezza',
    after:[S('diario','Micu dorme sul cuscino, sopra il pupazzo che le ho fatto cucire. Fuori dalla vetrata, nel buio, un guscio grande come la montagna respira piano.'),
     S('diario','Mi addormento così. Quando mi sveglio, ha appoggiato la fronte al vetro, dalla parte del letto.')]},
   {type:'point',target:'champ4',label:'Raggiungi il Campionato Supremo: {system}'},
   {type:'match',lg:4,target:'champ4',opp:{name:'Il Fondatore',owner:'Ossame dei Vhel’Nur',k:'matrioska',age:3000,tb:-.2},label:'La finale: la piccola contro il Fondatore',
    after:[S('cronista','Il Fondatore evoca un antenato! E un altro! Decine di antenati! E la vuota… la vuota evoca… non c’è nessuno, signori. Non c’è… aspettate.'),
     S('sordino','C’è qualcuno. Dentro di lei c’è una nave. Piccola. È la tua.')]}],
  outro:[S('diario','Il Fondatore si ritira e le si avvicina. Si toccano, guscio contro guscio. Tutta la tribuna trattiene il fiato. Duecento voci le parlano insieme sulla radio.'),
   S('coro','Vieni dentro, piccola. C’è posto. C’è tua zia, tua nonna, la madre di tua nonna. Vieni dentro.'),
   S('ossame','Comandante. Questo è il momento. Qualunque cosa dirai adesso, lei la sentirà.')],
  choice:{prompt:'Quello che porti dentro',options:[
   {label:'Dille la verità, davanti a tutti',trait:'compassione',bond:1,ending:'verita',title:'Chi l’ha detto davanti a tutti',reply:[S('diario','Lo dico sulla frequenza aperta, davanti a tutte le navi della tribuna. Che sono stato io. Che ogni giorno, da allora, ho cercato di restituirle qualcosa, un boccone alla volta.'),S('piccola','Lo so.')]},
   {label:'Lasciala andare con il Fondatore',trait:'visione',ending:'liberta',title:'Chi ha lasciato andare',reply:[S('ossame','Come la madre del mio popolo. Hai lasciato andare. Adesso sei uno di noi, almeno un poco.')]},
   {label:'Taci e tieni il titolo',trait:'coraggio',ending:'silenzio',title:'Campione che tace',reply:[S('corvo','Radio Corvo. La vuota è campionessa suprema. Il suo comandante sorride per le foto. Non sa che io conosco il nome della sua nave. Buonanotte.')]}]}}
 ];
 const DIARY=['Ho trovato dentro la carcassa quello che restava della madre che ho ucciso. Respira. Le ho dato un nome.',
  'Ha mangiato ambra di sua madre dalle mie mani. Micu dorme dentro di lei.',
  'Pietra Viva sa. Non l’ha detto a nessuno. Sotto il vetro della Sala del vuoto lei ha cantato una nota allegra.',
  'Prima vittoria, alla Coppa delle Lune. Ha cantato alla serpe invece di morderla ancora.',
  'Ha imparato la voce di Micu e la mia risata. Ossame sente l’odore della madre addosso a me.',
  'Il Trofeo del Filo. Ho capito che può decidere solo chi la ama abbastanza da lasciarla decidere.',
  'Ha cantato la voce di sua madre dal finestrino del treno delle comete.',
  'Ha visto il sogno di sua madre. Ha detto «fuoco su tutto» con la mia voce. Non se n’è andata.',
  'Pietra Viva dorme nella testa di sua madre. Il barattolo dell’ambra dice «Pagato».',
  'Dentro di lei, dove non c’era nessuno, adesso c’è una nave piccola. La mia.'];
 const REWARD=[2500,1500,1500,4000,2000,6000,8000,3000,15000,0];
 chapters.forEach((c,i)=>{if(REWARD[i])c.reward={credits:REWARD[i]};c.diary={compassione:DIARY[i],coraggio:DIARY[i],visione:DIARY[i]}});
 const EPI={
  verita_hi:[S('diario','Non è andata col Fondatore. Ha preso dentro di sé una cosa sola: il modellino senza nome della galleria. L’ha inghiottito piano, come si tiene un vecchio.'),
   S('ylem','Adesso porta dentro sua madre, in un certo senso. E porta dentro anche noi.'),
   S('diario','La sera dorme in orbita sopra la montagna. Micu dorme dentro di lei, nel posto che una volta era vuoto. Io dormo sul letto, col pupazzo. Siamo una matrioska anche noi, a modo nostro.')],
  verita_lo:[S('diario','Ha sentito la verità. Mi ha guardato a lungo. Poi è entrata nel Fondatore a metà, come fanno le matrioske quando si scelgono. Una metà di lei è rimasta fuori, rivolta verso di me.'),
   S('ossame','Tornerà ogni stagione. Le matrioske non dimenticano chi le ha nutrite. E nemmeno chi le ha ferite. Imparano a portarli dentro tutti e due.')],
  liberta:[S('diario','È andata via col Fondatore, in fondo alla galassia. Sul cuscino è rimasto il pupazzo. Ogni tanto, di notte, la radio della galleria fa: miao.'),
   S('ylem','È lei. Ci saluta con l’unica voce che non le abbiamo tolto.')],
  silenzio:[S('diario','Ho vinto tutto. In galleria ci sono cinque coppe e un trofeo senza nome.'),
   S('diario','Lei è rimasta. Mi segue ovunque. Ma la sera, quando passa davanti alla vetrata, si ferma sempre davanti allo stesso modellino. E canta piano, come si chiama qualcuno che è in ritardo.')]
 };
 window.__guscio={chapters,EPI};
 const isG=()=>state.novel&&state.novel.campaign==='guscio';
 window.novelChaptersGuscio=chapters;
 const _sync=window.novelCampaignSync;window.novelCampaignSync=function(){if(isG()){novelChapters=chapters;return}return _sync&&_sync.apply(this,arguments)};
 const _camp=window.novelCampaign;window.novelCampaign=function(){return isG()?'guscio':_camp.apply(this,arguments)};
 const _cname=window.novelCampaignName;window.novelCampaignName=function(){return isG()?'Quello che porti dentro':_cname.apply(this,arguments)};
 const _chapNo=novelChapNo;novelChapNo=function(c){return isG()?c+1:_chapNo.apply(this,arguments)};
 const day=()=>Math.floor(state.day||0),fmt=x=>Math.round(x).toLocaleString('it-IT');
 const MOTHER='Senza nome',AGE=[1,1,2,45,45,80,150,150,250,400];
 function ensureMotherTrophy(){const L=state.levTrophies??=[];if(state.novel&&state.novel.trophyDown)return;if(!L.some(t=>t.name===MOTHER&&t.k==='matrioska'))L.unshift({k:'matrioska',name:MOTHER,how:'tre anni fa, «fuoco su tutto»',day:0})}
 function ensurePet(age){const n=state.novel;let p=state.levPet;
  if(!p||p.story!=='guscio'){if(p&&!state.levPetBeforeStory)state.levPetBeforeStory=p;p=state.levPet={k:'matrioska',born:day()-Math.max(1,age||1),name:n.petName||'Briciola',id:'storia5_piccola',story:'guscio'}}
  if(age&&day()-p.born<age)p.born=day()-age;return p}
 window.startGuscio=function(){
  state.gameMode='novel';state.saveMode='guscio';
  state.novel={campaign:'guscio',ch:0,step:0,phase:'intro',traits:{compassione:0,coraggio:0,visione:0},choices:{},diary:[],title:'Chi l’ha svuotata',starterJump:true,base:{},target:null,battleWon:false,bond:0};
  ensureMotherTrophy();window.novelCampaignSync();save(0,false);startChapter(0);
 };
 const _sc=startChapter;startChapter=function(ch){window.novelCampaignSync();try{if(isG()){ensureMotherTrophy();const c=chapters[ch];
   if(ch>0)ensurePet(AGE[ch]||2);
   if(c&&c.radio)try{const L=state.live;if(L&&L.radio){L.radio.unshift({d:day(),s:c.radio});L.radio.length=Math.min(30,L.radio.length)}}catch(e){}}}catch(e){}return _sc.apply(this,arguments)};
 // ---- mete ----
 const vhelSys=()=>{try{const f=window.__fossa;if(f&&f.vhelHere){let best=null,bd=1e18;const c=current();for(let i=0;i<systems.length;i++){if(!f.vhelHere(i))continue;const d=Math.hypot(systems[i].x-c.x,systems[i].y-c.y);if(d<bd){bd=d;best=i}}if(best!=null)return best}}catch(e){}return null};
 const _rt=novelResolveTarget;
 novelResolveTarget=function(kind){
  if(isG()){let id=null;
   try{if(kind==='fossa')id=window.__fossa.arenaSystem();else if(/^champ\d$/.test(kind))id=window.__champ.system(+kind[5]);else if(kind==='vhel')id=vhelSys()}catch(e){}
   if(id!=null&&systems[id]){if(!systemKnown(id))discoverSystem(id);let pos;
    try{if(/^champ/.test(kind)){const G=window.__champ.geo(+kind[5]);pos={x:G.cx,y:G.cy+G.S*.62}}}catch(e){}
    if(!pos){const a=rand(id*311+state.novel.ch*97)*Math.PI*2,r=3000*(.85+rand(id+state.novel.ch)*.3);pos={x:Math.cos(a)*r,y:Math.sin(a)*r}}
    return {system:id,pos}}}
  return _rt.apply(this,arguments)};
 // ---- passi ----
 const cur=()=>{const n=state.novel;return n&&novelChapters[n.ch]?.steps[n.step]};
 const fz=()=>window.fortressScene&&window.fortressScene();
 const alt=st=>st&&st.alt&&state.novel&&state.novel[st.alt.flag]?st.alt:null;
 // il passo alternativo (accordo con Madama Sale) cambia testo e scena finale
 function applyAlt(st){if(!st||!st.alt)return;st._orig=st._orig||{label:st.label,after:st.after};const a=alt(st);st.label=a?a.label:st._orig.label;st.after=a?a.after:st._orig.after}
 const _ns=novelScene;novelScene=function(lines,done,mood,heading){if(isG()&&heading!=='Epilogo')try{lines=introduce(lines)}catch(e){}return _ns.call(this,lines,done,mood,heading)};
 const _begin=novelBeginStep;
 novelBeginStep=function(){
  if(isG())applyAlt(cur());
  _begin.apply(this,arguments);
  if(!isG())return;const n=state.novel,st=cur();if(!st)return;
  n.base.voidv=state.voidVisits||0;n.base.rides=state.trainRides||0;n.base.dream=(state.abyss||{}).dream??null;n.paid=false;n.matchWon=false;
  try{ensureMotherTrophy();if(n.ch>0||st.type==='match')ensurePet(AGE[n.ch]||45)}catch(e){}
  if(['pool','void','room'].includes(st.type))setTimeout(()=>{try{if(isG()&&cur()===st&&!fz())window.openHomeFortress()}catch(e){}},900);
 };
 const inBedroom=()=>{const S=fz();return !!(S&&!S.outside&&S.cam.x<-4.4&&S.cam.y>5.2)};
 const _done=novelStepDone;
 novelStepDone=function(){
  if(isG()){const n=state.novel,st=cur(),b=n.base||{};
   switch(st?.type){
    case 'pool':return !!(window.__fzPool3D&&window.__fzPool3D.active());
    case 'void':return (state.voidVisits||0)>(b.voidv||0);
    case 'room':return inBedroom()||!!(fz()&&fz().lie);
    case 'pay':return !!n.paid;
    case 'match':return !!n.matchWon;
    case 'train':return (state.trainRides||0)>(b.rides||0);
    case 'abyss':{const d=(state.abyss||{}).dream;return d!=null&&d!==b.dream}
   }}
  return _done.apply(this,arguments)};
 // contatori: Sala del vuoto e Linea Zero
 try{const V=window.__fzVoid;if(V&&V.enter){const _e=V.enter;V.enter=function(){state.voidVisits=(state.voidVisits||0)+1;return _e.apply(this,arguments)}}}catch(e){}
 if(typeof jump==='function'){const _j=jump;jump=function(){if(window.__trainRide)state.trainRides=(state.trainRides||0)+1;return _j.apply(this,arguments)}}
 // azioni dei passi (pulsante sotto l'obiettivo, src/66 → window.__extraStepAction)
 const prevExtra=window.__extraStepAction;
 window.__extraStepAction=function(st){
  if(!isG())return prevExtra?prevExtra(st):null;const n=state.novel;
  switch(st.type){
   case 'pool':return {label:'🛗 Scendi in piscina con la piccola',fn:()=>{close();if(!fz())window.openHomeFortress();setTimeout(()=>{try{window.__fzHangarGo?window.__fzHangarGo('pool'):window.__fzHangar&&window.__fzHangar()}catch(e){}},700)}};
   case 'void':return {label:'🛗 Scendi nella Sala del vuoto',fn:()=>{close();if(!fz())window.openHomeFortress();setTimeout(()=>{try{window.__fzVoid.enter()}catch(e){}},900)}};
   case 'room':return {label:'🛏️ Sali in camera da letto',fn:()=>{close();if(!fz())window.openHomeFortress();setTimeout(()=>{try{const S=fz();if(!S)return;window.__fzStage&&S.outside&&window.__fzStage.enter();S.wing=true;S.level=1;Object.assign(S.cam,{x:-5.0,y:4.6+1.62,z:-.4,yaw:-.5,pitch:-.15})}catch(e){}},1200)}};
   case 'aid':return {label:'⛽ Rifornisci una nave vicina (1 carburante)',fn:()=>{try{syncTraffic();let best=-1,bd=1e9;for(let i=0;i<traffic.length;i++){const t=traffic[i];if(!visibleTraffic(t)||t.border||t.faction<0)continue;const d=dist(npcPosition(t),state);if(d<bd){bd=d;best=i}}
     if(best<0){toast('Nessuna nave da soccorrere qui: prova in un altro sistema');return}
     if(state.cargo[3]<1){toast('Serve 1 unità di Carburante nella stiva (si compra al mercato)');return}
     if(bd>=contactRange){toast('Avvicinati alla nave che lampeggia');npcMenu(best);return}
     assistContact(best)}catch(e){}}};
   case 'pay':return {label:'💰 Paga '+fmt(st.n)+' cr a Madama Sale',fn:()=>{if(state.credits<st.n){toast('Servono '+fmt(st.n)+' cr: vendi qualcosa, commercia o vinci qualche battaglia');return}state.credits-=st.n;n.paid=true;try{state.levAmber=(state.levAmber||0)+1}catch(e){}toast('🟠 Ambra di matrioska acquistata');save(0,false)}};
   case 'train':return {label:'🚂 Linea Zero: biglietto per la Corona delle Maree',fn:()=>{close();try{trainStory()}catch(e){try{window.__fossa.trainMenu()}catch(x){}}}};
   case 'abyss':return {label:'👁️ Chiedi un sogno all’Abisso',fn:()=>{close();try{const A2=state.abyss;if(A2&&A2.dream===Math.floor(state.day||0)){A2.dream=-1;n.base.dream=-1}window.__fossa.abyssMenu()}catch(e){}}};
   case 'match':{const a=alt(st);if(a)return {label:a.actLabel,fn:()=>{n.matchWon=true;toast('🏳️ La piccola si ritira')}};
    const si=window.__champ.system(st.lg);
    if(state.system!==si)return {label:'🌀 Salta a '+systems[si].name+' ('+fmt(interstellarCost(si))+' cr)',fn:()=>{close();try{if(window.fortressScene&&window.fortressScene())window.closeFortress()}catch(e){}jump(si,interstellarCost(si))}};
    return {label:'⚔️ Fai combattere '+(state.levPet?state.levPet.name:'la piccola'),fn:()=>{close();try{window.closeFortress&&window.fortressScene()&&window.closeFortress()}catch(e){}ensurePet(45);
     const ok=window.__champ.storyMatch(st.lg,{...st.opp,pb:Math.max(0,Math.min(.12,(n.bond||0)*.02))},win=>{if(!isG()||cur()!==st)return;if(win){n.matchWon=true}else toast('🐚 La piccola si è ritirata. Riprova quando vuoi: nessuno muore, chi cede si ritira.')});
     if(!ok)toast('La piccola non è pronta')}};}
  }
  return prevExtra?prevExtra(st):null};
 // v6.44: perché il treno, e un biglietto che porta proprio alla Corona delle Maree (con la piccola nella scia)
 const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),button=(id,label,dis)=>'<button id="'+id+'"'+(dis?' disabled':'')+'>'+label+'</button>';
 function trainStory(){const si=window.__champ.system(2),name=systems[si].name,price=600,pet=state.levPet?state.levPet.name:'la piccola';
  const html='<h2>🚂 Linea Zero</h2><p>Il treno delle comete: vagoni d’ottone che non saltano nell’iperspazio ma scivolano tra le stelle sulla loro coda di cometa. È lento, e proprio per questo è l’unico modo di portare '+esc(pet)+' lontano: il suo guscio vuoto si incrinerebbe in un salto, mentre nella scia del treno può nuotare senza rompersi.</p><p>Il capotreno ha preparato una corsa fuori orario fino a <b>'+esc(name)+'</b>, dove si gioca la Corona delle Maree.</p><div class="actions">'+button('lzStory','🎫 Biglietto per '+esc(name)+' · '+fmt(price)+' cr',state.credits<price)+button('lzAll','🗺️ Tutte le fermate')+'</div>';
  openMenu('train-story',trainStory,html);const bind={lzStory:()=>{if(state.credits<price){toast('Servono '+fmt(price)+' cr');return}window.__fossa.ride(si,price)},lzAll:()=>window.__fossa.trainMenu()};for(const k in bind){const el=document.getElementById(k);if(el)el.onclick=bind[k]}}
 // scelte: nome della piccola, legame, bandiere, trofeo
 const _pick=novelPick;
 novelPick=function(i){try{if(isG()){const n=state.novel,o=novelChapters[n.ch]?.choice?.options[i];if(o&&n.phase==='outro'){n.bond=(n.bond||0)+(o.bond||0);if(o.flag)n[o.flag]=true;if(o.ending)n.ending=o.ending;
   if(o.petName){n.petName=o.petName;const p=ensurePet(1);p.name=o.petName;toast('🐚 '+o.petName+' è con te')}
   if(o.flag==='trophyDown'){state.levTrophies=(state.levTrophies||[]).filter(t=>!(t.name===MOTHER&&t.k==='matrioska'))}}}}catch(e){}return _pick.apply(this,arguments)};
 const _fin=novelFinishChapter;
 novelFinishChapter=function(option){
  if(!isG())return _fin.apply(this,arguments);
  const n=state.novel,c=novelChapters[n.ch];
  try{if(c&&c.grow)ensurePet(c.grow)}catch(e){}
  if(n.ch>=novelChapters.length-1&&!n.epilogueShown){n.epilogueShown=true;
   const e=option?.ending||n.ending,lines=e==='liberta'?EPI.liberta:e==='silenzio'?EPI.silenzio:((n.bond||0)>=5?EPI.verita_hi:EPI.verita_lo);
   if(e==='verita'&&(n.bond||0)>=5)state.levTrophies=(state.levTrophies||[]).filter(t=>!(t.name===MOTHER&&t.k==='matrioska'));
   if(e==='liberta'&&state.levPet&&state.levPet.story==='guscio'){state.levPetGone=state.levPet;state.levPet=null}
   novelScene(lines,()=>_fin.call(this,option),'lutto','Epilogo');return}
  return _fin.apply(this,arguments)};
})();
