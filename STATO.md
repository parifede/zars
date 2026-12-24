# Zars — stato del progetto

Questo file dice a che punto siamo. Si aggiorna alla fine di ogni fase.

**Ultimo aggiornamento:** 24 dicembre 2026
**Dove si gioca:** https://parifede.github.io/zars/ — un posto solo, versione **1.2.1**.
**Siamo qui:** il gioco è completo (100 obiettivi, finale col **Faro di Zars**) e il 24/12, dopo la tua prova
della 1.0, è stato **ribilanciato**: meno edifici ma più grandi, la ricerca come leva principale, cibo e coloni tarati.
In più: schermata iniziale con tre mondi, elenco degli edifici uguali, dieci stili di gioco per misurare.
- **Il carattere di Zars** (pixel, colori, interfaccia, parole, suoni, metodo) è in `IDENTITA.md`.
- **L'elenco delle versioni**, con cosa cambia e come è stata provata ognuna, è in `VERSIONI.md`.
- **Le partite di prima della 1.2 vengono adeguate da sole**: gli edifici di troppo vengono smontati e torna
  indietro tutto quello che erano costati; al primo avvio il gioco lo spiega. Una copia com'era resta nel browser.
- **Resta da fare, e lo puoi fare solo tu:** giocarla. Il ribilanciamento è misurato col giocatore automatico
  (dieci stili) e con le prove nel browser; su un dispositivo vero hai confermato lo zoom (1.0.1), il resto no.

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

**Il gioco com'è adesso (versione 1.2.1)**
- **Schermata iniziale**: titolo, "Gioca", "Opzioni", due quadratini per musica e suoni; dietro, il gioco sfocato
  che si muove. "Gioca" porta alla scelta tra **tre mondi**, ognuno col suo salvataggio.
- **Quattro asteroidi**: Casa (il centro, con tutti i macchinari) e tre miniere che la riforniscono: Scheggia
  (ferro), Brina (ghiaccio, silicio, titanio, aurite), Tizzone (rame, aurite, tizzonite; ci lavorano solo i robot).
- **20 risorse**, **12 tipi di edificio** fino al **livello 20**, **Nucleo dall'1 al 20** in due blocchi.
- **Pochi edifici, grandi** (dalla 1.2): una Fonderia per ogni cosa da fondere (6), un'Officina per ogni cosa da
  montare (3), 6 Alloggi, 6 Magazzini, 2 Laboratori, 2 Serre, 1 Stazione robot, 6 Cupole, una Trivella per filone.
  Una colonia al Nucleo 20 ha 49 edifici a Casa (prima 84). Salendo di livello ogni edificio dà di più:
  una Fonderia arriva a 10 posti di lavoro, un Alloggio a 42 letti, un Magazzino a 425 mila pezzi di spazio.
- **La ricerca è la leva principale**: ogni livello vale +20% (prima +10%) per Fonderie, Officine, Trivelle,
  razzetti, Laboratori e spazio. 9 ricerche; "Carburante speciale" (razzetti più veloci) ha preso il posto di
  quella di Briciola.
- **Coloni e letti**: i letti sono più o meno quanti i posti di lavoro (da 1,00 a 1,28 volte), quindi ogni
  colono serve. Prima a fine partita c'erano quasi il doppio dei lavoratori che servivano.
- **Cibo**: con cupole e serre al passo col Nucleo si produce 1,25–1,55 volte quello che si mangia; le due ricerche
  sul cibo danno al massimo un altro 35% (prima più del doppio).
- **Scavo** col robot Briciola e trapani dal Mk1 al Mk7; **navicella** con la stiva; **Moli e razzetti**;
  **lavoratori in trasferta**; 9 colture; 9 ricette.
- **100 obiettivi** con premio. Otto chiedono "tutti a un certo livello" o tanta ricerca; gli ultimi cinque sono
  i pezzi del **Faro di Zars**, il finale. Dopo si continua a giocare; nel menu "La tua colonia" mostra i numeri.
- **Per non fare tutto a mano**: dal pannello di un edificio il tasto **"Elenco"** mostra tutti quelli dello stesso
  tipo; da lì si migliorano (anche tutti insieme) e si spostano i lavoratori. Con tanti posti ci sono i tasti
  "Nessuno" e "Tutti quelli che ci stanno".
- **"Quanto entra, quanto esce"**: toccando una risorsa in alto si vede chi la produce, chi la consuma e perché è ferma.
- **Zoom** ×1 ×2 ×3 che non sgrana; **targhette del livello** blu (si può migliorare) e verdi (al massimo per ora).
- **I limiti delle macchine** ("Fermati quando ne hai") sono una parte dello spazio in magazzino: 5, 10, 25, 50,
  75% o "mai". Crescono da soli con Nucleo e Magazzini. Chi consuma lingotti (acciaio, componenti, circuiti,
  celle) parte dal 10%, così non si mangia regolite, ferro e rame.
- **Misure della 1.2** (dieci stili di gioco, `node tools/stili.js`): tutti finiscono. Il giocatore "normale":
  Nucleo 10 in 2h30, Nucleo 20 in **9h16**, Faro in **9h55**, attesa più lunga **2:55**, mai fame, 12% di lavoratori
  fermi in media, niente ammucchiato. In cinque varianti del "normale": Nucleo 20 tra 9h16 e 9h24.
  Il "completista" (porta tutto al massimo prima di ogni Nucleo, come giochi tu): 20h20.

*Da qui in giù c'è la storia: come ci si è arrivati, una fase alla volta (la più vecchia è questa qui sotto).*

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

**"Quanto entra, quanto esce" e rapporti a ogni asteroide (versione 0.16, sul ramo di prova)**
- Chiesto da te il 9/12: il giocatore deve potersi bilanciare da solo, senza dipendere dai numeri del bot.
- Toccando una risorsa in alto si apre il suo **quadro**: entra/esce al minuto, chi la produce, chi la consuma,
  e un avviso semplice se è al tetto o finita. Bordo arancione = al tetto, bordo rosso = finita e attesa da una macchina.
  Ogni edificio ha la riga "Al minuto"; il Molo lontano confronta trivelle e razzetto.
  Nel codice: `G.flussoEdificio`, `G.portataRazzo`, `G.flussi`, `G.statoRisorse` (in `js/game.js`).
- Rapporti rifatti a ogni asteroide: più Fonderie permesse (6, 7, 8, 9, 10, poi fino a 14), razzetti che portano
  quello che danno le trivelle del loro asteroide (`molo.portata`, pezzi al minuto), Scheggia al 67% (`resa`).
- Misure: 9h19 fino al Nucleo 20, attesa più lunga 3:35, mai fame, nessun minerale ammucchiato oltre il 15%,
  cibo 24%. Con cinque giocatori automatici un po' diversi: da 8h05 a 9h34, attese sempre sotto i 4 minuti.
- Da qui il bilanciamento lo fa il giocatore automatico con le regole; tu hai smesso di provare le versioni
  intermedie e giocherai da zero quando te lo dico.

**Bilanciamento con la regola della durata (versione 0.15, sul ramo di prova)**
- Partenza 7h38 con ghiaccio 61%, silicio 55%, ferro grezzo 49%, Dati 38% ammucchiati.
- Arrivo: **8h22**, attesa più lunga **3:00**, ghiaccio 22%, ferro grezzo 21%, silicio e Dati sotto il 15%.
- Nel gioco: l'oro chiede anche 3 ghiaccio (le macchine lasciano alle piante quello per riseminare); i costi
  11–20 chiedono anche vetro e più acciaio (1,6 volte il titanio); Nucleo, edifici e Moli 11–20 un po' meno
  cari e sei obiettivi in più.
- Nel giocatore automatico: spende i Dati quando traboccano; migliora le macchine quando aspetta un lingotto
  mentre il grezzo abbonda.
- Resta aperto: il cibo ammucchiato al 60% (non toccato: è la scorta di sicurezza).
- Scartati perché rompevano la regola: acciaio a 1,8 volte (attese di 7 minuti), oro con 4 ghiaccio (10h07 e 13 minuti).

**Hai finito la 0.11 (9/12): cosa ha detto la tua partita, e la 0.14.1**
- Finiti tutti i 50 obiettivi su `main`. Dal Nucleo 8 alla fine circa 80 minuti di gioco (a ×3).
- Osservazioni tue: regolite la più scarsa al Nucleo 8–9; a fine partita grezzi a zero e lingotti a migliaia;
  ghiaccio finito al Nucleo 10; 37 lavoratori su 122 fermi; robot inutili; un Laboratorio solo non basta alla fine.
- Bug trovato da te: numero lunghissimo raccogliendo a mano (corretto nella 0.14.1).
- 0.14.1: raccolto intero, avviso del ghiaccio, regolite senza il +40%, acciaio del secondo blocco abbassato,
  su Tizzone solo robot.

**Il secondo blocco, Nucleo 11–20 (versione 0.14, sul ramo di prova — prima stesura)**
- Regola: il blocco 1–10 si fa con Casa; il blocco 11–20 chiede **oro** (dall'aurite) e **celle di energia**
  (tizzonite + acciaio + zarsite), che si trovano solo sugli altri asteroidi.
- I numeri dei livelli 11–20 sono stati generati da quelli del livello 10 (costi +22% a livello, regolite +20%)
  e poi scritti in `js/config.js` come numeri veri, ritoccabili a mano.
- A parità di livello vale ancora 2 trivelle = 1 fonderia (controllo: `node tools/rapporti.js 2`).
- Tizzone (Hangar 3, 100 s): rame, aurite, tizzonite. Trapano Mk6 (Nucleo 10) e Mk7 (Nucleo 12).
- Ricerche a 10 livelli (non quelle sul cibo), Laboratori fino a 4, colture nuove al Nucleo 12, 15, 18.
- Misure: giocatore automatico fino al Nucleo 20 in 8h24, 1181 acquisti, attesa più lunga 5:57, mai fame.
- Da sentire giocando: il ritmo del blocco, e se ghiaccio, silicio e Dati restano ammucchiati.

**Fase 2, la Cintura (versione 0.13, sul ramo di prova)**
- L'idea: Casa resta il centro con tutti i macchinari; gli altri asteroidi sono **miniere** che la riforniscono.
  Prima a mano (la navicella porta Briciola e riporta il bottino in stiva), poi in automatico (moli e razzetti).
- **Mappa**: tasto in alto quando hai la navicella. Riga per asteroide: "Guarda" e "Vola qui".
- **Navicella**: `st.volo` dice dov'è e dove va; Briciola è sempre con lei. Si scava solo dove sono loro.
  Lontano da Casa il bottino va nella **stiva** (`st.stiva`), che si scarica da sola tornando.
- **Asteroidi**: Scheggia (ferro, Hangar 1, 30 s) e Brina (ghiaccio, silicio, titanio, Hangar 2, 60 s).
  Roccia a strati sempre più duri (durezza 3–6). Si creano la prima volta che ci arrivi.
- **Hangar** a 4 livelli (Nucleo 4, 6, 8, 10): stiva 150/350/800/1800, motore ×1/1,3/1,6/2.
- **Molo** (Nucleo 6): a Casa decide quante rotte; lontano ha deposito, razzetto e posti per i lavoratori.
  Il razzetto carica dal deposito solo quello che a Casa ha ancora posto, vola, scarica, torna.
- **Trasferta**: dal Molo lontano si chiamano lavoratori liberi di Casa (coloni o robot). Contano come
  occupati a Casa e lavorano nelle Trivelle di quell'asteroide.
- **Tutto si paga da Casa**: la barra in alto mostra sempre le risorse di Casa. Lontano da Casa i riquadri
  a sinistra dicono dove sei e quanto c'è in stiva.
- **Obiettivi per nome**: ogni obiettivo ha un `id`; la partita ricorda quelli fatti (`st.fatte`).
  9 obiettivi nuovi inseriti in mezzo. Salvataggio alla versione 3 (le partite vecchie si aggiornano da sole).
- **Versione di prova**: aperta da una cartella `prova/` usa un salvataggio separato e può copiare la partita vera.
- Misure: giocatore automatico 3h01, 547 acquisti, attesa più lunga 3:15, mai fame.

**Gameplay: acciaio e tempi (versioni 0.12 e 0.12.1, sul ramo di prova)**
- 0.12: costi e spazio dal livello 5 in su +40% (le ricerche no), perché la 0.11 era diventata troppo svelta.
  Aumenti più forti riportavano attese di 7–9 minuti.
- 0.12.1: acciaio da 10 a 5 secondi. Giocando al Nucleo 6-8 avevi migliaia di tutto e pochissimo acciaio:
  quasi ogni costo dei livelli 5–8 lo chiede ed era la ricetta più lenta.
  Ora 1 fonderia di ferro regge giusta 1 fonderia di acciaio + 1 officina.

**Gameplay: catene e ritmo (versione 0.11, dalle tue osservazioni al Nucleo 5-6)**
- Il problema: il grezzo restava ammucchiato al tetto (rame, silicio e titanio per il 60–65% del tempo),
  i lingotti mancavano sempre, c'erano livelli lunghissimi (7→8 più di un'ora) e attese fino a 7 minuti.
  E la ricerca che fa scavare Briciola più in fretta non serviva, con l'asteroide ormai tutto scavato.
- Metodo (deciso col tuo assistente): **un numero alla volta**, e dopo ogni cambio il giocatore automatico
  rigioca tutta la partita e si confronta prima/dopo.
- **La regola delle catene:** a parità di livello, **2 trivelle danno il grezzo che fonde 1 fonderia**,
  e **1 fonderia di lingotti tiene in piedi le macchine che vengono dopo**. Si controlla con
  `node tools/rapporti.js`, che stampa la tabella.
- Cosa è cambiato, in ordine:
  1. Ricerca "Punte al diamante" (Briciola) **tolta** dal Laboratorio; al suo posto **"Cantieri rapidi"**
     (costruzioni e miglioramenti finiscono prima, +15% a livello). Chi aveva già comprato la vecchia
     si ritrova gli stessi livelli nella nuova. La vecchia torna quando ci saranno altri asteroidi.
  2. Lingotto di ferro: da 6 a **3 secondi**.
  3. Lingotto di rame: da 7 a **3 secondi**.
  4. Acciaio: **1 lingotto di ferro** invece di 2 (più 2 regolite).
  5. Vetro: da 8 a **3 secondi**.
  6. Lingotto di titanio: da 12 a **6 secondi**.
  7. I filoni di **regolite rendono il doppio** (era lei il vero tappo da metà partita in poi).
  8. I filoni di **ghiaccio rendono la metà** (ne arrivava 5 volte quello che serve alle piante).
  9. I filoni di **titanio rendono la metà** (così anche per il titanio 2 trivelle = 1 fonderia).
  10. Obiettivo "Sapere è potere" (16 ricerche) spostato **dopo** il Nucleo 8 (prima teneva fermi al 7).
  11. Trivelle: velocità dei livelli alti allineata alle fonderie (prima restavano indietro fino al 28%).
  - Prova scartata: alzare il costo del Nucleo 7 per allungare il livello 6→7 (non cambiava niente).
- Risultato col giocatore automatico (prima → dopo):
  - grezzo ammucchiato: ferro 31% → 5%, rame 65% → 4%, silicio 66% → 2%, titanio 61% → 0%, ghiaccio 71% → 6%;
  - livelli: 4→5 da 25 a 16 minuti, 5→6 da 24 a 14, 7→8 da 77 a 14, 9→10 da 47 a 32;
  - attesa più lunga senza acquisti: da 6:42 a 2:47; un acquisto ogni 17 secondi (prima 35);
  - partita intera: da 3h43 a **2h02** (i buchi sono stati tolti, non riempiti);
  - i coloni non restano mai senza cibo.
- Cose da sapere: il livello 6→7 è corto (3–4 minuti per il giocatore automatico); il cibo resta spesso
  pieno (28% del tempo) perché è la scorta di sicurezza e serve a pagare i livelli del Nucleo.
- Anche il giocatore automatico è stato corretto: non potenzia più le trivelle di un minerale che ha già
  mezzo magazzino pieno, e le potenzia subito se a una fonderia manca il grezzo.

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
  in **circa 2 ore** a velocità ×1 (versione 0.11; erano 3 ore e 40 nella 0.10), con 424 acquisti
  (uno ogni 17 secondi) e mai più di 3 minuti senza comprare niente. Una persona vera ci mette più o
  meno il doppio, e dopo resta da portare tutto al massimo.
- Se la partita sembra troppo svelta: si alzano i costi dei livelli alti in `js/config.js`
  (il giocatore automatico ha un interruttore per provarlo senza toccare il file: `ZARS_SCALA`).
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

## 4. Cosa manca

1. **Giocarla tu.** Da guardare soprattutto: se con meno edifici il gioco annoia meno andando avanti; se il cibo
   ora va seguito; se i coloni servono tutti; se la ricerca "si sente"; la schermata iniziale e i mondi sul tablet.
2. **Se qualcosa non torna** si ritocca: i numeri stanno in `js/config.js`, e `node tools/stili.js` dice subito
   come cambia la partita per dieci modi di giocare diversi.

**Cose che ho deciso io e che puoi farmi cambiare:**
- lo sfondo della schermata iniziale è **sfocato**, come avevi chiesto: è l'unico punto del gioco con una sfocatura;
- sul tastone c'è scritto "Gioca" (non "Giocatore singolo");
- nelle partite adeguate restano gli edifici **più alti di livello**; le Cupole non vengono toccate;
- gli otto obiettivi nuovi ("tutte e sei le Fonderie al 10", "48 livelli di ricerca"...) servono ad allungare
  la partita con tanti acquisti medi invece di pochi grossi;
- il Faro costa circa come un livello del Nucleo per pezzo.

**Sa di non essere perfetto:**
- le misure del giocatore automatico **ballano**: per una differenza minima (1.2.1) il "normale" è passato da 9h16
  a 9h50 fino al Nucleo 20, e due varianti su cinque hanno avuto una volta un'attesa sopra i 4 minuti:
  4:51 prima del Nucleo 10 (circuiti spesi altrove mentre li metteva da parte) e 4:20 prima dell'ultimo pezzo del
  Faro (60 mila Dati subito dopo aver fatto ricerca). **Da guardare:** se succede anche a te, si abbassano i
  circuiti del Nucleo 10 o i Dati dell'Accensione;
- quattro stili "estremi" hanno ancora attese sopra i 4 minuti (chi vuole solo letti, chi trascura il cibo,
  chi migliora solo le macchine, e il completista una volta, all'inizio). Il giocatore normale no;
- chi resta fermo a un livello del Nucleo senza comprare niente vede ancora il cibo salire, più piano di prima;
- la zarsite resta la risorsa più lenta: negli ultimi livelli del Nucleo ne serve il 25% in meno di prima.

**Idee lasciate fuori** (potrebbero servire a un seguito): un terzo blocco di livelli (21–30); altre ricerche
(letti a castello, robot migliori); lavoratori nei Moli; un uso continuo per il cibo ("i cantieri mangiano").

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

**La Cintura (deciso il 9/12, su tua indicazione "decidi tu")**
- Casa è il centro: fonderie, officine e tutto il resto stanno lì. Gli altri asteroidi sono miniere.
- Più lontano = roccia più dura e minerali più ricchi. Ogni asteroide ha uno strato che si apre solo
  con un trapano migliore, così ci si torna.
- Prima a mano, poi in automatico: navicella con stiva, poi moli e razzetti.
- In trasferta va chi è libero, colono o robot: niente cibo da spedire, restano a carico di Casa.
  Su Tizzone (troppo caldo) vanno solo i robot: è il loro mestiere.
- I livelli salgono "a blocchi di 10": ogni blocco chiede cose che si trovano solo più lontano del precedente
  (blocco 2: oro e celle di energia, da Brina e Tizzone).
- Il lavoro nuovo si fa su un ramo di prova e passa su `main` solo dopo che l'hai visto.

**La chiusura del gioco (deciso il 24/12: "miglioriamo e terminiamo il gioco")**
- Un indirizzo solo: la versione di prova è diventata il gioco vero; la cartella `prova/` rimanda lì.
- Il gioco finisce al secondo blocco (Nucleo 20) con un progetto da costruire, il **Faro di Zars**: una luce che
  dice a tutta la Cintura che qui c'è casa. Niente "razzo per andarsene": si resta e si cresce.
- Il finale non chiude la partita: racconta i numeri e poi si continua.
- Il "carattere" di Zars va in un file a parte (`IDENTITA.md`), da riusare per i prossimi giochi.
- Il livello degli edifici non è più giallo (si confondeva): targhetta blu, o verde quando è al massimo per ora.
- Lo zoom va a passi interi (×1, ×2, ×3), per non sfocare mai i pixel. Da vicino i pixel **non ingrossano**:
  il disegno si rifà più fitto e si rifinisce da solo (deciso dopo la tua prova della 1.0: "si sgrana").
- Da vicino i numeri (targhette, numerini) crescono meno del disegno, per non coprirlo.

**Le cinque regole dei rapporti (si controllano con `node tools/rapporti.js`; rifatte il 24/12 per la 1.2)**
1. **Una Fonderia ha il doppio dei posti di una Trivella**: piena, fonde quello che danno 4 trivelle normali
   (tabella 1). A parità di livello, 1 lavoratore di Fonderia vale 2 lavoratori di Trivella.
2. **1 Fonderia di lingotti regge le macchine che vengono dopo** (tabella 2).
3. **C'è una Fonderia per ogni ricetta, e ognuna, piena, fonde tutto quello che danno i filoni collegati di quel
   minerale**, a ogni asteroide che si aggiunge (tabella 3: il numero più alto deve stare sotto 1,2).
4. **Il razzetto di un asteroide porta via quello che estraggono le sue trivelle**, a parità di livello (tabella 3).
5. **I letti sono più o meno quanti i posti di lavoro** (tabella 4: tra 0,85 e 1,30 a ogni livello del Nucleo).
Quando si aggiunge un asteroide, un filone, una ricetta o si cambiano i posti, le tabelle si rifanno.

**Meno edifici, più ricerca (deciso il 24/12, dopo la tua prova della 1.0)**
- Tu: "sono full di cibo", "ho 24 coloni liberi e non me ne faccio niente", "10 fornaci per 6 ricette",
  "piuttosto che tanti edifici, più potenziamenti", "la ricerca è la parte fondamentale".
- Una Fonderia per ricetta, 3 Officine, meno Alloggi e Magazzini ma più grandi. Niente "scorte che spingono"
  e niente bonus di vicinanza (non ti piacevano): la leva per andare più forte è la ricerca.
- Quando il gioco cambia così, **le partite vecchie si adeguano** (l'hai chiesto tu: "non ha senso che io testi
  un gioco che non è come è in realtà"). Si smonta il di più ridando tutto quello che era costato.
- Via la ricerca di Briciola (non scava quasi mai): al suo posto "Carburante speciale".

**I limiti delle macchine seguono il magazzino (deciso il 24/12, dopo la tua prova della 1.2)**
- Tu: "1000 dopo un po' diventa stretto, ci sono potenziamenti che chiedono 10.000 o più", e senza limite "finisci
  sempre la risorsa principale, perché continua all'infinito a fare il prodotto finale".
- Il limite è una parte dello spazio in magazzino (5, 10, 25, 50, 75%, "mai"): cresce da solo, non va ritoccato.
- Chi consuma lingotti o pezzi parte dal 10% (`limite` nelle ricette, in `js/config.js`); chi fonde il grezzo no.
- Se un acquisto chiede un pezzo e la macchina che lo fa è in pausa per il limite, il gioco lo dice.
- Niente filtri del browser nel gioco: la sfocatura della schermata iniziale si fa nel disegno (su iPad i filtri
  lasciavano vedere dei riquadri).

**Dieci stili di gioco (deciso il 24/12)**
- Il giocatore automatico gioca in dieci modi: normale, completista, corridore, pochi coloni, tanti coloni,
  poca ricerca, cibo trascurato, solo trivelle, solo macchine, lento. `node tools/stili.js` li mette in tabella.
- Servono a vedere dove qualcosa è inutile (lavoratori fermi, cibo che avanza), cosa si ammucchia e cosa manca.

**Il giocatore si bilancia da solo (deciso il 9/12)**
- Ogni risorsa e ogni edificio dicono quanto entra e quanto esce al minuto e perché qualcosa è fermo.
  Gli avvisi sono frasi semplici, mai tabelle.

**La regola della durata (dal 9/12; chiarita da te il 24/12: è un minimo)**
- La partita del giocatore automatico "normale" **fino al Nucleo 20 deve durare almeno 8–10 ore**. È un minimo,
  non un tetto: se dura di più, o se un completista ci mette 20 o 30 ore, va bene.
- Quando si toglie un tappo e la partita si accorcia, il tempo si recupera con **più cose da comprare o costi
  un po' più alti**, mai con attese: **nessuna attesa sopra i 4 minuti** tra un acquisto e l'altro (per il "normale").
- Dopo ogni modifica si dice **prima/dopo**: durata totale, attesa più lunga, risorse ammucchiate.
- Una risorsa che resta ammucchiata per buona parte del tempo va sistemata: o le si dà un uso, o si riduce quanto ne arriva.
- "Ammucchiata" = magazzino di Casa pieno per più dell'80%. Lo misurano `node tools/bot.js` e `node tools/stili.js`.
- La durata si guarda su **cinque varianti** del "normale" (`ZARS_BOT_OGNI=0.3 … 1.0`, più lo stile "lento") e
  sui **dieci stili**. Dalla 1.2 le varianti sono vicine tra loro (pochi minuti), perché gli obiettivi guidano di più.

**Come si bilancia (criteri del tuo assistente, 8/12)**
1. Rapporti nelle catene: quello che esce da una macchina deve essere quello che mangia la successiva.
   Regola scelta: 2 trivelle = 1 fonderia a parità di livello. Il grezzo non deve ammucchiarsi.
2. Ogni risorsa deve servire fino a fine partita.
3. Ritmo: niente buchi lunghi; o si accorciano o si riempiono di acquisti utili.
4. Un numero alla volta: dopo ogni modifica si rilancia il giocatore automatico e si guarda prima/dopo.
- Una ricerca che non serve più non resta nel Laboratorio (Briciola: torna con gli altri asteroidi,
  che avranno roccia più dura).

**Regole di gioco decise strada facendo**
- La produzione automatica si ferma quando il magazzino è pieno; quello che prendi a mano entra sempre.
- Smontare un edificio ridà indietro tutto quello che è costato.
- Le macchine con un colono hanno un limite di produzione regolabile.
- Due lavoratori nello stesso edificio = velocità doppia (tre = tripla). Cupole e serre ne vogliono uno solo.
- Senza cibo i coloni lavorano a metà velocità: non muore nessuno.
- Il livello delle ricerche dipende dal livello del Laboratorio (1, 3, 5, 7, 9).
- Gli obiettivi hanno un nome interno (`id`) che non si cambia mai: la partita ricorda quelli fatti per nome,
  quindi dalla 0.13 se ne possono aggiungere anche in mezzo alla lista.
- I filoni non rendono tutti uguale: regolite il doppio, ghiaccio e titanio la metà, zarsite un sesto.

**Tocchi e interfaccia (regole imparate l'8/12, valgono per tutto quello che arriva)**
- Mai riscrivere pezzi di pagina di continuo: i numeri che cambiano spesso si aggiornano "sul posto".
  Un pezzo di pagina si rifà solo quando cambia davvero la sua forma.
- I tasti scattano quando il dito si alza (non sul "click" del browser, che su iPhone a volte non arriva).
- Sulla scena conta la cella sotto il dito nel momento in cui si appoggia; diventa un trascinamento solo oltre 18 pixel.
- Audio: non fidarsi di quello che il mixer dice di sé. Si controlla che vada davvero, e se no si rifà durante un tocco.

**Tecnica e modo di lavorare**
- File semplici caricati in ordine da `index.html`, niente moduli e niente build: funziona anche aprendo il file.
- Nomi e commenti in italiano, perché `js/config.js` lo modifichi tu.
- Il salvataggio ha un numero di versione (2 fino alla 0.12, 3 dalla 0.13, 4 dalla 1.2): quando il gioco cambia, le partite vecchie
  vengono aggiornate. Una partita aggiornata non si riapre con una versione più vecchia.
- Il lavoro si fa sul ramo `claude/fase-2`, una versione per commit, con l'elenco in `VERSIONI.md`.
  Dal 24/12 `main` (che GitHub Pages pubblica) è la copia di quel ramo: si aggiorna con `git merge` quando una
  versione è finita e provata. I salvataggi dei tre mondi sono `zars-salvataggio`, `zars-salvataggio-2` e `-3`; quello della vecchia prova
  (`zars-salvataggio-prova`), se c'è, compare nella scelta dei mondi e si può mettere in un mondo vuoto.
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
| `js/titolo.js` | la schermata iniziale e la scelta del mondo |
| `js/main.js` | avvio e "battito" del gioco (il tempo che passa) |
| `audio/zars-tema.mp3` | la colonna sonora (copia leggera dell'originale) |
| `fonts/` | il font Jersey 15 e la sua licenza |
| `tools/bot.js` | giocatore automatico: `node tools/bot.js` dice quanto dura la partita, dove si aspetta e cosa si ammucchia |
| `tools/rapporti.js` | le tabelle delle cinque regole dei rapporti: `node tools/rapporti.js` |
| `tools/stili.js` | dieci stili di gioco in tabella: `node tools/stili.js` (un paio di minuti) |
| `tools/prova.js` | prova automatica nel browser (serve Playwright) |
| `tools/prova-regole.js` | prova delle regole (Cintura, flussi, Faro) senza browser: `node tools/prova-regole.js` |
| `tools/salvataggio-v2.txt` | una partita al Nucleo 6 della versione 0.12, usata dalle prove della Cintura |
| `VERSIONI.md` | l'elenco delle versioni: cosa cambia e come è stata provata ognuna |
| `tools/salvataggio-v1.txt` | una partita della versione vecchia, usata dalla prova |
| `tools/disegni.html` | una pagina che mostra tutti i disegnini ingranditi |
| `README.md` | due righe su cos'è e come si apre |
| `STATO.md` | questo file |
| `IDENTITA.md` | **il carattere di Zars**: cosa lo rende riconoscibile, da riusare nei prossimi giochi |
| `prova/index.html` | due righe che rimandano al gioco vero (lì c'era la versione di prova) |

## 7. Come si prova

- Sul computer: nella cartella del gioco `python3 -m http.server 8765`, poi apri `http://localhost:8765`.
  Con `?gioca` in fondo all'indirizzo si salta la schermata iniziale e si entra nell'ultimo mondo.
- Dalla console del browser: `ZARS.debug.avanti(60)` fa passare 60 secondi, `ZARS.debug.dai('ferro', 50)` regala risorse.
- `node tools/bot.js` → tempi degli obiettivi con un giocatore perfetto (`--acquisti` per vedere ogni acquisto).
  In fondo dice per quanto tempo ogni risorsa è rimasta ammucchiata (magazzino pieno oltre l'80%).
- `node tools/rapporti.js` → le tabelle dei rapporti (cinque regole).
- `node tools/stili.js` → dieci modi di giocare: chi finisce, in quanto, attese, lavoratori fermi, cibo, cosa si ammucchia e cosa manca.
- `node tools/prova.js` → la prova col "dito" (con il server acceso).
- `node tools/prova-regole.js` → le regole (Cintura, flussi, Faro), in un secondo, senza browser.
- Per cambiare un numero: aprire `js/config.js`, cambiarlo, ricaricare la pagina. Poi `node tools/bot.js`
  per vedere se la partita resta scorrevole.

## 8. Pubblicazione

- GitHub Pages: **Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.**
  Indirizzo: `https://parifede.github.io/zars/`
- Quando una versione è finita `main` viene aggiornato; Pages si rinnova da solo in un minuto o due.
  Se sul telefono vedi ancora la versione vecchia, ricarica la pagina (i file hanno un numero di versione
  proprio per evitare che il browser tenga quelli vecchi).
