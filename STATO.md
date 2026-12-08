# Zars — stato del progetto

Questo file dice a che punto siamo. Si aggiorna alla fine di ogni fase.

**Ultimo aggiornamento:** 8 dicembre 2026
**Siamo qui:** versione 0.10. Dopo la fase "gioco lungo" (Nucleo fino al 10) sono arrivati i primi
ritocchi chiesti giocando, gli **effetti sonori** e la **colonna sonora originale**.
Tutta la parte "tecnica" (tocchi, audio, grafica) è stata provata da te su iPhone e **confermata**.
**Si sta sistemando il gameplay** con le tue osservazioni dalla partita vera (per ora: cibo e fonderie).
La prossima fase grande resta la Fase 2: mappa della Cintura e viaggi.

---

## 1. Il gioco in due righe

Zars è un gestionale rilassato. Hai un avamposto su un asteroide nella Cintura del sole Zars:
scavi la roccia, coltivi sotto le cupole, arrivano coloni, costruisci macchine che lavorano
da sole e fai crescere il Nucleo di livello. Lo scopo non è "scappare": è **diventare sempre più grandi**.

Il giro è sempre: raccogli → costruisci → migliora → automatizza → espanditi.

## 2. Regole fisse (decise da te, non si toccano)

- Niente soldi veri, niente gemme, niente attese messe apposta per farti pagare.
- Timer corti: al massimo un paio di minuti. Andando avanti il gioco diventa più veloce, non più lento.
- Il tempo va avanti **solo mentre giochi**. Chiudi la pagina = tutto fermo.
- Nessun nemico, nessun combattimento.
- Sempre qualcosa di nuovo da sbloccare ogni pochi minuti, mai muri.
- Deve andare bene su iPad, iPhone (Safari) e PC; col dito e col mouse; in verticale e in orizzontale.
- Grafica fatta col codice, nessuna immagine esterna, nessuna "build" complicata.
- Salvataggio automatico nel browser + tasto per esportare/importare la partita come codice di testo.
- Pausa e velocità ×1 / ×2 / ×3.
- Tutti i numeri di bilanciamento in un solo file: `js/config.js`.
- Tema, mondo, nomi e personaggi originali (le meccaniche si possono prendere da altri giochi).

## 3. Cosa è fatto

**Il gioco (versione 0.10)**
- Asteroide "Casa" a griglia: 9 colonne, fino a 16 righe, **5 strati**: Crosta, Mantello, Profondo, Abisso, Cuore.
  104 rocce da scavare, 14 filoni che non finiscono mai, tasche di minerale.
- Scavo con il robot Briciola: fila di scavo, **trapani Mk1 → Mk5** (ognuno buca uno strato più duro).
- **16 risorse**: regolite, ghiaccio, ferro grezzo, rame grezzo, silicio, titanio grezzo, zarsite,
  lingotti di ferro, rame, vetro, acciaio, titanio, componenti, circuiti, cibo, dati.
- **11 edifici**, tutti fino al **livello 10**: Nucleo, Cupola, Hangar (superficie); Alloggio, Fonderia,
  Magazzino, Officina, Laboratorio, Serra idroponica, Stazione robot (nelle grotte); Trivella (sui filoni).
- **Nucleo dal livello 1 al 10**: decide quanti edifici puoi avere, a che livello possono salire,
  e sblocca colture, ricette, trapani ed edifici nuovi. Ogni livello ha qualcosa di nuovo.
- Coloni: arrivano se ci sono letti e cibo, mangiano, lavorano negli edifici. Dal livello 4 degli edifici
  si possono mettere **più lavoratori nello stesso posto** (2 = velocità doppia). I **robot** lavorano e non mangiano.
- Macchine con ricette (7 in tutto), coda a mano e limite "fermati quando ne hai N".
- **6 colture**: alghe, patate di roccia, fagioli lunari, pomodori nani, grano stellare, zucche giganti.
- **Ricerche**: il Laboratorio produce Dati; con i Dati compri 8 ricerche da 5 livelli l'una
  (scavo, raccolti, fonderie, officine, trivelle, spazio, razioni, dati).
- **Spazio**: ogni risorsa ha un tetto. Dal Nucleo 6 in su i costi grossi non ci stanno senza Magazzini
  migliori, e il gioco lo dice chiaro.
- **50 obiettivi** in fila con premio. A metà c'è la navicella (pronta per la Fase 2), l'ultimo è una Cupola al livello 10.
- Pausa, ×1/×2/×3, salvataggio automatico ogni 10 secondi, esporta/importa con codice (`ZARS1:...`).
- Le partite salvate con la versione vecchia si aprono lo stesso: tengono scavi ed edifici e sotto trovano la roccia nuova.

**Suoni e musica (versioni 0.3 – 0.5)**
- Effetti sonori fatti col codice (`js/audio.js`), stile vecchi videogiochi: tocchi, roccia che si rompe,
  filone scoperto, raccolto, costruzione finita, colono che arriva, premio, Nucleo che sale di livello, errore...
- Dal menu si sceglie il volume, separato per suoni e musica: spento, basso, medio, alto
  (la scelta resta su quel dispositivo). Si parte da "medio".
- **Colonna sonora originale** (tua, fatta insieme a Claude con Python): `audio/zars-tema.mp3`.
  Dura 2 minuti e 36, è in do maggiore a circa 86 battiti al minuto, finisce sfumando e poi ricomincia.
  Parte al primo tocco, gira a ripetizione senza buchi e si ferma da sola quando la pagina non si vede.
- Il file originale (FLAC, 10 MB) non è nel progetto: quello del gioco è una copia leggera (MP3, 2 MB)
  abbassata a volume da sottofondo. L'originale tienilo tu da parte.

**Ritocchi fatti dopo le prime partite (8/12 sera)**
- Nelle macchine, senza limite c'è scritto "mai" (prima "sempre").
- Pannello del filone: tolta una X in più che non faceva niente e corretto un "+undefined".
- Cupola o serra col raccolto pronto: il primo tocco raccoglie e basta, il pannello si apre col tocco dopo.
- **Tocchi che non venivano presi su iPhone** (bisognava premere 2-3 volte): la barra in alto veniva riscritta
  una ventina di volte al secondo, e Safari, se la pagina cambia mentre tocchi, non fa valere il tocco.
  Ora la barra si aggiorna "sul posto" (da 112 riscritture in 6 secondi a 2), i tasti scattano appena alzi
  il dito senza aspettare il "click" del browser, e sulla scena un tocco che scivola di qualche pixel vale lo stesso.
- **Audio che non ripartiva** dopo essere usciti da Safari e rientrati (serviva ricaricare la pagina):
  su iPhone il mixer dell'audio a volte resta muto anche se dice di essere acceso. Ora al rientro il gioco
  controlla se l'audio va davvero (guarda se il suo orologio avanza) e, se è incantato, al primo tocco lo
  ricrea: i suoni tornano e la musica riprende da dov'era.
- **Filone di regolite:** era disegnato uguale al silicio (gli mancava il suo disegno). Ora è un mucchio
  di sassi marroncini, come la sua icona; il silicio resta a cristalli bianchi.
- **Taccuino degli obiettivi:** la striscia dell'obiettivo occupava troppo. Ora c'è un tasto col taccuino
  accanto alla pausa: la apre e la chiude (c'è anche una X sulla striscia). Da chiusa, quando un obiettivo
  è pronto il tasto prende il bordo giallo e un numerino. La scelta resta salvata nella partita.

**Gameplay: cibo e fonderie (versione 0.10, dalle tue osservazioni al Nucleo 5)**
- Il problema: eri sempre pieno di cibo anche con le cupole lasciate indietro, quindi le ricerche sul cibo
  non servivano; e con 3 fonderie per 4 cose da fondere dovevi cambiare ricetta di continuo
  (grezzo fermo al tetto, lingotti che mancano).
- **Cibo: bisogna stare al passo.**
  - I coloni mangiano 1 cibo ogni 10 secondi (prima 20).
  - Le piante crescono sempre alla stessa velocità: non prendono più il bonus del Nucleo
    (che resta per macchine, trivelle e laboratorio) e non rallentano se i coloni hanno fame.
  - Le colture migliori vogliono anche una Cupola (o Serra) abbastanza alta: patate liv. 2, fagioli liv. 3,
    pomodori liv. 5, grano liv. 7, zucche liv. 9.
  - Meno cupole e serre ai livelli alti (cupole 4 fino al Nucleo 6, poi 5, e 6 al Nucleo 10; serre 1, poi 2
    dal Nucleo 9), così ognuna conta di più.
  - Risultato, con le case piene: cupole al livello del Nucleo = circa 1,3–1,5 volte il consumo;
    un livello indietro = circa 1,15; due livelli indietro = in pari (non metti più da parte niente,
    quindi non paghi i livelli del Nucleo); tre indietro = fame.
  - Nei pannelli di cupole e serre (e toccando il cibo o i coloni in alto) c'è scritto quanto cibo
    produci e quanto ne mangiano.
- **Fonderie: una in più dal Nucleo 4**, così ce n'è una per ogni cosa da fondere
  (3 al Nucleo 4, 4 al 5, 5 al 6 e 7, 6 all'8, 7 al 9 e 10).
- Controllo col giocatore automatico: finisce in 3h43 come prima, circa 380 acquisti, attesa più lunga
  meno di 7 minuti, i coloni non restano mai senza cibo.

**Quanto dura**
- Il giocatore automatico (`tools/bot.js`), che non sbaglia e non si ferma mai, finisce i 50 obiettivi
  in **circa 3 ore e 40** a velocità ×1, con 365 acquisti (uno ogni 37 secondi) e mai più di 7–8 minuti
  senza comprare niente. Una persona vera ci mette più o meno il doppio, e dopo resta da portare tutto al massimo.
- I timer di costruzione non superano mai i 2 minuti.

**Grafica (pixel art, approvata)**
- 1 cella = 16×16 pixel, ingranditi di un numero intero, mai sfocati. 16 colori in tutto.
- Asteroide irregolare con gobbe e crateri, 5 strati di colori diversi, blocchi "a mattone" per le rocce
  che puoi scavare, grotte scure per quelle scavate.
- Disegnini per tutto: Briciola, Nucleo (cresce in altezza, prende parabola, pannelli solari, luci e bandierina),
  Cupola con le piantine, Hangar e navicella, Alloggio, Fonderia, Magazzino, Officina, Laboratorio, Serra,
  Stazione robot, Trivella, filoni, caschetti dei lavoratori, icone 8×8 di tutte le risorse.
- Sfondo: colore pieno, stelle a puntini, un pianeta con l'anello, il sole come dischetto.
- Interfaccia a pannelli pieni, bordi spessi, angoli netti, font a pixel Jersey 15.

**Confermato da te sul telefono (iPhone, Safari — 8/12 sera, versione 0.9)**
- I tocchi sono istantanei: non serve più premere due o tre volte.
- L'audio dopo essere usciti da Safari: con un cambio veloce riparte subito da solo; dopo un'assenza più
  lunga riparte al primo tocco. Va bene così.
- Il volume è giusto (livelli attuali: effetti 0.3 / 0.5 / 0.8, musica 0.1 / 0.22 / 0.45).
- La colonna sonora "ci sta da Dio".
- Il taccuino degli obiettivi è perfetto. Nota: la X per chiuderlo deve restare piccola (ora è 28×24 pixel).
- Il disegno nuovo della regolite va benissimo.
- Lo stile pixel art piace "un sacco": si tiene per tutto.
- La scena che si intravede dietro la barra in alto quando si trascina la vista: va bene così, per ora.

**Controlli fatti a ogni fase**
- `node tools/bot.js`: partita intera, durata, attese, controllo che ogni costo stia nei magazzini.
- `node tools/prova.js`: browser vero col "dito" — scavo, costruzione, raccolto, salvataggio e ricarica,
  esporta/importa, partita vecchia, laboratorio e ricerche, più lavoratori, verticale/orizzontale/PC, zero errori.

## 4. Cosa manca (in ordine)

1. **Fase 2 — la Cintura:** mappa degli asteroidi, viaggi con la navicella, altri asteroidi con risorse
   diverse. Più lontano da casa = minerali più rari. Nuovi livelli del Nucleo (oltre il 10) che chiedono
   le risorse degli altri asteroidi.
2. **Fase 3 — i razzetti:** un "molo" da costruire su tutti e due gli asteroidi, e razzetti da carico
   che fanno avanti e indietro portando solo materiali.
3. **Gameplay: in attesa delle tue osservazioni** (stai giocando la partita vera, eri al Nucleo 3-4).
   Cose che ho notato io e che restano da valutare:
   - i messaggi compaiono sotto la barra in alto e per qualche secondo coprono Nucleo e cupole
     (spostarli in basso?);
   - a fine partita il materiale grezzo avanza e i lingotti scarseggiano: va bene (è un invito a
     migliorare le Fonderie), ma si può addolcire;
   - un tasto "fai quello che manca di più" per le macchine, se cambiare ricetta a mano stanca;
   - il bilanciamento è stato misurato solo col giocatore automatico: come si sente giocando lo dici tu;
   - idea: un limite già impostato per le ricette che consumano lingotti (acciaio, circuiti), così una
     fonderia messa sull'acciaio non si mangia tutto il ferro senza avvisare;
   - il margine del cibo ai livelli alti (8–10) è stretto, circa 1,3: da riguardare quando ci arrivi.
   Cose chiuse (non servono più): la fascia dietro la barra in alto (va bene senza); volumi e suoni (confermati).
4. Più avanti: altre idee tue.

## 5. Decisioni prese

**Idea e mondo**
- Scelta l'idea "La Cintura": stazione su un asteroide centrale, in una cintura di asteroidi. Nome del gioco: **Zars**.
- Rarità: più lontano da casa = più raro; dentro ogni asteroide, più in profondità = meglio.
- Niente cavi tra asteroidi. Prima ti costruisci una **navicella** per spostarti; poi un edificio da mettere
  su tutti e due gli asteroidi che crea **razzetti da carico** che fanno la spola da soli.
- Nessun "razzo gigante per andarsene": si cresce e basta, a livelli come i municipi di Clash of Clans
  (10 per cominciare, poi se ne aggiungono).
- Il cibo cresce in cupole/serre "lunari" e serve a mantenere i coloni.
- Il robot che scava si chiama Briciola.

**Come allungare il gioco (deciso l'8/12: "un'ora è pochissimo")**
- Più cose da costruire e migliorare, **mai** timer più lunghi (costruzioni max 2 minuti).
- Più strutture: da 8 a 11 tipi di edificio, fino a 8 Alloggi, 8 Magazzini, 6 Fonderie, 5 Officine, 14 Trivelle.
- I costi dal livello 5 in su crescono parecchio, ma cresce anche tutto quello che produci.
- Il Nucleo da solo non costa mai più di qualche minuto di attesa: il tempo sta nei tanti acquisti piccoli.
- La zarsite resta rara: il suo filone (nel Cuore) si estrae 6 volte più piano degli altri.

**Stile grafico (deciso l'8/12, approvato lo stesso giorno: "mi piace un sacco, tienilo per tutto")**
- **Pixel art**, tutto su griglia (16×16 per cella), ingrandito senza sfocare.
- Palette di **16 colori**, definiti in un solo posto (`js/palette.js`). Nessun altro colore nel gioco.
- Niente sfumature, niente bagliori, niente riflessi di lente, niente trasparenze o vetro nei menu.
- Sfondo spaziale semplice: colore pieno, stelle a puntini, un pianeta lontano disegnato.
- Interfaccia a pannelli pieni, bordi spessi, angoli netti, font con carattere.
- Font: **Jersey 15** (licenza libera SIL OFL, file dentro `fonts/`, nessun collegamento esterno).
  Il primo font provato (Pixelify Sans) è stato scartato: il 5 sembrava una S.
- Dietro alle finestre la scena è coperta da un "retino" a scacchi di pixel, non da un velo trasparente.

**La palette**

| Nome | Colore | A cosa serve |
|---|---|---|
| notte | `#10121c` | lo spazio, i contorni |
| ombra | `#2b2f45` | grotte, fondo dei pannelli |
| ardesia | `#4c5274` | roccia profonda, bordi |
| grigio | `#8b93af` | metallo, testo secondario |
| bianco | `#f0ead8` | scafi, stelle, testo |
| sabbia | `#d7b98a` | crosta |
| terra | `#a5774f` | mantello |
| bruno | `#6e4a3c` | roccia scura, terriccio |
| arancio | `#e8823a` | ferro, strisce, tasti |
| giallo | `#f4cf5a` | luci, premi, selezione |
| rosso | `#d4504a` | avvisi, lucine |
| verde | `#63b35c` | piante, "ok" |
| turchese | `#3fb9a9` | rame grezzo |
| cielo | `#8fd6f2` | ghiaccio, vetro |
| blu | `#3d68b8` | titanio, ombre del vetro |
| viola | `#9a62e0` | zarsite |

**Suoni e musica (deciso l'8/12)**
- Effetti sonori fatti col codice, come la grafica: nessun file. Suoni corti e bassi di volume, mai più di dieci al secondo.
- La produzione automatica non fa rumore (sarebbe un frastuono): suonano le cose che fai tu e gli eventi importanti.
- La musica è la tua colonna sonora originale, come file dentro il progetto.
- La musica deve stare **sotto** gli effetti: è un sottofondo (dopo la prima prova era "veramente troppo alta").
  Musica ed effetti passano dallo stesso mixer, così il volume si regola dal menu su ogni dispositivo.
- Su iPhone/iPad, **col telefono in silenzioso tace tutto**, musica compresa (chiesto l'8/12).
- Tutti i volumi dimezzati rispetto alla prima taratura (chiesto l'8/12): i tre livelli valgono
  0.3 / 0.5 / 0.8 per gli effetti e 0.1 / 0.22 / 0.45 per la musica (stanno in `js/config.js`).

**Il cibo (deciso l'8/12 notte: "chi trascura deve proprio avere problemi")**
- Cupole e serre vanno tenute al passo con le case. Tenerle al livello del Nucleo deve bastare con un po'
  di margine; lasciarle indietro di due o tre livelli no.
- Le ricerche sul cibo e i robot (che non mangiano) devono servire a qualcosa: servono a darsi margine.
- Niente morti: senza cibo i coloni lavorano a metà velocità e non ne arrivano di nuovi.

**La filiera (deciso l'8/12 notte)**
- Andando avanti, le cose vecchie devono andare da sole: una fonderia per ricetta, senza dover cambiare
  ricetta a mano di continuo.

**Regole di gioco decise strada facendo**
- La produzione automatica si ferma quando il magazzino è pieno; quello che prendi a mano entra sempre.
- Smontare un edificio ridà indietro tutto quello che è costato.
- Le macchine con un colono hanno un limite di produzione regolabile.
- Due lavoratori nello stesso edificio = velocità doppia (tre = tripla). Cupole e serre ne vogliono uno solo.
- Senza cibo i coloni lavorano a metà velocità: non muore nessuno.
- Il livello delle ricerche dipende dal livello del Laboratorio (1, 3, 5, 7, 9).
- Gli obiettivi si aggiungono solo in fondo alla lista, mai in mezzo (altrimenti le partite salvate si confondono).

**Tocchi e interfaccia (regole imparate l'8/12, valgono per tutto quello che arriva)**
- Mai riscrivere pezzi di pagina di continuo: i numeri che cambiano spesso si aggiornano "sul posto".
  Un pezzo di pagina si rifà solo quando cambia davvero la sua forma.
- I tasti scattano quando il dito si alza (non sul "click" del browser, che su iPhone a volte non arriva).
- Sulla scena conta la cella sotto il dito nel momento in cui si appoggia; diventa un trascinamento solo oltre 18 pixel.
- Audio: non fidarsi di quello che il mixer dice di sé. Si controlla che vada davvero, e se no si rifà durante un tocco.

**Tecnica e modo di lavorare**
- File semplici caricati in ordine da `index.html`, niente moduli e niente build: funziona anche aprendo il file.
- Nomi e commenti in italiano, perché `js/config.js` lo modifichi tu.
- Il salvataggio ha un numero di versione (ora 2): quando il gioco cambia, le partite vecchie vengono aggiornate.
- Si lavora sul ramo `claude/sweet-meitner-55jx7f`; **a fine fase la versione buona va su `main`** (deciso l'8/12).
  GitHub Pages pubblica da `main`.
- A fine di ogni fase: prove automatiche, commit, push, `STATO.md` aggiornato.

## 6. File principali

| File | Cosa c'è dentro |
|---|---|
| `index.html` | la pagina: carica tutto nell'ordine giusto |
| `css/style.css` | l'aspetto di barra in alto, pannelli, tasti, finestre |
| `js/palette.js` | **i 16 colori** (unico posto) |
| `js/config.js` | **tutti i numeri**: costi, tempi, livelli, ricette, ricerche, asteroide, obiettivi |
| `js/sprites.js` | i disegnini a pixel, scritti lettera per lettera |
| `js/render.js` | disegna la scena (cielo, asteroide, celle, edifici, Briciola, effetti) |
| `js/ui.js` | barra in alto, obiettivo, pannelli, messaggi, menu, tocchi |
| `js/game.js` | le regole (scavo, edifici, coloni, macchine, ricerche, obiettivi). Non tocca la pagina |
| `js/world.js` | come è fatto un asteroide (la griglia di celle) |
| `js/state.js` | partita nuova, salva, carica, esporta, importa, aggiornamento delle partite vecchie |
| `js/icons.js` | trasforma i disegnini 8×8 in icone per i pannelli |
| `js/audio.js` | gli effetti sonori (fatti col codice) e il lettore della musica |
| `js/util.js` | piccoli attrezzi (eventi, numeri a caso ripetibili...) |
| `js/main.js` | avvio e "battito" del gioco (il tempo che passa) |
| `audio/zars-tema.mp3` | la colonna sonora (copia leggera dell'originale) |
| `fonts/` | il font Jersey 15 e la sua licenza |
| `tools/bot.js` | giocatore automatico: `node tools/bot.js` dice quanto dura la partita e dove si aspetta |
| `tools/prova.js` | prova automatica nel browser (serve Playwright) |
| `tools/salvataggio-v1.txt` | una partita della versione vecchia, usata dalla prova |
| `tools/disegni.html` | una pagina che mostra tutti i disegnini ingranditi |
| `README.md` | due righe su cos'è e come si apre |
| `STATO.md` | questo file |

## 7. Come si prova

- Sul computer: nella cartella del gioco `python3 -m http.server 8765`, poi apri `http://localhost:8765`.
- Dalla console del browser: `ZARS.debug.avanti(60)` fa passare 60 secondi, `ZARS.debug.dai('ferro', 50)` regala risorse.
- `node tools/bot.js` → tempi degli obiettivi con un giocatore perfetto (`--acquisti` per vedere ogni acquisto).
- `node tools/prova.js` → la prova col "dito" (con il server acceso).
- Per cambiare un numero: aprire `js/config.js`, cambiarlo, ricaricare la pagina. Poi `node tools/bot.js`
  per vedere se la partita resta scorrevole.

## 8. Pubblicazione

- GitHub Pages: **Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.**
  Indirizzo: `https://parifede.github.io/zars/`
- Dopo ogni fase `main` viene aggiornato; Pages si rinnova da solo in un minuto o due.
  Se sul telefono vedi ancora la versione vecchia, ricarica la pagina (i file hanno un numero di versione
  proprio per evitare che il browser tenga quelli vecchi).
