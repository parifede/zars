# Il carattere di Zars

Questo file raccoglie **quello che rende Zars riconoscibile**: come si presenta, come parla, come suona,
come si gioca e come è fatto. Serve per i prossimi giochi: se un gioco nuovo rispetta queste pagine,
chi ha giocato a Zars lo riconosce al primo sguardo, anche se il tema è tutt'altro.

Non è la storia del progetto (quella è in `STATO.md`) e non è l'elenco delle versioni (`VERSIONI.md`).
È il "marchio di fabbrica". Ogni regola dice anche **in che file di Zars si trova l'esempio**.

---

## 1. In una frase

Giochi **rilassati, in pixel art**, che stanno in una pagina web, si giocano col dito un po' alla volta,
**non chiedono soldi e non fanno aspettare**, e spiegano sempre al giocatore cosa sta succedendo e perché.

## 2. Le promesse al giocatore

Sono le regole che non si toccano. Vengono prima della grafica.

- **Niente soldi veri**, niente gemme, niente attese messe apposta per far pagare.
- **Timer corti**: una costruzione dura al massimo 2 minuti. Andando avanti il gioco va più svelto, non più lento.
- **Il tempo passa solo mentre giochi.** Chiudi la pagina e tutto si ferma: niente ansia di "tornare a controllare".
- **Nessun nemico**, nessun combattimento, nessuno muore. Chi trascura qualcosa resta indietro, non perde tutto.
- **Sempre qualcosa di nuovo** da sbloccare ogni pochi minuti. Mai un muro.
- **Il gioco si allunga con più cose da fare**, mai con attese più lunghe.
- **C'è un finale vero**, e dopo il finale si può continuare a giocare.
- Funziona su **iPhone, iPad e PC**, col dito e col mouse, in verticale e in orizzontale.
- **Salva da solo**, e la partita si può esportare e importare come codice di testo.
- **Pausa** e velocità **×1 / ×2 / ×3**.

## 3. L'aspetto

### 3.1 Pixel art, senza eccezioni

- Tutto è disegnato su una **griglia**: una cella del mondo = **16×16 pixel**; le icone sono **8×8**.
- La scena si disegna piccola e poi si **ingrandisce di un numero intero** (2, 3, 4...). Mai mezzi pixel, mai sfocature.
- **Lo zoom non ingrossa i pixel**: va a passi interi (×2, ×3) e la scena si ridisegna più fitta, rifinendo curve e
  linee oblique senza colori nuovi (`rifinisci` in `js/render.js`). Da vicino i numeri crescono meno del disegno.
- **16 colori in tutto**, scritti in un solo file (`js/palette.js`). Nessun altro colore, né nella scena né nei menu.
- **Vietati**: sfumature, bagliori, ombre morbide, trasparenze, effetto vetro, angoli arrotondati, riflessi di lente.
  **Una sola eccezione, voluta:** nella schermata iniziale il gioco che si vede dietro è sfocato, per far risaltare titolo e tasti.
  La sfocatura si fa nel disegno (rimpicciolendo e ringrandendo la scena), **mai coi filtri del browser**: su iPad lasciano vedere dei riquadri.
  Per lo stesso motivo un'icona "spenta" si disegna con colori più scuri, non si ingrigisce con un filtro.
- Dove servirebbe una trasparenza si usano i **puntini**: un "retino" a scacchi dietro le finestre,
  un fascio di luce fatto di pixel sempre più radi.
- **Nessuna immagine esterna**: ogni disegno è scritto nel codice, lettera per lettera (`js/sprites.js`).
  Ogni lettera è un colore, il punto è trasparente. Per cambiare un disegno si cambiano le lettere.

### 3.2 La palette

| Nome | Colore | A cosa serve |
|---|---|---|
| notte | `#10121c` | lo sfondo, i contorni |
| ombra | `#2b2f45` | il fondo dei pannelli, le zone scure |
| ardesia | `#4c5274` | i bordi, la roccia profonda |
| grigio | `#8b93af` | il metallo, il testo secondario |
| bianco | `#f0ead8` | il testo, gli scafi, le stelle (è un bianco caldo, non puro) |
| sabbia | `#d7b98a` | terreno chiaro |
| terra | `#a5774f` | terreno medio |
| bruno | `#6e4a3c` | terreno scuro, lo "scalino" dei tasti |
| arancio | `#e8823a` | **i tasti**, l'accento, gli avvisi leggeri |
| giallo | `#f4cf5a` | **titoli**, premi, luci, selezione |
| rosso | `#d4504a` | **quello che non va**: manca, è finito, errore |
| verde | `#63b35c` | **quello che va bene**: piante, "ok", "al massimo" |
| turchese | `#3fb9a9` | un minerale |
| cielo | `#8fd6f2` | ghiaccio, vetro |
| blu | `#3d68b8` | **le targhette del livello**, titanio, ombre del vetro |
| viola | `#9a62e0` | la cosa rara e preziosa del gioco |

**Il significato dei colori non cambia mai:** arancio = si può toccare; giallo = importante o premio;
rosso = problema; verde = a posto; blu = informazione (un livello, un numero).

### 3.3 Lo sfondo

Un colore pieno (`notte`), **stelle a puntini** (qualcuna ogni tanto diventa una crocetta e torna puntino),
**un pianeta con l'anello** disegnato a pixel, **il sole come dischetto**, qualche sasso lontano che passa piano.
Niente di più: lo sfondo non deve mai rubare l'occhio.

### 3.4 Come si muovono le cose

- Poche pose (2–4), a scatti. Le luci **lampeggiano**, non sfumano.
- Quando arriva qualcosa compare un **numerino** ("+12" con la sua icona) che sale e sparisce.
- Una cosa in costruzione ha una **cornice tratteggiata che cammina** e una barretta.
- Chi lavora si vede: un **caschetto** per ogni lavoratore sopra l'edificio.
- **Il livello di ogni cosa è una targhetta** col numero nell'angolo in basso a sinistra:
  blu con cifre bianche = si può migliorare, verde con cifre scure = è al massimo per ora.
- Quando qualcosa è fermo compare un **segnalino che lampeggia**, e toccandolo si legge perché.

## 4. L'interfaccia

- **Font: Jersey 15** (licenza libera, il file sta in `fonts/`, nessun collegamento esterno). Ha un solo peso:
  niente grassetto, l'importanza si dà col **colore** (giallo) e con la **grandezza**.
  Testo normale 18 px, titoli delle finestre 30 px, titoli dei pannelli 26 px.
- **Pannelli pieni, bordi spessi, angoli netti.** Fondo `ombra`, bordo `ardesia` di 2 pixel (4 per pannelli e finestre).
- **I tasti hanno lo "scalino"**: una faccia piena e sotto una fascia più scura di 4–5 pixel. Premuti, scendono.
  Arancio = azione principale; grigio-blu = azione secondaria; spento = non si può (e toccandolo dice perché).
  I tasti dei pannelli sono alti **almeno 42 pixel**.
- **In alto**: una barra piena con i riquadri delle risorse (icona + numero) e pochi tasti quadrati.
  Bordo arancione = quella risorsa è al tetto; bordo rosso = è finita e qualcuno la aspetta.
- **In basso** (a destra se lo schermo è largo): il pannello della cosa toccata. Sempre nello stesso ordine:
  nome e livello, una riga che dice cos'è, i numeri, chi ci lavora, il miglioramento col suo costo.
- **Le finestre** stanno al centro, con bordo bianco e ombra piena spostata di 6 pixel; dietro, il retino a scacchi.
- **I messaggi** sono riquadri piccoli che spariscono da soli; stanno in basso, per non coprire la scena.
- **Un obiettivo alla volta**, in una striscia che si apre e si chiude dal tasto col taccuino.
- **I costi** sono sempre iconcine con il numero; diventa rosso quello che manca.
- **Zoom** a tre passi (×1, ×2, ×3), col tasto con la lente o con due dita; da vicino non sgrana.
- **La schermata iniziale**: il nome del gioco enorme, giallo con l'ombra arancio e scura, che "respira" piano;
  sotto un tastone "Gioca", poi "Opzioni" e due quadratini per musica e suoni; in basso a sinistra la versione.
  Dietro, il gioco stesso, sfocato, con la vista che gira lenta. "Gioca" porta alla scelta tra tre mondi.
- **Un elenco per i tanti**: quando ci sono più edifici uguali, un tasto "Elenco" li mostra tutti in una pagina,
  per migliorarli e gestirli senza toccarli uno per uno.

### Regole per i tocchi (imparate su iPhone, valgono sempre)

- Mai riscrivere pezzi di pagina di continuo: i numeri che cambiano si aggiornano "sul posto".
- I tasti scattano **quando il dito si alza**, senza aspettare il "click" del browser.
- Sulla scena conta la cella sotto il dito **nel momento in cui si appoggia**; diventa un trascinamento solo oltre 18 pixel.
- L'audio va controllato davvero (non fidarsi di quello che il browser dice) e riacceso durante un tocco.
- Si tiene conto delle "zone sicure" dei telefoni (tacca in alto, barretta in basso).

## 5. Le parole

- **Italiano semplice**, frasi corte, si dà del **tu**. Niente parole tecniche, niente inglese se c'è la parola italiana.
- Gli avvisi sono **frasi intere che dicono cosa fare**, mai codici o tabelle:
  "Non ci sta in magazzino: servono Magazzini più grandi."
- **I nomi sono originali e concreti**, quasi da cucina: il robot si chiama Briciola, gli asteroidi Casa, Scheggia,
  Brina, Tizzone. Si capisce cosa sono dal nome.
- **Gli obiettivi hanno titoli corti e con un sorriso** ("Verde rame", "Gruviera", "Colleghi di latta")
  e sotto una riga che dice esattamente cosa toccare.
- I numeri grandi si scrivono corti: `12,4k`, `1,2M`. La virgola è quella italiana.
- Un tono **gentile**: il gioco non sgrida, non mette fretta, festeggia le cose fatte.

## 6. I suoni

- **Effetti fatti col codice** (`js/audio.js`), nessun file: note corte a onda quadra o triangolare e fruscii filtrati,
  come i videogiochi di una volta. Durano tra 3 centesimi e mezzo secondo.
- Suonano **le cose che fai tu** e gli eventi importanti. La produzione automatica è muta. Mai più di 10 suoni al secondo.
- I momenti grossi hanno una piccola **scala che sale** (livello, premio, finale), nella stessa tonalità della musica.
- **La musica è un sottofondo**: un brano originale che gira a ripetizione, sempre **sotto** gli effetti.
- Volume separato per suoni e musica: spento, basso, medio, alto (0,3 / 0,5 / 0,8 e 0,1 / 0,22 / 0,45).
  Col telefono in silenzioso tace tutto.

## 7. Come si gioca (lo scheletro)

- Il giro è sempre: **raccogli → costruisci → migliora → automatizza → espanditi**.
- All'inizio si fa tutto a mano; andando avanti **le cose vecchie vanno da sole** e ci si occupa di quelle nuove.
- **Pochi edifici, grandi**: meglio una cosa per funzione che diventa sempre più forte, che dieci uguali da ritoccare.
  **La ricerca è la leva principale** per andare più veloci.
- Un **edificio centrale** con i livelli (in Zars il Nucleo) decide cosa si sblocca. I livelli vanno **a blocchi di 10**,
  e ogni blocco chiede qualcosa che si trova solo più lontano del precedente.
- **Un centro e le sue miniere**: la base resta una, i posti nuovi la riforniscono.
- **Il giocatore si bilancia da solo**: ogni risorsa e ogni edificio dicono quanto entra e quanto esce al minuto,
  chi produce, chi consuma e perché qualcosa è fermo.
- **Tutto quello che si smonta torna indietro**: sbagliare non costa.
- **Il finale è una cosa da costruire**, a pezzi, non un interruttore. Alla fine il gioco racconta la partita coi suoi numeri.

## 8. Com'è fatto (la tecnica)

- **Una pagina e dei file semplici**: `index.html` carica in ordine i file `.js` e un `.css`. Niente installazioni,
  niente "build", niente librerie. Funziona anche aprendo il file.
- **Tutti i numeri in un file solo** (`js/config.js`), con i commenti in italiano: lo deve poter ritoccare chi non programma.
- **Le regole non toccano la pagina** (`js/game.js`) e si possono far girare senza browser. Disegno e interfaccia stanno a parte.
- **Il salvataggio ha un numero di versione**: quando il gioco cambia, le partite vecchie si aggiornano da sole
  e se ne tiene una copia. Il codice da esportare comincia con una sigla (`ZARS1:`).
- **Gli obiettivi hanno un nome interno che non cambia mai**, così se ne possono aggiungere in mezzo senza rompere le partite.
- I file hanno un numerino (`?v=30`) che si alza a ogni versione, così il telefono non tiene quelli vecchi.
- Si pubblica con GitHub Pages dal ramo `main`.

## 9. Come si lavora (il metodo)

- **Un giocatore automatico** (`tools/bot.js`) gioca la partita intera in pochi secondi e dice: quanto dura,
  qual è l'attesa più lunga, cosa resta ammucchiato, se qualcuno resta senza cibo.
- **Regole di durata scritte**: per Zars, almeno 8–10 ore fino all'ultimo livello (è un minimo) e nessuna attesa sopra i 4 minuti.
- **Dieci stili di gioco** (`tools/stili.js`): lo stesso giocatore automatico con abitudini diverse (chi porta tutto al massimo,
  chi corre, chi trascura il cibo...). Dice cosa è inutile, cosa si ammucchia e cosa manca: è così che si trovano gli squilibri.
- **Quando le regole cambiano, le partite vecchie si adeguano da sole**, ridando al giocatore quello che aveva speso.
- **Un numero alla volta**: si cambia una cosa, si rilancia il giocatore automatico, si dice prima/dopo.
  Lui cambia strada per un niente, quindi si guarda la direzione e lo si fa giocare in più modi.
- **Le tabelle dei rapporti** (`tools/rapporti.js`): quello che esce da una macchina è quello che mangia la successiva.
- **Prove automatiche**: le regole senza browser (`tools/prova-regole.js`) e il gioco vero col "dito"
  su telefono, tablet e PC (`tools/prova.js`). Si rifanno a ogni versione, e si guardano le schermate.
- **Due documenti sempre aggiornati**: `STATO.md` (a che punto siamo, cosa è deciso) e `VERSIONI.md`
  (cosa cambia in ogni versione, come è stata provata, cosa c'è da sapere).
- Le cose nuove si provano a parte e arrivano nel gioco vero quando chi gioca dice che vanno bene.
- A chi gioca si chiede poco: due o tre domande secche solo quando servono davvero; le scelte di gusto
  si prendono e si dicono in una riga.

## 10. Cosa portarsi dietro e cosa no

**Si riusa così com'è** (cambiando solo i contenuti):

| File di Zars | Cosa dà |
|---|---|
| `js/palette.js` | i 16 colori, le lettere dei colori, il retino |
| `js/sprites.js` (la parte in alto) | il motore dei disegni a lettere, il bordino scuro, le cifre 3×5 |
| `js/icons.js` | le icone 8×8 come immagini per i pannelli |
| `js/util.js` | eventi, numeri a caso ripetibili, numeri scritti corti |
| `js/audio.js` | note, fruscii, mixer, musica a ripetizione, i trucchi per iPhone |
| `js/state.js` | salva, carica, esporta, importa, aggiornamento delle partite vecchie |
| `css/style.css` | barra, riquadri, tasti con lo scalino, pannello, finestre, messaggi |
| `fonts/` | il font e la sua licenza |
| `js/titolo.js` | la schermata iniziale con i mondi |
| `tools/` | lo scheletro del giocatore automatico (con gli stili) e delle prove |

**È solo di Zars e non si copia** in un altro gioco: i nomi (Zars, Briciola, Casa, Scheggia, Brina, Tizzone),
il Nucleo e il Faro, la storia della Cintura, i disegni degli edifici, la colonna sonora `audio/zars-tema.mp3`.
Un gioco nuovo ha il suo mondo, i suoi nomi e la sua musica; **tiene lo stile, non le cose**.

## 11. Lista di controllo per un gioco nuovo

- [ ] Rispetta tutte le promesse del punto 2?
- [ ] Usa solo i 16 colori, la griglia 16×16 e l'ingrandimento a numero intero?
- [ ] Nessuna sfumatura, trasparenza, angolo arrotondato o immagine esterna?
- [ ] Font Jersey 15, tasti con lo scalino, pannelli pieni?
- [ ] I colori dicono le stesse cose (arancio tocca, giallo premio, rosso problema, verde a posto, blu numero)?
- [ ] Testi in italiano semplice, dando del tu, con avvisi che dicono cosa fare?
- [ ] Suoni fatti col codice, musica sotto gli effetti, volumi dal menu?
- [ ] Tutti i numeri in un file solo? Salvataggio con versione ed esporta/importa?
- [ ] C'è il giocatore automatico, con le sue regole di durata scritte?
- [ ] Ci sono `STATO.md` e `VERSIONI.md`?
- [ ] Provato su telefono in verticale, telefono sdraiato, tablet e PC?
- [ ] C'è un finale, e dopo si può continuare?
