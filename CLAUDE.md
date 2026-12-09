# Pixel Universe — guida per Claude

Gioco HTML diviso in moduli. `src/` contiene i pezzi, `template.html` la struttura, `python3 build.py` ricompone `dist/pixel-universe.html` (identico all'originale).

## Regole per risparmiare token
- Non leggere mai interi i file grandi: usa grep per trovare la funzione, poi leggi solo quelle righe.
- I file 12 e 14 contengono dati/suoni in base64: non leggerli, cerca solo il codice che serve.
- Modifica solo il modulo interessato, poi esegui `python3 build.py` per verificare.

## Mappa dei file

- `src/01-style.css` (9 KB)
- `src/02-style.css` (0 KB)
- `src/03-style.css` (0 KB)
- `src/04-style.css` (0 KB)
- `src/05-style.css` (0 KB)
- `src/06-style.css` (0 KB)
- `src/07-style.css` (26 KB)
- `src/08-style.css` (2 KB)
- `src/09-pako-0.js` (45 KB)
- `src/10-style.css` (5 KB)
- `src/11-style.css` (9 KB)
- `src/12-nelle-anteprime-protette.js` (7917 KB)
- `src/13-globo.js` (228 KB)
- `src/14-storia-2-la-foresta-nera.js` (2143 KB)
- `src/15-salvataggi-robusti.js` (23 KB)
- `src/16-portacaccia-interstellare.js` (10 KB)
- `src/17-salto-iperspaziale-animato.js` (5 KB)
- `src/18-stelle-vive-e-fenomeni-spettac.js` (12 KB)
- `src/19-effetti-sonori-sintetizzati.js` (15 KB)
- `src/20-script.js` (2 KB)
- `src/21-esportazione-automatica-nella-.js` (5 KB)
- `src/22-protezione-della-cassa.js` (2 KB)
- `src/23-le-navi-puntano-sempre-la-prua.js` (1 KB)
- `src/24-la-piega-di-solaria.js` (6 KB)
- `src/25-repubblica-solare.js` (8 KB)
- `src/26-mondi-d-acqua.js` (11 KB)
- `src/27-script.js` (7 KB)
- `src/28-style.css` (1 KB)
- `src/29-script.js` (27 KB)
- `src/30-script.js` (5 KB)
- `src/31-fazione-dominante-del-sistema-.js` (6 KB)
- `src/32-style.css` (0 KB)
- `src/33-script.js` (21 KB)
- `src/34-script.js` (2 KB)
- `src/35-script.js` (18 KB)
- `src/36-script.js` (20 KB)
- `src/37-script.js` (7 KB)
- `src/38-script.js` (1 KB)
- `src/39-script.js` (16 KB)
- `src/40-css.js` (30 KB)
- `src/41-script.js` (48 KB)
- `src/42-1-unit-5-soldati.js` (17 KB)
- `src/43-script.js` (63 KB)
- `src/44-animali-catturati-col-fucile.js` (0 KB)
- `src/45-tutorial-guidato-interattivo.js` (10 KB)
- `src/46-navi-in-controluce.js` (2 KB)
- `src/47-detriti-di-battaglia.js` (15 KB)
- `src/48-storia-2.js` (2 KB)
- `src/49-fortezza-della-solitudine.js` (48 KB)
- `src/50-i-camminatori.js` (11 KB)
- `src/51-mixer-audio.js` (2 KB) — cursori volume musica/effetti/voci (`audioMix`, `setAudioMix` in src/12)
- `src/52-portacaccia-lunghi.js` (5 KB) — portacaccia +59% e caccia in decollo dalla rampa dorsale
- `src/53-stazioni-orbitali.js` (20 KB) — stazioni orbitali dei pianeti posseduti (stesso sprite `paintOrbital`): consiglio, personale a percentuale, difese, pattuglie, assedi
- `src/54-biblioteca-lore.js` (16 KB) — generatore di libri della Fortezza: misteri, creature, avvenimenti, regole, leggi, racconti (`fortressLoreBooks`)
- `src/55-luce-sulle-navi.js` (4 KB) — chiaroscuro della stella sugli scafi (maschera per 16 direzioni) e cono d'ombra per le navi disegnate fuori dal traffico
- `src/57-navi-abbandonate.js` (25 KB) — 3-4 navi abbandonate per galassia ai margini dei sistemi (`allDerelicts`, sprite scuri generati), abbordaggio in prima persona horror a raycasting (torcia, pistola laser, mostri generati, baule con tecnologia via `relicLootRaw`), comandi twin-stick (`__twinStick`) anche per la caccia sul pianeta (`__s3.aim`)
- `src/58-prove-creature-animate.js` (9 KB) — scene animate nella cella per le prove delle creature (osservazione, visita umana, compagnia, combattimento), avvolgendo `creatureTrial`/`creatureDetailMenu`
- Squadra d'abbordaggio (src/57): `squadCandidates` (equipaggio, guardie se c'è un hangar, creature), `makeComp`, `stepSquad`, pulsante «Avanti» (`sendAhead`)
- `src/59-traino-e-bonifica.js` (12 KB) — gancio da traino (`state.tow`, `__towHook`, cavo lungo 2× la nave, velocità `__towFactor` in loop di src/12), consegna alla stazione = nave soccorsa, relitto scagliato su un pianeta (`__towHurl` → guerra biologica di src/13 via `window.__bio`), pulsante Bonifica nel menu dei pianeti infetti (`__cleanse`)
- Esploratori della squadra (src/57): `scoutStep` segue il corridoio finché vede un alieno, poi urla (`o.lure`); i compagni al centro della visuale sono semitrasparenti
- `src/56-battaglie-nel-sistema.js` (13 KB) — battaglie nello spazio reale del sistema: arena invisibile 3600 (`combatWidth/Height` sono `let`), nemici fuori schermo, ostacoli (`obstacles`) che bloccano i colpi con impatto, coperture/schivate/fuga, telecamera che segue l'ammiraglia, barra comandi compatta

- `src/60-arcade-giocabili.js` — i cabinati della fortezza giocabili davvero (`window.__fzArcade(g)`: 0 Galaxy Raid, 1 Maze Munch, 2 Neon Racer, 3 Ping pong), schermo 240×320, record in `state.arcadeHi`; tocco sul cabinato/tavolo → `hitArcade` in src/49
- `src/61-ylem-consigliere.js` — fuori dalla Storia 1 Ylem non ripete la sua storia: osserva la partita (pirati vicini, oggetti alla deriva, navi abbandonate, asteroidi pieni, Eclisse, stelle ignote) con pulsanti d'azione e «Cosa mi sfugge qui» (`ylemScan`); non ripete le stesse osservazioni (`ylemState().said`)
- v5.9.15: ombre aderenti alle sagome (`drawShipShadow` riscritta in src/55: estrusione continua della silhouette, intensità da `__lightExposure` con eclissi dei pianeti), bordo lucido e luccichio sul lato illuminato (`rimFor`, `overlay`); punti alla deriva inseguiti dal pilota automatico e menu automatico a portata (src/35, `__drifts`, `__driftMenu`); estrazione base 5 s (`mineMs` in src/37); partenza con accelerazione di 1 s (`__shipAcc` nel loop di src/12); linea di rotta più trasparente; audio: contesti con `latencyHint` ampio, limitatore sulla musica, anticipo di programmazione più lungo
- `src/62-colonia-dall-orbita.js` — «Gestisci colonia» con bisogni del pianeta, entrate/spese al giorno, città e infrastrutture dall'orbita (`orbitInfra`), cantiere/fabbriche/stazione senza sbarcare; gestione automatica per pianeta (attiva di serie, `state.autoColony[key]`, registro `autoColonyLog`, spese `autoColonySpent`)
- Traino nei salti (src/59): la nave agganciata segue la curvatura e l'iperspazio (`stepTow` la riporta accanto); se i suoi motori (`npcEngine`) superano i tuoi (`shipSpeed`) il cavo si spezza (`__towBlocks`, chiamato da `startWarp` in src/30 e da `jump`) e le navi armate attaccano (`deployBattle`)
- `src/63-licenze-potere-prestigio.js` — licenze anche per potere (`fleetPower`, navi, pianeti, difese) e prestigio (scoperte, colonie, vittorie, soccorsi, reputazione, fiducia, meno taglia): soglie `POW`/`PRE`, grado acquisito in `state.licStanding` (non si perde), `playerLicence` = max(carriera, potere/prestigio); niente attese di ore (`licenceTimeLeft`→0); `licenceMenu` riscritto
- `src/64-cittadella-e-sistemi-misteriosi.js` — Cittadella della Repubblica sulla stella del Sistema Solare (`solarSystemId`): stazione disegnata in cache (`citadelArt`) che ruota in `paintSystemSun`, guardia di 30 navi (`guardShips`), assalto `deployBattle({kind:'megastation'})`, −10 guardia per vittoria, conquista → `state.citadel.owner='player'`, leader della Repubblica e tributi giornalieri; 7 sistemi misteriosi (palette aggiunte a `solarPalettes`, `overlay` per stella, missioni a passi point/scan/mine/battle in `state.mystery`, punti via `mapCareerPoints`, battaglie `kind:'mystery'`)
- `src/65-hangar-sotto-la-montagna.js` — ascensore nella galleria della Fortezza (`sc.elev` in `buildGallery`, tocco → `__fzHangar`), discesa, hangar con la nave (`spriteForShip`), tetto che si apre, decollo → `closeFortress` e mappa del sistema; prima partita: si apre la Fortezza (`state.fortressIntro`); commercio: i moduli motore accorciano i viaggi dei mercantili (`advanceShipMissions`)
- `src/66-storia-3-il-seme.js` — Storia 3 «Il Seme sotto la Montagna» (campagna `seme`, 11 capitoli in `__seme.chapters`, epilogo per promessa mantenuta/tradita): passi nuovi `fortress`/`party`/`arcade`/`hangar`/`launch`/`board`/`deep` (abbordaggi su misura con `__derelicts.startCustom`, Nara in squadra), mete `blood`/`edge`/`home` in `novelResolveTarget`, pulsante d'azione sotto l'obiettivo (`semeStepAction`), legame con Nara `state.novel.bond`, ritratto disegnato a mano (`__naraPortrait`). Le tre storie si scelgono subito in «Nuova partita» (src/14, `MODES.seme`).
- `src/67-voci-storia-3.js` — voci registrate della Storia 3 (OGG Opus in base64 aggiunte a `novelVoiceData`), generate offline con Chatterbox Multilingual ONNX (timbro clonato da voci Kokoro, intensità emotiva per battuta, effetti per razza con ffmpeg). Script in docs/voci-storia-3.md
- `src/68-volti-umani.js` — volti umani generati dal seme sul modello di Nara (`specOf`: genere dal nome, viso, capelli, occhi, labbra, barba, età), base in due livelli (`bg`/`head`) e tratti animati (`drawFeatures`: ciglia, sguardo, sopracciglia, bocca); `crewPortrait` restituisce il fotogramma neutro, un animatore a 15 fps sovrappone una canvas ai ritratti visibili (`.face-live`), labbra da `data-mouth` della voce, espressione da `exprOf(testo)`; Nara usa `__naraLayers` (src/66); tratti forzabili nel cast (`gender`, `age`, `beard`, `style`, `scar`)
- `src/69-storia-4-il-figlio.js` — Storia 4 «Il Figlio delle Pieghe» (campagna `figlio`, 12 capitoli in `__figlio.chapters`): Teo (bambino `teo` → `teoc`), Sela, Jun, il Fronte delle Specie Libere e il Velato (= `altrove`, Teo adulto da un’altra piega). Finali `ritorno`/`trono`/`anello`, epiloghi in `EPI` (ritorno per legame `bond`≥6 e senza `zeal`). Riusa i passi di src/66 (`isCustom()` vale per `seme` e `figlio`; `deep` accetta `squad`/`actLabel`). `startFiglio`, `MODES.figlio` in src/14.
- `src/71-piscina-sotto-la-montagna.js` — piano −6 dell'ascensore (src/65 ora chiede il piano: `.hc`, `ride(dest)`, fasi `choose`/`pool`): vasca calda 6×10 m, pareti brutaliste, vetrata sul pianeta (`window.__fzSky` da src/49: cielo, sole, meteo, `env.pal`), gole di luce indiretta, interruttore (colore `state.poolLight` fra `LIGHTS`, musica aliena 7-EDO `state.poolMusic`), immersione `P.swim` 0/1/2 con audio ovattato. API `window.__fzPool`. Il suono della Fortezza si abbassa con `__fzDuck`.
- Eredità (src/14): `inheritSource()` legge l'autosalvataggio di `pu_last` (Sandbox o storia conclusa); `beginNew` di una storia parte da quel salvataggio (`state.inheritedFrom`), casella nel menu Nuova partita. Il Sandbox nuovo parte sempre da zero.
- Gatto (src/49): segue solo se cambi piano o ti siedi; `Snd.meow` una volta al minuto; ronfo più forte (×2.4 in grembo); carezze anche leggendo (`#fortress.reading #fzpet`). Insegna «HANGAR» sopra l'ascensore (`drawElevSign`).
- `src/72-regia-delle-storie.js` — regia: `novelScene` e `novelChoice` (non per la Storia 2) mostrano dialoghi e scelte in un riquadro sopra il mondo vivo (`.rg-box`; nella Fortezza `.rg-box.fz`); nella Fortezza i parlanti presenti (non `COMM`) diventano attori 3D (`window.__fzStage` in src/49: `actor`, `walk`, `talk`, `lookAt`, `camTo`, `pong`), le scene che iniziano con passi `fortress`/`party`/`arcade` aprono la Fortezza. `__fzArcade` avvolto: ping pong 3D contro il compagno di storia (Nara/Teo) al tavolo della galleria (tocco a tempo), Neon Racer giocato da Teo al cabinato. Protagonista fisso: `novelCast.diario` maschio, capelli e occhi castani (src/68, `hairTone`/`iris`). Aspetto 3D dei personaggi dai volti: `lookFor` usa `__faceSpec`.
- Grotta (src/49, `buildCliffPath`): stanza cubica brutalista nella roccia (`sc.caveRoom`, facce `room:1` interne visibili da fuori solo attraverso il vano, `room:2` esterne), poltrona rivolta verso il vuoto, luci a scomparsa (`sc.caveUp`, `caveUplights`); lastre del sentiero larghe quanto il passo (niente buchi). `__fzWalkAt(k)` per provarla.
- Persone nell'hangar e in piscina (src/65 `window.__hangarStage`, `__pxPerson`, `__pxLook`): figure in pixel coi colori dei volti, distese (`lie`) o in piedi, bocca che parla; in piscina (src/71 `drawPeople`) il compagno della storia nuota e risponde se lo tocchi. La regia (src/72) usa queste scene quando l'hangar o la piscina sono aperti; nelle battute `pose:'lie'` e `via:'msg'|'radio'` (chi parla non è presente).
- Camminatore (src/13 + src/55): sfocatura −30%, alone pari a mezza stella, `window.__walkerWorld` (raggio `R`) → coni d'ombra dei pianeti vicini e seconda ombra delle navi in `drawShipShadow`.
- Luoghi delle scene (src/72 `STAGES` per campagna e capitolo: `intro`/`outro`/`after[i]`/`epi` → [luogo, presenti]): 'fortress' (3D), 'hangar' e 'citadel' (set `__hangarStage.venue(tema)`, senza ascensore né decollo, chiuso a fine scena da `releaseVenue`), 'board' (a bordo: `window.__dxStage` in src/57, sprite dei personaggi davanti a te, `swap('velato','altrove')`). Le discese `deep` si completano all'apertura del baule (`pu-derelict-open`), così la scena successiva si recita a bordo. Compagni di squadra della storia con lo sprite del loro volto.
- Autodistruzione (src/49): pulsante «☢ Autodistruzione» nella stanza della grotta (doppio tocco), `S.boom`: conto alla rovescia, esplosione con le facce vere della casa che volano (`detonate`, `stepBoom`), fuoco/fumo/scintille (`drawBoomFx`), 5 s dopo la fine → mappa e «Ho fatto un brutto sogno» (voce in src/70). Nulla cambia: la scena si ricostruisce. `__fzBoom()` per provarla.
- Volti ovunque (v6.8): `window.__faceHead(m,mouth,blink)` (src/68) = testa del ritratto senza sfondo (56×58); usata sulle persone 3D della Fortezza (quad `img` in `buildPerson`, disegnato in `drawInterior` con trasformazione affine), sulle figure in pixel (`pxPerson` opzione `face`) e sugli sprite a bordo (`npcImg`, 64×64, `img2` quando parlano).
- Monolite alzato (v6.8, src/49): `LIFT=9`, `GY=-15`; mare, approdo e anelli della scogliera scendono con `LIFT`; basamento chiuso sotto la casa (`boxL(W,GY-.1,S,XN,-.72,ZN…,'ne')`); scala della porta a tre rampe alterne con pianerottoli (`buildDoorStair`, `FL`, `BW`); orbita più lontana (21/23).
- Bordi delle teste (src/68 `cleanEdges`): alfa binario + contorno scuro di 1 px; `pxPerson` con `face` non disegna più la testa in pixel sotto. Anteprima alieni con lo stesso generatore: `__alienSpec(m)` (pelle dal `hue` della specie, occhi senza bianco, creste, corna, antenne, orecchie a punta, creste frontali) e `__alienPortrait(m)`; non ancora usati in gioco.
- Volti maschili (v6.8, src/68): mascella più stretta ai lati ma mento squadrato (`jaw` 1/2), collo più largo, capelli corti, sopracciglia a volte spesse, niente ciglia nere; `beard` 0 nessuna, 1 ombra, 2 piena, 3 baffi, 4 pizzetto, 5 baffi a manubrio (baffi/pizzetto disegnati in `drawFeatures`). Occhiali per tutti (anche alieni): `glasses` 1 tondi, 2 rettangolari, 3 da sole, 4 visore, 5 mezza montatura, colori `gFrame`/`gTint`.
- Teste modellate (v6.10, src/49 `buildPerson`): ovoide a 10 spicchi × 7 anelli (`RINGS`: altezza, mezza larghezza, mezza profondità, avanzamento, squadratura — mascella più squadrata per gli uomini), naso a tre facce, orecchie, capelli come guscio sul cranio (fronte libera; ai lati fino all'orecchio, dietro fino alla nuca o più giù se lunghi), barba come guscio sulla mascella, ombra di barba come tinta delle facce basse. `HF` orienta le facce verso l'esterno rispetto al centro della testa. Donne (v6.11): `RINGS` femminili (mento sottile, zigomi pieni), occhi più grandi con ciglia e codina, sopracciglio sottile ad arco, labbro inferiore pieno, guance rosate, capelli con più volume (`SC` 1.15), ciuffo di lato, ciocche che incorniciano il viso (caschetto `hstyle` 2 corte, chignon `hstyle` 4), orecchini (`K.earring`).
- Teste 3D dipinte DISATTIVATE (v6.10, al giocatore sembravano protesi): attivabili solo con `window.__face3D=true`; in 3D si usa il volto modellato con colori, barba piena, ombra di barba, baffi/pizzetto (`K.stache`, `K.goatee`) e occhiali (`K.glasses`, `gFrame`, `gTint`) presi dal ritratto. Vecchia nota: `__faceSide(m,'right'|'left'|'back')` (src/68 `drawSide`, profilo con naso, orecchio, occhio, barba, occhiali, capelli lunghi; nuca) su quattro quad in `buildPerson` (N = direzione, U = asse sinistra→destra); i quad con immagine si scartano se girati di spalle alla telecamera. Persone in piedi mai nello stesso punto: separazione in `stepPeople` (0,62 m) e comparsa lontana dagli altri in `stagePerson`.
- `src/73-efficienza.js` — la mappa non si ridisegna quando Fortezza, hangar, piscina o abbordaggio coprono lo schermo; la Fortezza non si ridisegna sotto hangar/piscina (in prova da ~5 a ~35-60 fotogrammi al secondo). Pulsanti d'azione della Storia 3/4 specifici (`🏓 Gioca a ping pong con Nara`, `🛗 Scendi all’hangar` → `__fzHangarGo`). Test completo con l'interfaccia: /tmp/play3ui.py (non nel repo).
- `src/74-joystick-nave.js` — joystick rotondo analogico al posto della croce di frecce (`#pad.joy`, `window.__padJoy` letto nel loop di src/12 accanto a `keys`); tocco breve = ■ Ferma; al rilascio la nave si ferma e il tocco sulla mappa torna al pilota automatico
- v6.12 Piscina 3D (src/49, `window.__fzPool3D` enter/exit): `buildPool` (facce `pfloor/pwall/pglass/pbasin/pwater/pled/pobj`, misure in `PL`), `drawPool3D` sopra `drawExterior` (stesso panorama della Fortezza), vetrata su tutta la parete di fondo e sugli angoli, `stepPool` (cammini, entri in acqua camminando o toccandola, nuoto, «Sotto»), vapore `S.pool.steam`, interruttore luci/musica (`PL.sw`), porte dell'ascensore = torna su; src/65 all'arrivo a −6 chiude il pannello e chiama `__fzPool3D.enter`; src/71 resta per audio/luci/musica/nuoto (`setSwim`, `companion`)
- Grotta (v6.12): sperone di roccia attorno alla stanza (facce `room:2`), sentiero più aderente alla roccia (`rAt*1.07`), dentro la stanza movimento libero `caveFree` (dopo `sc.caveSin`), poltrona su cui sedersi; `#fzboom` con posizione forzata (prima finiva sotto il titolo)
- Abbordaggio (v6.12, src/57): niente joystick destro, si gira la visuale trascinando sullo schermo e si spara toccando (`shoot(dir,tx,ty)`, `G.shotTo`); pareti e interfaccia blu scuro; minimappa in alto a destra (`minimap`, nebbia `G.seen`)
- Regia Storia 3 (src/72 `STAGES.seme`): ogni scena nel luogo del testo (cap.1 galleria → hangar, crepa nell'hangar, a bordo con Nara dopo le discese, Lira/madre/Corvin via radio dove non sono presenti)
- `src/79-sorprese.js` — v6.21: Micu devia di rado un salto (`jump` avvolto, 2%), diplomazia del ping pong (`diplomacy` avvolto: se l'accordo commerciale sarebbe rifiutato parte una partita a 7 con `__fzArcadeMatch`), cache dei libri veri e delle lettere (`state.bookCaches`, premio all'arrivo nel sistema), navi perse in battaglia (`state.lostShips`, osservando `battle`) che diventano relitti col loro nome e diario nel baule, generatore delle lettere in bottiglia (`__bottleLetter`), `state.modelBroken` se perdi l'ammiraglia
- `src/80-guerra-e-leviatani.js` — v6.22: difese orbitali proporzionate alla minaccia (`orbitalDefenseProfile` avvolto: navi ≈ ¾ della tua formazione, potenza totale ≈ 60% della tua, × forza della fazione e allerta `state.warAlert` che sale a ogni pianeta conquistato e scende di 1 ogni 6 giorni; mai più di 9 navi né sotto i valori originali); leviatani (`window.__leviathans`, 1 sistema su 9, sulla mappa ai margini e in battaglia `b.lev`: i colpi lo fanno infuriare contro chi ha sparato, morsi con `damageCombatShip`), bestiario in src/54 (`leviathanBook`)
- `src/81-leviatani.js` — v6.23: palette di 10 specie (`LEV`: balena, serpe, manta, cingimondo, corona, medusa, spazzino, cantore, geode, pellegrino) con dieta, carattere, comportamento, corteggiamento e prole; taglia da età (`sizeAt`, 1 giorno = 1 anno); branchi in 1 sistema su 6 (`podsOf`), cingimondi attorno a 1 pianeta su 40, corona vivente attorno a 1 stella su 50, pellegrini nei sistemi di confine e in migrazione sulla mappa della galassia (wrapper di `drawGalaxy`); stagione degli amori (`season`, danza a spirale) e piccoli che seguono la madre (`calvesOf`); curiosi seguono la nave, timidi si allontanano, rancore `state.levGrudge` (15 giorni) se li colpisci; tocco = scheda breve; battaglie `b.lev` con la specie e la taglia vera. API `__levSpecies`, `__leviathans()`, `__levHere()`, `__levDbg()`
- `src/82-ecologia-e-balenieri.js` — v6.24: spazzini che mangiano solo nubi depredate (`c.looted` da `recoverWrecks` in src/47) e visitatori dopo le battaglie (`state.levVisitors`); corona molestata → brillamenti 8 giorni (`state.starRage`, colpi sulla stella in battaglia o fuocina); anello del cingimondo nel cielo della Fortezza (`window.__fzSkyRing` chiamato in `drawExterior`); colonia sui geodi vecchi; carcasse da abbordare (`carcasses`, `state.levDead`); salto -40% dove cantano le balene; cantore sentinella; pellegrini che rivelano rotte di altre galassie; balenieri (`poachTarget`, battaglia `whalerPod`, mercato dell'ambra `state.levAmber`); nave «Baleniera cosmica» (`__whaler.type`, fuocina dal tocco sul leviatano, `hunt`/`endHunt`), orfano che ti segue (`state.levPet`). src/81 espone `__levPods`, `__levAlive`, `__levPosMap`, `__levTapHook`, `__levDraw`
- `src/83-meno-chiacchiere.js` — v6.26: avvisi (`toast` avvolto: niente ripetizioni entro 20 s, gli informativi non scacciano subito un avviso importante), conferme (`authorizeHostility` chiede solo se c'è un accordo con la fazione o l'azione è irreversibile), paragrafi lunghi dei menu chiusi su due righe (`renderPanel` avvolto, classe `.pu-long`, tocco per aprire)
- `src/84-fossa-abisso-vhelnur-linea-zero.js` — v6.27: La Fossa di Vetro (arena clandestina di leviatani in un cranio, `arenaSystem`, scommesse truccate, scontri non mortali a 8 morsi `fight`, missioni `state.arena.step` 0-4: dente da una carcassa → 3 scommesse perse → cristallo vivo → scontro col leviatano allevato → liberare/comprare, rendita 1200/giorno); L'Abisso che sogna (galassia vicina che è un leviatano, occhio nel nucleo, menu al tocco in mappa galassia: respiro/ambra/sogno); Vhel'Nur (razza nata dai leviatani, navi biologiche `__vhelDraw` nautilo/seme/lanterna in 1 sistema su 11, ostili a balenieri e uccisori, `state.vhel.rep`, lingua dei leviatani → pensieri al tocco via `__levTapHook`); Linea Zero (treno delle comete su 24 sistemi, fermata ogni 90 s, biglietti con `jump(si,0)` anche senza motore via `window.__trainRide`, scene a bordo). API `window.__fossa`
- `src/85-galassia-viva.js` — v6.28: registro imprese `state.deeds` (da `finishBattle` e da `scan`), 3 rivali presi dalle dinastie (`state.live.rivals`: vita giornaliera `rivalDay`, sposi, figli, morte ed erede, sulla mappa del sistema con `spriteForShip`, dialogo `talk` che ricorda le tue imprese, brindisi/gara 🏁/consiglio/provocazione), voci al bar (`deform`, sempre più esagerate col tempo), chiacchiere dell'equipaggio (`chatter`: litigi, amori, scommesse risolte dai fatti), Radio Corvo (`bulletin`, `radioMenu`), inviti (`invite`/`party`: matrimoni, funerali, vari, compleanni; contatti in `state.live.contacts`), libri su di te e libri della Fossa/Abisso/Vhel'Nur/Linea Zero/specie rare inseriti in `fortressLoreBooks`. Fumetto `#pu-live`. Correzione: «dito fantasma» in `mapTouches` dopo i tocchi intercettati (la mappa non si spostava più). Specie rare in src/81: tessitrice, eco (cresce al contrario, `rev`), cartografo, orologiaio, matrioska (forme `weaver`/`ghost`/`map`/`clock`/`nested`, campi `cycle`/`lore`), 1 sistema su 11. API `window.__live`
- `src/86-salta-battaglie.js` — v6.29: pulsante «⏩ Salta» (`#pu-skip`) nella battaglia orbitale (`stepCombat` simulato fino all'esito) e sul pianeta (`advanceGroundFront` fino a `settleGroundBattle`; senza scontro in corso lancia assalti fino alla conquista, a truppe finite o a 15 assalti; punto di sbarco automatico con `window.__autoLanding` in src/13). API `__skipBattle`
- `src/87-pirati-bulli.js` — v6.29: tre flottiglie di 10 pirati (`state.bullies`) che vagano tra i sistemi; umore `mood()`: reputazione (`repPct`, media di `state.rep`) <80% → ti colpiscono due volte (usura) e rubano il 59% di `state.cargo` con insulti su di te, casata, navi e pianeti (`insult`); dopo 2 flottiglie battute (`state.bullies.wins`) ti evitano brontolando; con taglia `state.wanted`≥60 ti lodano. Tocco → `gangMenu` → battaglia `bullyId`; vittoria = dispersa per 15 giorni. v6.30: `mood(g)` per flottiglia: una flottiglia battuta anche una sola volta (`g.beaten`) non ti fa più danni se non la attacchi; `registerWrecks` avvolto: i loro relitti danno il doppio di minerali, crediti e merci. Fumetto `#pu-bully`. API `__bullies`
- `src/88-vuoto-raggix-migrazione.js` — v6.31: piano −9 «Sala del vuoto» (bottone in `.hc` di src/65, `FLOOR.void`, `window.__fzVoid.enter/exit`: pavimento di vetro sullo spazio del sistema dell'ammiraglia, stella `stellarColors`, pianeti `biomeColors`, puntino della nave, trascina/sdraiati); vetri a raggi X (pulsante `#fzxray` solo dentro, `S.xray`; src/49 chiama `window.__fzXray` tra `drawGiant` e `drawInterior`, ossa del gigante da `S.xrayGiant` salvate in `drawGiant`, scheletri di leviatani in cielo, costole della montagna); migrazione della Fortezza una volta per stagione (90 giorni, `state.fzMigr`), di notte, verso un altro pianeta posseduto non gassoso: cinematica dal tetto e `openFortress` sul nuovo `state.fortressHome` (`window.__fzMigrate(key)` per provarla)
- `src/89-rivolte-versi-voci.js` — v6.32: rivolte a rovescio rare (`state.revolt`, al massimo una ogni 40 giorni, 1,5% al giorno; pianeta nemico entro 4200 → 3 giorni per arrivare, `welcome` = pianeta tuo senza combattere; in ritardo: ribelli impiccati o «traditore», 🔥 in mappa galassia; `window.__revolt`); versi dei leviatani (`window.__levCall(k,vol,taglia)`, al tocco tramite `__levTapHook` e ambientali vicino ai branchi); voce dei Vhel'Nur (`window.__vhelSay`, agganciata a `openMenu('vhel')`, ai `toast` delle loro azioni e a `deployBattle` contro di loro)
- `src/90-audio-leviatani.js` — dati audio in base64 (~1,3 MB): `__levCallsData` (25 versi, AudioLDM 2 + eco) e `__vhelVoiceData` (9 battute, Kokoro + voce profonda ed eco). Pipeline in docs/versi-leviatani.md. Non leggerlo.
- Leviatani delle altre galassie (src/81, v6.32): 10 specie `far:1` (radicante, ammonite, fioritura, specchio, sciame, bastione, pettine, seppia, brina, ombra; forme nuove `tree`/`spiral`/`bloom`/`shard`/`swarm`/`turtle`/`void`, rifiniture `comb`/`chroma`/`frost`), solo nei sistemi con `galaxyOfSystem(si)>=0`, quattro specie per galassia, una in un sistema su tre
- `src/91-atto-libero-ordini.js` — v6.33: codice «attolibero» (pulsante 🔑 Codice aggiunto al menu `newGame` via `openMenu`, `localStorage pu_attolibero`) → «🎬 Atto libero»: storia → capitolo → missione, `startAt` riparte da zero (salvataggio automatico spostato in uno slot), avvia la campagna senza scena del cap.1 (`startChapter` sospeso), scelte passate casuali (`randomPast`: tratti, flag, bond), flotta di 5 da guerra (ammiraglia compresa) + 6 mercantili, 30.000 cr; `addFleetShip` avvolto: mercantili nuovi in «Commercio misto»; coda degli ordini (`sh.orderQueue`, `setShipRole` avvolto: se la nave è impegnata l'ordine va in coda e parte a viaggio concluso, riquadro nel menu Ordini con «Esegui subito»/«Svuota»). API `window.__atto`. Bozza navi pirata per civiltà in docs/navi-pirata-bozza.js (non ancora in gioco)
- `src/92-navi-pirata-baleniere.js` — v6.34: sprite disegnati da codice per navi pirata (`pirateSprite`: sloop/brig/galleon, vele solari, vele-membrana o pannelli solari secondo `civStyle`, cannoni laser laterali) e baleniere (`whalerSprite2`: hunter/whaler/factory), ridotti a 96×112 con `exhausts` (`fit`); modelli nuovi Sloop/Brigantino/Galeone pirata (`pcls`) e Cacciatrice di leviatani/Nave-fattoria baleniera (`wcls`, `whaler:true`), la Baleniera cosmica di src/82 prende `wcls:'whaler'`; `spriteForShip` avvolto (colore/stile dalla civiltà `ship.civ` del sistema di nascita), `npcSprite` avvolto per il ruolo 'Pirata' (pirati del traffico, battaglie, bulli), bracconieri di src/82 con `window.__whalerSprite`
- `src/92` v6.35: vele solari (`shipSpeed` avvolto, navi `pcls` fino a +40% vicino alla stella, `__solarSail()`), bordata (`stepCombat` avvolto: nemico sul fianco entro 600 → 3/5/7 colpi rossi `#ff5a3a`, ricarica 5/6/7 s; anche i pirati nemici, `pirateCls` assegnato in `deployBattle`)
- `src/93-campionato-leviatani.js` — v6.35: Campionato dei Leviatani in `state.champ.si` (sistema fuori da storie/missioni, non nel treno, non nella Fossa), quadrato grande 9 pianeti (`geo`), 72 navi a pettine (`standList`, metà pirati/baleniere), filo con segnalatori; stagioni a eliminazione di 8 (`newSeason`, `current`, `record`, albo d'oro `C.roll`), padroni NPC veri (rivali di src/85, dinastie, Madama Sale, Vhel'Nur) con scuderia `C.stable`; iscrizione del leviatano allevato (1.500 cr, premio 15.000); motore in coordinate locali −1..1: `KIT` per specie, `ABIL` (30 abilità con animazioni `drawFx`), stati, filo che dà la scossa, morsi, rottami, antenato evocato, HUD/commento, comandi ⚡🛡️🔥⏩ per il tuo; suoni con segmenti dei versi (`voice`) e folla (`crowd`); fuori dal sistema un incontro al giorno simulato. API `window.__champ`
- `src/93` v6.36: cinque leghe (`TIERS`: Coppa delle Lune, Trofeo del Filo, Corona delle Maree, Gran Premio dell’Abisso, Campionato Supremo) in `state.champs[0..4]` (il vecchio `state.champ` diventa la lega 1), ognuna in un sistema di un settore angolare diverso della galassia (`champSystem(i)`), lega corrente `LI` (`setLeague`); iscrizione e premi crescenti (crediti, navi, pianeti del sistema con `givePrize`), avversari NPC più anziani e più forti (`age`, `bonus`), la lega i+1 si sblocca vincendo la lega i (`playerWins`, `unlocked`); menu «🗺️ Le cinque leghe»; 🏟️ col numero in mappa galassia
- `src/94-equilibrio-navi-da-guerra.js` — v6.36: prezzi a cascata +50% per modello (militari 2.000→10.125, pirati 2.400→5.400, baleniere 2.600→5.850 con potenza ×0,7) e potenza nella stessa proporzione; `deployBattle` avvolto: per le navi militari della tua flotta scafo = 85×k e fuoco (inverso di `output`) = 41×k, k = potenza/42 × moduli: la forza è proporzionale al prezzo
- `src/70-voci-storia-4.js` — voci della Storia 4 (stessa pipeline di src/67; effetti: Teo bambino più acuto, Teo dell’Altrove più grave con eco, Velato distorto)

## Fortezza della solitudine (src/49-…)

- Interno: `buildRoom` (piano terra) + `buildUpper` (scala, libreria sotto la scala, piano di sopra). Facce con `lvl` 0/1/2(scala).
- Esterno: `buildOutside` (legno) / `buildBrutal`; mare: `drawSea`, `stepSpray`. Audio: oggetto `Snd`.
- Direzione artistica: docs/art-direction-fortezza.md
- Cielo: `drawDeck` (coltre di nubi su un piano, trama periodica con livelli sfocati, palette `DECK_PAL` per clima). Panorama coi colori reali del pianeta: `env.pal` in `siteFor` (via `window.__globeColor` in src/13).
- Sentiero sulla scogliera: `buildDoorStair` (scala di legno dalla porta al pianoro) + `buildCliffPath` (mare → approdo; senza mare → grotta col fuoco, `sc.caveFire`). Percorso a piedi in `sc.walkRoute`.
- Porta: tocco → `openDoor` / `stepDoor` (anta che gira, vano `doorgap`) → `enterWalk`; camminata `stepWalk`/`walkCam`, si rientra tornando alla porta (`leaveWalk`).
- Dal piano di sopra i gradini sotto il solaio sono ritagliati sul vano scala (`it.below` in `drawInterior`).
- v5.9.5: esterno sempre monolitico (`buildBrutal`: ala ovest piena, tetto alto `RT`, pianoro a quota `GY`=-6), LED caldi sulle scale (`sc.leds`, facce con `led`), resa cinematografica `cinema()`, porta che si spalanca da dentro (`tapDoor`, `stepGust`, `S.wet`).
- v5.9.9: gigante di 130 m che si china alle vetrate (`drawGiant`, `giantPose`, `__fzGiant()` per provarlo); canto di balena al posto del verso etereo (`Snd.call`, max 1 ogni 3 min, ≤6 s).
- v5.9.13: monolite allargato anche verso sud (`MS`, nicchia d'ingresso `NX0..NX1`, la scala parte da `sc.nicheZ`); galleria interna nell'ala ovest (`GAL`, `buildGallery`, varco in fondo alla parete ovest, movimento in `stepMove`).
- v5.9.14: interni +15% (`ROOM` ±3.45 × ±2.875; mobili fermi, pareti e oggetti a muro seguono `ROOM`, scala `ST` legata a `ROOM.z0`), tavolo da ping pong nella galleria (`sc.pong`), colonna sonora muta per tutta la visita (`muteGame(true)` in `openFortress`; suona solo il jukebox).
- Modellino dell'ammiraglia sopra la libreria: `buildFlagshipModel` (posizione `MODEL`, luce calda in `lightAt`).
- Libri: `buildBooks` (50 classici + lore fino a `LIB_TOTAL`), `throwAway` / `putBack`, libri buttati in `state.booksThrown`.

## Cantiere (src/29-script.js)
- Linea con una postazione per tipo di modulo (`stationsFor`, ordine in `model.order`), tempi per postazione `stationDays`, minimo `MIN_DAYS`=25 giorni (5 minuti). Tocco sulla canvas → `stationEditor` (tipo, quantità, qualità). `ui.view` 'design'/'order'.
- Curvatura nel sistema (src/30): salta se una nave in formazione ha il modulo; menu d'arrivo ritardato con `window.__warpBusyUntil`.

## Token moduli (src/35-script.js)
- Per nave: 10 + categoria + 2×classe + 2×licenza + grado del capitano + artefatti. `shipTokenInfo(i)`, `relTokensLeft(ship)`, `tokenTableHtml()`.

## v6.13
- Aggiorna flotta (src/12 `fleetUpgradeMenu`): niente tabella dei token; gruppi `fam:<categoria>`/`type:<modello>` in `selectedFleet`, più moduli (caselle) e livelli (+1…max) in un tocco con `fleetBatchPlan(entries,ids,steps,dry)`.
- Estrazione nelle fasce di relitti (src/37 `rummage`): icona aspiratore, imbuto e frammenti risucchiati 3× più grandi, fascio al 50%; src/47: pezzi aspirati ×3, cono del raggio traente al 50%.
- Piscina 3D (src/49): nessuno in acqua senza festa; con la festa fino a 6 bagnanti (`partySwimmers`, `S.pool.swimmers`) col costume, corpo visibile sotto il pelo dell'acqua (`drawSwimmers`), tocco sulla testa → conversazione (`openTalk` con `POOL_OPEN`).
- Gigante della Storia 3 (src/49 `__fzGiantStory`, cue in src/72 `show`): la battuta «Sul vetro passa un'ombra enorme…» lo fa passare davvero lungo le vetrate, chinato verso la roccia.
- `src/75-obiettivo-in-fortezza.js`: riquadro obiettivo in alto a destra nella Fortezza/hangar con pulsante d'azione; gli ospiti arrivano da soli dopo ~14 s, Nara/Teo ti chiamano al tavolo.
- Volti (src/68): Nara in hangar/piscina usa il ritratto disegnato a mano ritagliato a ovale (`__faceHead`), labbra che si muovono nei dialoghi anche senza voce (`simUntil` nel tick); protagonista `diario` pelle chiara e senza occhiali. Hangar (src/65): volti disegnati a piena risoluzione su una canvas sovrapposta (`cvF`, `hiFace`, opzione `faceOut` di `pxPerson`).

## v6.14
- Ala alta della Fortezza (src/49, costanti `WG`): arco senza porta al piano di sopra tra jukebox e cabinati (`archWall`/`archReveal`, la canna fumaria non sporge più), terrazzino sul vuoto della galleria, scala di 8 gradini lungo il muro est fino al pianerottolo (quota `WG.BF`=4,6), camera da letto sopra la galleria (`buildWing`): letto con la testata contro la vetrata nord, vetrata ovest a lato, ringhiera sul vano scala, camino grande il doppio (`firebox` con `fireAt`/`fireK`), lucernario sul vano scala, filo di lampadine (`sc.wire`/`sc.bulbs`, `drawBulbs`). Luce `lightWing`.
- Zone delle facce (`f.zone`: 'g' galleria, 's' vano scala, 'b' camera): `wingZone`/`wingClips` in `drawInterior` mostrano le altre zone solo attraverso arco, vuoto sulla galleria e ringhiera (clip sul canvas). Movimento: `sc.wing`, `stepWing`, `wingOk` (rettangoli calpestabili), `wingFloor`, `SOLIDW`.
- Vetrate da 1 m dal pavimento in su con cemento scuro sotto (`sillWalls`, `WG.SILL`), anche da fuori; tetto del monolite rifatto a blocchi attorno alla camera (vetrate rientranti `win`) e ciminiera sopra il camino della camera.
- Storia 3/4: dopo 10 s fermo compare «📍 Portami lì» (src/75, `window.__fzPlace('pong'|'elev'|'room')`).
- `src/76-prestazioni-adattive.js`: misura i fotogrammi e alleggerisce per gradi (`window.__puLite` 0-3: `__mapDprCap`, trame/risoluzione della Fortezza via `perfTick`, ombre CSS) e torna indietro quando è fluido, con isteresi. APK: priorità al thread grafico, WebView `RENDERER_PRIORITY_IMPORTANT`, frequenza dello schermo più alta, `appCategory="game"`/`isGame`, modalità di gioco Android → `window.__androidGameMode`.

## v6.15
- Galleria a doppia altezza fino al pavimento della camera (`WG.BF`): niente muro tra scala e galleria, ringhiere sul lato della scala e del terrazzino; il clip 'void' ora unisce le aperture orizzontali e il piano verticale x=`WG.BX` (poligoni con verso positivo).
- `drawInterior`: dal piano di sopra il piano terra si vede solo attraverso il vano scala (clip `hole`), e dal piano terra gli oggetti del piano di sopra pure (niente panorama nei buchi).
- Esterni in cemento grigio scuro (`K`, `Kd` in `buildBrutal`, trama `concrete` per shell/roof); muro sud +1 m verso fuori (passaggio della porta), ala ovest +1 m (`MW`), tetto del monolite +4 m (`RT`). Davanzali interni sotto le vetrate grigio scuro (`SILLC`, trama concrete).

## v6.16
- Lucernario del vano scala allargato di 1 m (`WG.NW`) sopra la stanza del jukebox: nicchia nel soffitto del piano di sopra fino al vetro (facce lvl 1, soffitto e travi partono da x0+NW); pozzo nel tetto alzato sopra il vetro con le pareti di cemento (zona 'k', visibile dal piano di sopra, dal vano scala, dalla camera attraverso la ringhiera e dalla galleria attraverso il vuoto); tetto esterno con il pozzo più largo.
- Terrazzino: soletta di 40 cm con i bordi chiusi, trave di bordo e mensole di cemento verso il muro (zona 'g').
- v6.16b · Spessore: `quad` aggiunge a ogni parete/pavimento/soffitto un retro 10 cm più indietro (`THICK`, facce `back`, non suddivise); gradini della scala dell'ala pieni con alzate chiuse.

## v6.17
- Camino del piano terra passante (src/49, `FH`, `wallXHole`): niente petto/canna, apertura nel muro tra soggiorno e galleria con cornice di pietra, due facce `firebox` (una per lato, quella della galleria in zona 'g'); fiamme disegnate come immagine nel vano (`drawFlames`: lingue sinuose a punta, braci, ceppi), usate anche dal camino della camera.
- Solaio tra i piani spesso (soffitto del piano terra a h-0,12, bordi del vano scala su tre lati); gradini della scala di casa spessi 10 cm.
- src/75: riquadro della storia piccolo e semitrasparente sotto il titolo, a sinistra, senza coprire i pulsanti.

## v6.18
- Galleria: tolte le mensole sotto il terrazzino; canna fumaria dritta dal camino passante fino al solaio.
- Gigante della Storia 3 (`giantPose` con `G.story`): cammina dritto fino al centro delle vetrate, si ferma e solo allora si china.
- Feste: la conversazione si apre solo con un tocco breve sulla testa (`S.pendTalk` gestito in `endLook`, `hitPerson` solo testa), non trascinando per guardarsi intorno.
- Piscina: bagnanti in costume (`pxPerson` opzione `swim`: pelle, bikini o boxer col colore del costume).

## v6.19
- Galleria open space sul soggiorno (`GAL.dz0/dz1` su tutta la parete, resta il camino passante con la canna); grande libreria a tutta altezza sulla parete ovest della galleria al posto delle teche (`sc.bigLib`, tocco → `openShelf` con i libri veri, `hitBigLib`), con scala da biblioteca.
- Esterno: sommità chiuse dei muretti sotto le vetrate.
- src/75: «✅ Missione completata · Ora: …» dentro la Fortezza quando un passo della storia si chiude, e si prosegue senza uscire.
- src/55 `overlay`: in eclisse si scurisce solo la sagoma della nave (`darkFor`), prima si scuriva un quadrato di mappa. src/76: navi della famiglia Commercio più strette del 15% ai fianchi (wrapper di `spriteForShip`, scarichi riallineati).

## v6.20
- Muri spessi 1 m (src/49 `buildReveals`, costanti `REV`/`LAMA`): dietro ogni vetrata (galleria, soggiorno, piano di sopra, camera) davanzale, architrave e spalle profondi 1 m e lame di cemento da 10 cm allineate ai montanti; facce `rev` (luce del giorno, escluse dal ridisegno dell'interno visto da fuori). Esterno coerente: `XN`/`ZN` a 1 m dal vetro, muri pieni sotto le vetrate al posto di terrazzino e parapetto, lame da 10 cm (anche alla camera), spalla sud della vetrata est.
- Tolto il muro dietro i cabinati (niente più `archWall` a `ROOM.x0`): ringhiere sul bordo del solaio, lungo la scala dell'ala e sul pianerottolo; clip `arch` = tutta la parete x0 da U a `WG.BT`; passaggio verso il terrazzino `WG.PZ0..PZ1`. Filo di lampadine appeso sotto il lucernario.
- Lucernario della stanza dei cabinati largo 2 m (`WG.NW`=2).
- Camera: parete ovest piena con la libreria (`sc.bedLib`, tocco in `hitBigLib`), poltrona davanti al camino; da fuori niente vetrata ovest.
- Hangar: un set di scena rimasto aperto senza scena diventa l'hangar vero dopo 2,5 s (src/65); il passo `hangar` vale anche se sei già giù (src/66 `inHangar`).

## v6.21
- src/49: dono del gigante (`state.giantVisits`, `state.giantGift` sul davanzale profondo, `drawGift`/`hitGift`/`takeGift`; dalla 5ª visita rivela 3 sistemi), visite più frequenti di notte; jukebox (`jukeOmen`): per pianeta un brano chiama la balena (`Snd.call`) e uno fa arrivare il gigante; bottiglia all'approdo sul mare (`bottle`, una al giorno al massimo, lettera aperta nel lettore dei libri, `b.letter`); modellino legato alla nave (`modelLook`: usura motori → crepe, ala scheggiata, ugelli spenti; nave perduta → spezzato per 3 giorni; si ricostruisce dal vivo con `f.model`).
- src/54: un terzo dei misteri e bestiari ha l'ultima pagina a matita con un sistema (`b.secret`), letto → `__bookSecret`.
- src/60: `__fzArcadeMatch({name,short},cb)` partita secca a 7 contro un avversario; uscire = sconfitta.

## v6.23
- Leviatani spostati da src/80 a src/81 (vedi sopra); bestiario per specie e per esemplare in src/54 (`leviathanBook`).
- Detriti (src/47): i rottami sciolti non spariscono più a fine battaglia: inerzia con attrito minimo, dopo ~10 minuti (`born`) confluiscono nella nube più vicina (`gatherTarget`/`absorb`, oppure ne nasce una dove si radunano); il raggio traente parte in tutte le direzioni (impulso ad anello, prende anche i rottami sciolti entro ~2000).
- Camminatori: opacità −20% (`drawWalkerFigure` in src/13).

## v6.24
- Leviatani ridisegnati (src/81: `spineOf`/`bodyPath`/`bodyFill`, sagome lisce con chiaroscuro, pinne, creste, bioluminescenza; anelli con `drawRing`); nomi deterministici (`nameFor`). Tavola delle specie: /home/claude/t/palette.py (non nel repo) disegna con `__levDraw`.
- Ecologia e balenieri in src/82 (vedi sopra).

## v6.25
- Leviatano allevato in battaglia (src/82, `b.pet`): non muore mai (i colpi lo attraversano). (v6.26: resta per sempre; dopo 8 colpi presi si allontana dalla battaglia, `P.out`; niente più partenza a 180 giorni né per colpi amici.) Piccolo (<30 giorni) si nasconde dietro l'ammiraglia, se i nemici lo colpiscono la flotta fa +30% danni per 6 s (`damageCombatShip` avvolto); giovane (<120) morde i nemici vicini all'ammiraglia; adulto: morsi più forti + dono di specie (balena scudo che assorbe i colpi nemici, spazzino mangia i rottami nemici e ripara la nave più danneggiata, cantore fa fallire il 25% dei colpi nemici). Colpito dai tuoi: non combatte più per quella battaglia (`sulk`), dopo 5 volte se ne va. A 180 giorni è adulto e torna libero (`petLeave`, `state.levPetGone`). Stadio sull'etichetta in mappa.

## v6.26
- Leviatano allevato: dopo 8 colpi (`PET_HITS`) esce dalla battaglia, altrimenti resta; mai più partenze definitive.
- Fuocina: forza di trazione della formazione (`pullOf`: stiva/45 per nave, ×1,5 le baleniere) contro `pullNeed(taglia)=(taglia/70)^1,75`; i leviatani da ~350 in su chiedono 15-20 navi. Il menu mostra la trazione e blocca il lancio se non basta.
- Meno lungaggini: src/83 (avvisi, conferme, paragrafi); scritte d'aiuto della Fortezza solo la prima volta (`hintOnce`, `state.hintSeen`); cantiere `MIN_DAYS`=5; accordi rifiutati: si riprova il giorno dopo.
- Biblioteca: racconti sui leviatani (`leviathanTale` in src/54: l'orfano, l'ultima fuocina, il canto, la città sul dorso, la carcassa, i pellegrini, la stella arrabbiata, gli spazzini).
