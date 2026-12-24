# Zars — le versioni

**Dove si gioca (dal 24 dicembre 2026):** https://parifede.github.io/zars/ — un posto solo. Il gioco vero è
l'ultima versione di questo elenco (ora la **1.2.1**); la vecchia cartella `prova/` rimanda lì.

Qui sotto c'è quello che ho aggiunto dopo la 0.11, una versione alla volta: cosa cambia, come l'ho provato,
cosa devi sapere. La più recente è in alto.

---

## 1.2.1 — I limiti delle macchine seguono il magazzino; schermata iniziale senza riquadri

**Chiesto da te il 24/12**, provando la 1.2 sull'iPad: i limiti delle macchine (500, 1000...) diventano stretti
quando i miglioramenti chiedono 10.000 pezzi, e senza limite la macchina "continua all'infinito a fare il prodotto
finale" e si mangia la risorsa principale; nella schermata iniziale si vedeva un riquadro con una riga scura.

**1. "Fermati quando ne hai" ora è una parte dello spazio in magazzino**
- Coi tasti − e + si sceglie tra **5%, 10%, 25%, 50%, 75% dello spazio** e **"mai"**. Nel pannello c'è scritto
  il numero di pezzi di adesso (per esempio 6813) e sotto "È il 10% dello spazio in magazzino".
- **Cresce da solo**: quando sale il Nucleo o migliori un Magazzino, il limite sale con lo spazio.
- **Le macchine che consumano lingotti partono dal 10%**: l'acciaio (che mangia regolite e ferro), i componenti,
  i circuiti e le celle. Arrivate lì si fermano, e regolite, ferro e rame tornano ad ammucchiarsi.
  Quelle che fondono il minerale grezzo partono senza limite: il grezzo serve solo a quello.
- Se cambi ricetta il limite diventa quello giusto per la ricetta nuova, a meno che tu l'abbia scelto a mano:
  in quel caso resta il tuo.
- **Se ti manca un pezzo e la macchina che lo fa è in pausa per il limite, il gioco te lo dice** ("... è in pausa:
  ha raggiunto il suo limite. Alzalo dal suo pannello").
- **Nel tuo mondo**: un limite che avevi in pezzi diventa la parte di magazzino appena sopra (mai di meno: 1000
  diventa il 5%). Una macchina che consuma lingotti e stava su "mai" passa al 10%, una volta sola: se la rimetti
  su "mai", resta "mai".

**2. Schermata iniziale: via il riquadro**
- Lo sfondo sfocato era fatto con un "filtro" del browser, e le icone spente di musica e suoni con un altro.
  Safari su iPad disegna lo schermo a riquadri, e con quei filtri si vedevano i bordi di un riquadro.
- Ora **la sfocatura è dentro al disegno del gioco** e le icone spente sono disegnate grigie: nessun filtro.
  L'effetto è lo stesso di prima.

**3. Una cosa piccola in più**
- Nel pannello di Fonderie e Officine, sotto ogni ricetta c'era scritto il tempo di un pezzo ("0s" quando sono
  velocissime). Sotto il secondo ora c'è scritto quanti pezzi al minuto ("Acciaio · 1089 al minuto").

**Prima e dopo** (nessun numero di costi, tempi o produzione è cambiato)

| | 1.2 | 1.2.1 |
|---|---|---|
| Normale: Nucleo 20 | 9h16 | 9h50 |
| Normale: Faro | 9h55 | 10h18 |
| Normale: attesa più lunga | 2:55 | 3:31 |
| Normale: risorse ammucchiate / che mancano | nessuna | nessuna |
| Cinque varianti del normale: Nucleo 20 | da 9h16 a 9h24 | da 9h21 a 9h50 |
| Cinque varianti: attesa più lunga | 3:27 | 2:50 · 3:31 · 3:34 · 4:20 · 4:51 |
| Fame | mai | mai |

- **Perché cambia se i numeri sono gli stessi:** il giocatore automatico sceglie i limiti da solo, quindi per lui
  cambia solo il limite di un'Officina appena costruita, per pochi istanti. Basta quello a fargli comprare le cose
  in un altro ordine. Ho controllato: rimettendo il vecchio limite di partenza torna 9h16 al secondo.
  Vuol dire che **le sue misure ballano di circa mezz'ora e di un paio di minuti d'attesa per differenze minime**.
- **Due varianti su cinque hanno un'attesa sopra i 4 minuti**, una volta sola in tutta la partita:
  4:51 prima del Nucleo 10 (aveva speso i circuiti in un'altra cosa mentre li metteva da parte) e
  4:20 prima dell'ultimo pezzo del Faro (aveva appena speso i Dati in ricerca, e il pezzo ne chiede 60 mila).
  Nella 1.2 le stesse cinque varianti stavano sotto 3:27. Non ho toccato numeri per questo: sono due scelte
  del giocatore automatico, non due muri. Sono segnati in STATO.md tra le cose da guardare.
- Dieci stili: finiscono tutti, tra 9h32 e 20h20 fino al Nucleo 20; cibo e risorse come nella 1.2.

**Come l'ho provato**
- **Regole senza browser:** 99 controlli (10 nuovi: limite di partenza per ricetta, limite che cresce col
  Magazzino, la macchina si ferma e riparte, i tasti, i limiti delle partite di prima).
- **Browser col "dito":** 158 controlli (nuovi: il limite scritto in pezzi e in parte di spazio; lo sfondo del
  titolo è sfocato senza filtri del browser, il gioco dentro è nitido; nessun filtro sui quadratini a volume zero).
- **Schermate** guardate: titolo su telefono, tablet e telefono sdraiato; quadratini a volume zero; pannello di una
  Fonderia su una partita vecchia aperta con la versione nuova.

**Da sapere**
- **Il riquadro non l'ho potuto vedere qui**: il browser di prova non lo fa, lo fa solo Safari su iPad. Ho tolto
  le due cose che lo provocano di solito; se lo vedi ancora, dimmelo con una schermata.
- **Con i Magazzini indietro, il 10% può non bastare** per un acquisto grosso (per esempio un Molo al livello 6
  con Magazzini di tre livelli sotto al Nucleo): il gioco avvisa e basta un tocco su +.
- **Le macchine che avevi su "mai" e consumano lingotti si fermeranno** appena aperta la partita, se hai già più
  del 10% di magazzino di quel prodotto. È voluto.

---

## 1.2 — Meno edifici, più ricerca; schermata iniziale e tre mondi

**Chiesto da te il 24/12**, dopo aver giocato la 1.0 fino al Nucleo 10: cibo sempre pieno, coloni che non servono,
dieci fornaci per sei ricette, la ricerca di Briciola inutile, troppi edifici da toccare uno per uno, una schermata
iniziale con più mondi, e il giocatore automatico che giochi in tanti modi diversi.
(La 1.1 non è uscita da sola: è tutta qui dentro.)

**1. Meno edifici, più grandi**
- **Una Fonderia per ogni cosa da fondere** (6 in tutto, prima fino a 14) e **un'Officina per ogni cosa da montare**
  (3, prima fino a 9). Poi 6 Alloggi (prima 12), 6 Magazzini (13), 2 Laboratori (4), 2 Serre (3), 1 Stazione robot (6).
  Cupole e Trivelle restano com'erano. Al Nucleo 20 una colonia ha **49 edifici a Casa invece di 84**.
- **Ognuno vale di più.** Una Fonderia o un'Officina hanno il doppio dei posti di lavoro di una Trivella
  (2, 4, 6, 8, 10 salendo di livello). Un Alloggio arriva a 42 letti (prima 30). Un Magazzino tiene fino a
  425 mila pezzi (prima 196 mila). Lo spazio totale resta quello di prima.
- **La sesta Cupola arriva al Nucleo 11** (prima al 10).
- Con tanti posti, nel pannello ci sono due tasti in più: **"Nessuno"** e **"Tutti quelli che ci stanno"**.

**2. La ricerca è la leva principale**
- Ogni livello di ricerca su Fonderie, Officine, Trivelle, razzetti, Laboratori e spazio vale **+20%** (prima +10%):
  al livello 10 triplica. Le due ricerche sul cibo invece danno +3% a livello (prima +8%).
- **"Carburante speciale"** prende il posto di "Punte al diamante": i razzetti vanno e vengono più in fretta e
  ogni minuto portano di più. Se avevi comprato la vecchia, ritrovi gli stessi livelli nella nuova.

**3. Cibo e coloni**
- **I letti sono più o meno quanti i posti di lavoro** (da 1,00 a 1,28 volte, a ogni livello del Nucleo).
  Prima, al Nucleo 10 con tutto al massimo, c'erano quasi 200 lavoratori per circa 130 posti.
- **Cibo:** con cupole e serre al passo col Nucleo si produce da 1,25 a 1,55 volte quello che si mangia (dal Nucleo 4 in su).
  Le ricerche aggiungono al massimo un 35%. Il Nucleo dall'11 in su chiede il 30% di cibo in meno.

**4. Tre colli di bottiglia tolti** (il giocatore automatico aspettava soprattutto titanio, cibo e zarsite)
- I filoni di titanio rendono di più e il titanio si fonde in 4,2 secondi invece di 6.
- Nucleo dall'11 in su: zarsite −25%. Il "cuore" del Faro chiede 2600 zarsite invece di 3500.
- Costi degli edifici più alti, a fasce (livelli 6–10 ×1,3 · 11–15 ×1,5 · 16–20 ×1,6; Moli e Laboratori no),
  più un altro 20–30% su Fonderie, Alloggi, Magazzini, Stazione robot e Serre, che ora sono di meno.
  È lì che la ricerca fa la differenza. Il Nucleo ai livelli 18–20 costa invece il 10% in meno.

**5. Otto obiettivi nuovi** (ora sono **100**)
- Cinque "tutti a un certo livello": le sei Fonderie al 10, le quattordici Trivelle di Casa al 12, i sei Alloggi al 14,
  i sei Magazzini al 16, le tre Officine al 16. Tre sulla ricerca: 48, 64 e 76 livelli.
- Allungano la partita con tanti acquisti medi invece di pochi grossi.

**6. Per non fare tutto a mano**
- **"Elenco"**: nel pannello di un edificio, se ce ne sono altri uguali, un tasto li mostra tutti in una pagina:
  livello, cosa fa, quanto produce, lavoratori con − e +, costo e tasto Migliora. In cima **"Migliora dove puoi"**
  fa partire tutti i miglioramenti che ti puoi permettere.

**7. Schermata iniziale e tre mondi**
- All'avvio: **ZARS** grande che pulsa piano, tastone **Gioca**, **Opzioni**, due quadratini per musica e suoni
  (con tre tacchette per il volume), la versione in basso. Dietro si vede il tuo ultimo mondo, sfocato, con la vista
  che gira lenta. Finché sei lì il tempo del gioco è fermo e non si salva niente.
- **Gioca** porta alla scelta tra **tre mondi**, ognuno col suo salvataggio: quanto è avanti, "Gioca", "Cancella"
  (chiede conferma). La partita che avevi è il Mondo 1.
- Se nel browser c'è ancora la partita della vecchia versione di prova, compare lì e si può mettere in un mondo vuoto.
- Nel menu dentro la partita: in che mondo sei, e **"Schermata iniziale (cambia mondo)"**.

**8. Le partite vecchie si adeguano**
- Aprendo una partita di prima, il gioco **smonta gli edifici di troppo** (i più bassi di livello) e **ridà tutto
  quello che erano costati**, mette una Fonderia su ogni ricetta, e lo spiega in una finestra, una volta sola.
- Esempio, una partita finita con la 0.11 (Nucleo 10): 1 Fonderia, 2 Officine, 3 Alloggi, 3 Magazzini e 1 Stazione
  robot in meno; tornano 26,8 mila di regolite, 4710 di acciaio e il resto; i coloni passano da 98 a 88, e 23 restano
  liberi: vanno rimessi al lavoro (ogni Fonderia ora ne tiene di più).
- Una copia della partita com'era resta nel browser.

**Prima e dopo, con dieci stili di gioco** (`node tools/stili.js`; ogni riga è una partita intera)

| Stile | Nucleo 20 prima → dopo | Faro prima → dopo | Attesa più lunga | Lavoratori fermi | Cibo prodotto / mangiato |
|---|---|---|---|---|---|
| normale | 8h02 → **9h16** | 8h27 → **9h55** | 4:07 → **2:55** | 20% → 12% | ×2,4 → ×1,7 |
| completista (tutto al massimo prima di ogni Nucleo) | 31h23 → 20h20 | 31h46 → 20h31 | 6:23 → 5:39 | 36% → 12% | ×3,0 → ×1,8 |
| corridore | 8h26 → 10h07 | 8h40 → 10h35 | 2:16 → 3:40 | 18% → 14% | ×2,5 → ×1,5 |
| pochi coloni | 11h27 → 9h59 | 11h48 → 10h38 | 10:51 → 3:18 | 11% → 9% | ×3,1 → ×2,0 |
| tanti coloni | 12h59 → 11h45 | 14h44 → 12h43 | 3:43 → 8:10 | 43% → 28% | ×1,8 → ×1,4 |
| poca ricerca | 9h36 → 10h16 | 10h11 → 11h00 | 5:02 → 3:40 | 21% → 14% | ×2,2 → ×1,7 |
| cibo trascurato | 14h10 → 10h48 | 15h43 → 12h22 | 3:42 → 8:19 | 31% → 8% | ×1,4 → ×1,35 |
| solo trivelle | 8h09 → 10h03 | 8h33 → 11h29 | 2:37 → 2:59 | 13% → 15% | ×2,1 → ×1,4 |
| solo macchine | 10h52 → 11h00 | 11h04 → 11h39 | 11:10 → 4:52 | 16% → 16% | ×2,5 → ×1,4 |
| lento | 7h44 → 9h24 | 8h01 → 9h57 | 3:55 → 2:58 | 19% → 13% | ×2,4 → ×1,6 |

- **Ammucchiate** (magazzino pieno oltre il 15% del tempo). Prima: cibo in 7 stili su 10 (dal 22% al 48%), più silicio,
  ferro grezzo, rame grezzo, ghiaccio, Dati qua e là. Dopo: niente in 9 stili; regolite 18% in "solo trivelle".
- **Mancano** (finite, con una macchina che aspetta, oltre il 10% del tempo). Prima: titanio grezzo in 9 stili su 10
  (dal 13% al 37%). Dopo: niente in 9 stili; ferro grezzo 10% nel completista.
- **Fame:** mai, tranne 15 secondi in tutta la partita per chi trascura il cibo apposta.
- **Cinque varianti del "normale"** (decide ogni 0,3 · 0,5 · 0,7 · 1 · 5 secondi): Nucleo 20 tra 9h16 e 9h24,
  Faro tra 9h55 e 10h04, attesa più lunga 3:27, mai fame. Prima ballavano di un'ora e mezza.
- "Prima" è la 1.1 (la 1.0 con l'elenco, il Carburante e gli stili, senza ribilanciamento).

**Come l'ho provato**
- **Regole senza browser:** 89 controlli (16 nuovi: limiti degli edifici, posti di lavoro, letti e spazio che crescono
  a ogni livello, adeguamento di una partita vecchia con il conto di quello che torna indietro, Carburante).
- **Browser col "dito":** 155 controlli (nuovi: schermata iniziale, tre mondi, tempo fermo e niente salvataggi sul
  titolo, cancellare un mondo, partita della vecchia prova, elenco degli edifici, avviso alle partite adeguate).
- **Tabelle dei rapporti** (`node tools/rapporti.js`): cinque regole, tutte rispettate.
- **Giro di fine partita su quattro schermi** con una partita vecchia al Nucleo 20 (84 edifici): adeguata, Faro
  costruito, ogni risorsa e ogni tipo di edificio toccati a ogni zoom, Mappa, menu. Zero errori.

**Da sapere**
- **Non l'ha ancora giocata una persona.** I numeri vengono dal giocatore automatico; come si sente lo dici tu.
- **Nel tuo mondo, dopo l'adeguamento, ci saranno lavoratori liberi da rimettere al lavoro** e stanze vuote dove
  c'erano gli edifici smontati. In generale ora l'asteroide ha più stanze scavate che edifici: metà restano vuote.
- **Quattro stili estremi hanno attese sopra i 4 minuti** (tanti coloni 8:10, cibo trascurato 8:19, completista 5:39
  una volta all'inizio, solo macchine 4:52). Il giocatore normale e le sue varianti no.
- **Il completista passa da 31 a 20 ore**: è l'effetto di avere meno edifici. Resta ben sopra il minimo.
- **Chi resta fermo a un livello senza comprare niente** vede ancora salire il cibo, più piano di prima.
- **La durata è un minimo** (l'hai chiarito il 24/12): almeno 8–10 ore fino al Nucleo 20, senza tetto.
- **Il giocatore automatico è cambiato anche lui** (compra prima la ricerca, non fa letti se ha lavoratori fermi,
  tiene una scorta di cibo, riempie le Fonderie grandi): una parte del "dopo" è merito suo, non dei numeri.

---

## 1.0.1 — Lo zoom non sgrana più, e da vicino il numero del livello è più piccolo

**Chiesto da te il 24/12**, dopo aver provato la 1.0: "non pensavo si sgranasse quando si zooma" e "il numerino
del livello, se si zooma, si rimpicciolisce un po'".

- **Lo zoom non ingrossa più i pixel.** Prima avvicinare voleva dire ingrandire ogni puntino (di 1,5 e 2,1 volte),
  e il disegno diventava a quadrettoni. Ora da vicino la scena viene **ridisegnata due o tre volte più fitta**:
  ogni puntino resta grande come nella vista normale, e curve e linee oblique (cupole, pianeta, bordo dell'asteroide,
  macchine) vengono rifinite, con gli scalini più piccoli. Niente sfocature e nessun colore nuovo.
- **I passi dello zoom sono ×1, ×2 e ×3** (prima ×1, ×1,5 e ×2,1): servono numeri interi perché i puntini
  restino tutti uguali. Su un iPhone una cella passa da 37 a 75 e poi 112 pixel.
- **La targhetta del livello da vicino cresce meno del resto**: circa il 70% al doppio zoom e il 67% al triplo,
  con cifre disegnate apposta più fini. Nella vista larga resta com'era.
- Anche i numerini che volano ("+39") da vicino usano le cifre più fini, così non sembrano enormi.
- Nessun numero di bilanciamento è cambiato.

**Come l'ho provato**
- Schermate alla risoluzione vera di un iPhone (390 punti di larghezza, 3 pixel per punto), ai tre passi di zoom,
  guardate ingrandite: curve morbide, puntini tutti della stessa grandezza.
- **Browser col "dito":** 138 controlli (4 nuovi: tela due volte più fitta e puntino grande come prima; il
  rifinitore raddoppia e triplica senza inventare colori; misure della targhetta nella vista larga; targhetta
  più piccola da vicino, leggendo i pixel).
- **Regole senza browser:** 73 controlli.
- **Giro di fine partita su quattro schermi**, ogni tipo di edificio toccato a tutti e tre i passi di zoom: zero errori.
- **Velocità:** disegnare un fotogramma costa lo stesso a ogni zoom (circa 3 millesimi di secondo sul computer di prova).

**Da sapere**
- **È un disegno rifinito in automatico, non ridisegnato a mano:** le forme vengono più morbide, ma non compaiono
  dettagli nuovi (una finestrella resta una finestrella). Per averne servirebbe ridisegnare ogni edificio più grande.
- Cornici tratteggiate, barrette e caschetti da vicino restano a puntini grossi.
- Su un telefono vero non l'ho potuto vedere: dimmi se così la grana ti va bene.

---

## 1.0 — Il Faro di Zars: il gioco ha un finale

**Chiesto da te il 24/12:** "miglioriamo e terminiamo il gioco", poi, mentre lavoravo: livelli degli edifici più
leggibili (non gialli) e uno zoom per vedere e toccare meglio le strutture.

**1. Il finale**
- **Il Faro di Zars** è l'ultimo progetto. Col Nucleo al livello 20 compare nel pannello del Nucleo e si costruisce
  **un pezzo alla volta**: il basamento, la torre, la lanterna, il cuore di zarsite, l'accensione.
  Ogni pezzo costa circa come un livello del Nucleo e si costruisce in 1–2 minuti. Dal Nucleo 11 il pannello
  lo annuncia già ("L'ultimo progetto"), così si sa dove si va a parare.
- **Si vede crescere** sopra il Nucleo, al posto dell'antenna. Acceso, la luce gira: un fascio a puntini a sinistra,
  poi verso di te, poi a destra. Sulla Mappa c'è una lucina sopra Casa, e dagli altri asteroidi si vede come una
  stella che lampeggia allo stesso ritmo.
- **Il finale** si apre quando si accende: due righe di storia e i numeri della tua partita (tempo di gioco, coloni,
  edifici, rocce scavate, viaggi, pezzi portati a Casa...). Poi **si continua a giocare**.
- **Cinque obiettivi nuovi** in fondo alla lista (ora sono 92), uno per ogni pezzo. Finiti quelli, la striscia
  dice "Il Faro di Zars è acceso" e toccandola si rivede il finale.
- **"La tua colonia"** nel menu: gli stessi numeri, in ogni momento della partita.
- Due suoni nuovi: un pezzo del Faro finito, e la fanfara dell'accensione (in do maggiore, come la musica).

**2. Livelli più leggibili e zoom**
- **Il livello di ogni edificio è una targhetta col numero**, nell'angolo in basso a sinistra, su tutti gli edifici
  (anche al livello 1). **Blu con le cifre bianche** = si può ancora migliorare. **Verde** = è al livello più alto
  che il Nucleo permette adesso. Prima c'erano tacche e numeri gialli, che si confondevano con luci e caschetti.
- **Zoom in tre passi**: il tasto con la lente (sotto la barra in alto, a destra) avvicina, avvicina ancora, poi
  torna alla vista larga. Sul telefono si possono anche **allargare e stringere due dita**; su PC Ctrl+rotella
  o i tasti + e −. I pixel restano sempre ingranditi di un numero intero: niente sfocature. Da vicino una cella
  passa da circa 37 a 53 e poi 75 pixel su un iPhone (schermo largo 390), quindi si tocca molto meglio.
  Toccando un edificio la vista si sposta da sola (ora anche di lato) per farlo vedere tutto.
- **La barra in alto ha uno sfondo pieno**: con lo zoom la scena ci passa sempre sotto e non deve spuntare tra i tasti.
- **I messaggi stanno in basso** quando il pannello è chiuso, così non coprono più il Nucleo e le cupole.

**3. Rifiniture**
- Il Nucleo dal 13 ha un terzo paio di pannelli solari e dal 17 una seconda parabola.
- Una Trivella molto veloce diceva "1 ogni 0s": ora dice quanti pezzi fa al secondo.
- Il pannello del miglioramento mostra i tempi sotto il secondo con due cifre (prima "0,5s → 0,5s").

**4. Bilanciamento**
- **Nessun numero di prima è cambiato.** Si aggiungono solo i cinque costi del Faro.
- Con cinque giocatori automatici un po' diversi:

| | 0.16 | 1.0 | Regola |
|---|---|---|---|
| Nucleo 20 | da 8h05 a 9h34 | da 8h05 a 9h34 | 8–10 ore |
| Faro acceso | — | da 8h42 a 9h50 (15–37 minuti dopo il Nucleo 20) | — |
| Attesa più lunga | 3:46 | 3:46 | sotto 4 minuti |
| Coloni senza cibo | mai | mai | — |
| Ammucchiato oltre il 15% | cibo 24%, rame grezzo 15% (misurato su una partita sola) | cibo 22–27% (in un caso anche rame grezzo 19%) | — |

- **Provato e scartato:** abbassare il costo del Nucleo 20 per accorciare l'ultimo livello (101 minuti).
  Con −3%, −6% e −12% l'ultimo livello scendeva a circa 33 minuti, con −9% restava a 101: non dipende dal numero.
  È il giocatore automatico che a volte, prima dell'ultimo livello, si mette a migliorare tutte le fonderie.
  Una persona fa una via di mezzo. Ho lasciato il costo com'era.

**Come l'ho provato**
- **Regole senza browser:** 73 controlli (16 nuovi sul Faro: chiuso prima del Nucleo 20, un pezzo alla volta,
  si paga, il finale scatta una volta sola, si salva e si riapre, le partite vecchie lo trovano da cominciare).
- **Browser col "dito":** 134 controlli. Nuovi: targhetta blu e poi verde (leggendo il colore dei pixel),
  zoom col tasto, con due dita che si stringono e si allargano, tocco giusto da vicino, zoom ricordato dopo
  aver ricaricato; Faro costruito dai tasti veri, finale, "La tua colonia", partita che continua dopo il finale.
- **Giro di fine partita su quattro schermi** (telefono, telefono sdraiato, tablet, PC col mouse): una partita al
  Nucleo 20, Faro costruito dal pannello, finale, quadro di tutte le 20 risorse, pannello di ogni tipo di edificio
  su ogni asteroide **a tutti e tre i passi di zoom**, Mappa, menu. Zero errori. Ho guardato le schermate.
- **Giocatore automatico:** partita intera fino al Faro, in cinque modi diversi (tabella sopra).

**Da sapere**
- **Su un telefono vero non l'ha ancora provata nessuno.** In particolare il pizzico con due dita l'ho provato
  solo in un browser da computer che finge il tocco.
- Le targhette coprono l'angolo in basso a sinistra del disegno di ogni edificio: è il prezzo per leggerle bene.
- Su un telefono tenuto sdraiato, col Faro costruito, l'asteroide parte più in basso (serve cielo per la torre):
  basta trascinare.
- La durata del giocatore automatico ha due "mode" (circa 8 ore o circa 9 ore e mezza fino al Nucleo 20):
  tutte e due stanno nella fascia.

---

## 0.17 — La prova diventa il gioco vero

**Chiesto da te il 24/12:** "spostare la prova sulla versione ufficiale".

- **Un indirizzo solo.** Il gioco su https://parifede.github.io/zars/ passa dalla 0.11.1 a questa versione
  (tutto quello che c'era nella 0.16: Cintura, Nucleo fino al 20, quadri "quanto entra, quanto esce").
- **La tua partita vecchia si apre da sola.** Tiene scavi, edifici e obiettivi fatti; il prossimo obiettivo
  diventa "Prima rotta". Prima di aggiornarla il gioco ne mette da parte una copia com'era.
- **Se hai giocato anche nella prova,** al primo avvio il gioco ti chiede con quale partita continui e ti dice
  com'è messa ognuna (Nucleo, obiettivi, ore di gioco). Se scegli quella di qui, nel menu resta il tasto
  "Porta qui la partita della prova" per cambiare idea. La partita che lasci non viene cancellata.
- **La cartella `prova/`** non ha più il gioco dentro: dice due righe e ti porta al gioco vero.
- Nessun numero di bilanciamento è cambiato rispetto alla 0.16.

**Come l'ho provato**
- Regole senza browser: 57 controlli, passati.
- Browser col "dito": tutte le prove di prima più 11 nuove su questo passaggio (partita vecchia che si apre,
  copia di sicurezza, domanda fatta una volta sola, tasto del menu con conferma, cartella `prova/` che rimanda).
- Guardata la finestra "Due partite" su uno schermo da telefono, con una partita finita della 0.11 e una
  della prova al Nucleo 13.

**Da sapere**
- Una partita aperta con questa versione non si riapre con la 0.11.
- Su un telefono vero non l'ha ancora provata nessuno.

---

## 0.16 — "Quanto entra, quanto esce", e i rapporti rifatti a ogni asteroide

**Pensata per essere giocata da zero.**

**1. Il giocatore si bilancia da solo**
- **Tocca una risorsa nella barra in alto:** si apre il suo quadro. Dice quanta ne entra e quanta ne esce
  **al minuto**, **chi la produce** (trivelle, macchine, razzetti di ogni asteroide) e **chi la consuma**
  (macchine, piante, coloni). Se qualcuno è fermo dice quanti e perché: non ha lavoratori, manca un materiale,
  ha raggiunto il limite, è in cantiere.
- **Un avviso semplice** se la risorsa è al tetto o è finita. Esempio vero dalle prove:
  "Silicio al tetto: entra +40/min, esce −10/min. Fonderia · Vetro: ha già raggiunto il limite che le hai dato."
- **Nella barra:** bordo arancione = al tetto; **bordo rosso** = finita, e una macchina la sta aspettando.
  La prima volta che succede, un messaggio spiega che toccandola si vede perché.
- **In ogni edificio** una riga "Al minuto: −X → +Y", e se è fermo perché.
- **Nel Molo lontano:** quanto danno le sue Trivelle e quanto porta il razzetto, con l'avviso se è troppo piccolo.

**2. I rapporti, rifatti a ogni asteroide** (`node tools/rapporti.js`, parte 3)
- Regola nuova: **le Fonderie che il Nucleo permette fondono quello che danno tutti i filoni collegati.**
  Solo Casa 1,00 · con Scheggia 1,17 · con Brina 1,13 · con Tizzone 1,09 (prima 1,60 · 1,67 · 1,63).
  Per questo dal Nucleo 6 si possono avere più Fonderie: 6, 7, 8, 9, 10, e poi fino a 14.
- Regola nuova: **a parità di livello il razzetto porta via quello che estraggono le Trivelle del suo asteroide**,
  a qualunque distanza. Prima Brina portava la metà e Tizzone un quinto.
- I filoni di Scheggia rendono il 67% di quelli di Casa (è un sasso piccolo).
- Restano le due regole di prima: 2 trivelle = 1 fonderia; 1 fonderia di lingotti regge le macchine dopo.

**3. Bilanciamento con la regola della durata** (ogni riga è una partita intera del giocatore automatico)

| Passo | Durata | Attesa più lunga | Ammucchiate (% del tempo) |
|---|---|---|---|
| Partenza (0.15) | 8h22 | 3:00 | cibo 60, ghiaccio 22, ferro grezzo 21 |
| Razzetti con la regola nuova | 7h33 | 3:17 | ferro grezzo 35, cibo 33, rame grezzo 23 |
| Più Fonderie, Scheggia al 67% | 6h55 | 3:13 | cibo 27, ghiaccio 18 |
| Costi dei livelli 6–10: +25% | 8h05 | **5:02** | cibo 42, rame grezzo 29, ghiaccio 17 |
| Moli 11–20: −25% | 7h58 | 2:43 | cibo 43, ghiaccio 17 |
| Costi 11–20: circuiti +35% | 8h15 | 2:49 | cibo 42 |
| Obiettivi 11–20 riordinati, uno per livello del Nucleo | 7h12 | 2:49 | cibo 42, ghiaccio 15 |
| Costi dei livelli 15–20: +30% | 8h30 | 3:46 | cibo 35 |
| Nucleo 15–20: −12% | *non finita* | — | il giocatore automatico si bloccava sulla zarsite |
| *Giocatore automatico:* le macchine non consumano un grezzo che serve per l'acquisto in attesa | 7h31 | 3:02 | cibo 36, ghiaccio 15 |
| Edifici 11–20: +12% | 8h34 | 2:42 | cibo 29, ghiaccio 15 |
| Costi dei livelli 7–10: +12% | 8h18 | 3:19 | cibo 35, ghiaccio 15 |
| Ricerca "Semi scelti" a +6% (**scartato**: 26 secondi di fame) | 8h35 | 3:07 | cibo 17 |
| Ricerca "Semi scelti" a +8% | 7h59 | 3:05 | cibo 25, ghiaccio 18 (6 secondi di fame) |
| *Giocatore automatico:* non spende cibo se poi ne resta troppo poco | 8h16 | **4:15** | cibo 25, ghiaccio 16 |
| Costo del Nucleo lisciato (9 e 10 −20%, 11–14 +25%) | 8h24 | 2:51 | cibo 27, ghiaccio 15 |
| Edifici 11–20: +6% | 8h09 | 3:11 | cibo 27, ghiaccio 16 |
| Costi 11–20: +12% | **9h19** | **3:35** | cibo 24, rame grezzo 15 |

**Dove siamo arrivati:** 9h19, attesa più lunga 3:35, 1316 acquisti, mai fame.
Nessun minerale ammucchiato per più del 15% del tempo; resta il cibo al 24% (era al 60%).

**Quanto è solido:** la durata balla di 20–40 minuti se il giocatore automatico decide un po' più in fretta o
un po' più piano. Con cinque modi diversi: 8h05, 9h19, 9h19, 9h25, 9h34; attese tra 3:22 e 3:46; mai fame.
Sempre nella fascia 8–10 ore e sempre sotto i 4 minuti.

**Come l'ho provato**
- Prove delle regole: 57 controlli (6 nuovi sui flussi). Prove nel browser: tutte passate (4 nuove sui quadri).
- Controllo a fine partita nel browser, su telefono, telefono largo e tablet: una partita al Nucleo 20 con
  quattro asteroidi; aperti i quadri di tutte le 20 risorse e i pannelli di ogni tipo di edificio su ogni
  asteroide, la Mappa, zero errori.
- Schermate dei quadri guardate una per una.

**Da sapere**
- Nessuna persona ha ancora giocato questa versione: è bilanciata con il giocatore automatico e le regole.
- I livelli del secondo blocco non durano tutti uguale (da 9 a 100 minuti, secondo gli obiettivi che contengono).
- Il primo blocco (fino al Nucleo 10) dura 2h36 per il giocatore automatico.
- Il cibo al 24%: è la scorta. Più giù di così il giocatore automatico restava qualche secondo senza cibo.
- I disegni del Nucleo oltre il 10 sono ancora semplici.

---

## 0.15 — Bilanciamento con la regola della durata

**La regola (dal tuo assistente, scritta in `STATO.md`):** la partita del giocatore automatico fino al
Nucleo 20 dura tra 8 e 10 ore; nessuna attesa sopra i 4 minuti; il tempo si recupera con più cose da comprare
o costi un po' più alti; dopo ogni modifica si dice prima/dopo. Da sistemare: ghiaccio, silicio, ferro grezzo e Dati ammucchiati.

**Prima e dopo, un passo alla volta**

| Passo | Durata | Attesa più lunga | Ammucchiate (% del tempo) |
|---|---|---|---|
| Partenza (0.14.1) | 7h38 | 3:45 | ghiaccio 61, cibo 60, silicio 55, ferro grezzo 49, Dati 38 |
| *Giocatore automatico:* se i Dati traboccano li spende in ricerche e migliora il Laboratorio | 8h10 | 3:32 | cibo 62, ghiaccio 60, silicio 46, ferro grezzo 43 |
| *Giocatore automatico:* se aspetta un lingotto mentre il grezzo trabocca, migliora le macchine | 8h17 | 3:04 | cibo 61, ghiaccio 58, ferro grezzo 46, silicio 46 |
| Costi 11–20: anche vetro, quanto il titanio | 8h30 | 3:26 | cibo 62, ghiaccio 59, ferro grezzo 44, silicio 15 |
| Costi 11–20: acciaio a 1,4 volte il titanio | 8h38 | 3:40 | ghiaccio 60, cibo 59, ferro grezzo 36 |
| ...a 1,8 volte (**scartato**) | 8h33 | **7:46** | cibo 62, ghiaccio 60, ferro grezzo 21 |
| ...a 1,6 volte | 8h36 | 3:53 | ghiaccio 61, cibo 59, ferro grezzo 31, silicio 16 |
| Oro: 2 aurite + 4 ghiaccio (**scartato**: il ghiaccio diventava un tappo) | **10h07** | **13:52** | cibo 54, ferro grezzo 30, silicio 19 |
| Oro: 2 aurite + 2 ghiaccio | 8h47 | 4:05 | cibo 58, ghiaccio 33, ferro grezzo 33, silicio 16 |
| Nucleo 11–20: −15% | 8h31 | 4:09 | cibo 61, ghiaccio 35, ferro grezzo 30, silicio 16 |
| Edifici 11–20: −10% | 8h10 | 5:53 | cibo 63, ferro grezzo 26, ghiaccio 25, silicio 16 |
| *Giocatore automatico:* migliora le macchine già col grezzo a metà magazzino | 8h28 | 3:46 | cibo 60, ghiaccio 33, ferro grezzo 24 |
| Oro: 2 aurite + 3 ghiaccio | 8h46 | 4:08 | cibo 57, ferro grezzo 31, ghiaccio 23 |
| Moli 11–20: −20% | 8h17 | 3:54 | cibo 60, ferro grezzo 26, ghiaccio 23 |
| Sei obiettivi nuovi nel blocco 11–20 | 8h42 | 4:05 | cibo 59, ferro grezzo 25, ghiaccio 22 |
| Nucleo 11–20: altro −12% | **8h22** | **3:00** | cibo 60, ghiaccio 22, ferro grezzo 21 |

**Dove siamo arrivati:** 8h22 (nella fascia), attesa più lunga 3:00, 1281 acquisti, mai fame.
Ghiaccio 61% → 22%, silicio 55% → sotto il 15%, ferro grezzo 49% → 21%, Dati 38% → sotto il 15%.

**Cosa cambia nel gioco**
- **Ghiaccio:** l'oro ora si fa con 2 aurite + **3 ghiaccio** ("si lava"). Le macchine però lasciano sempre in
  magazzino il ghiaccio che serve a riseminare tutti gli orti: se resta solo quello, la Fonderia si ferma e lo dice.
- **Silicio:** tutti i costi dei livelli 11–20 chiedono anche **vetro** (quanto il titanio).
- **Ferro grezzo:** nei costi 11–20 l'acciaio sale a 1,6 volte il titanio.
- **Acquisti più piccoli, e di più:** Nucleo 11–20 circa −25%, edifici −10%, Moli −28%; in cambio
  **sei obiettivi nuovi** (Cupola 12, Magazzino 14, Officina 14, Laboratorio 16, Trivella 17, Alloggio 16).
- I Dati non hanno avuto bisogno di numeri nuovi: bastava spenderli (vedi sotto).

**Tre cambi sono al giocatore automatico, non al gioco** (li segno perché cambiano le misure):
- spende i Dati in ricerche quando traboccano, e migliora il Laboratorio se serve;
- migliora o costruisce una macchina quando aspetta un lingotto mentre il suo grezzo abbonda.
Sono cose che fa chiunque giochi; prima il giocatore automatico lasciava tutto al livello 10 e correva al Nucleo.

**Come l'ho provato**
- Ogni riga della tabella è una partita intera del giocatore automatico.
- Prove delle regole: 51 controlli (2 nuovi su oro e ghiaccio). Prove nel browser: tutte passate.
- Tabella dei rapporti invariata: 2 trivelle = 1 fonderia a ogni livello, anche dall'11 al 20.
- Schermata di un costo con sette materiali sul telefono: va a capo su due righe, si legge.

**Da sapere**
- **Il cibo resta ammucchiato al 60%** e non l'ho toccato: è la scorta di sicurezza, e abbassarlo vuol dire
  avvicinare la fame. Se va sistemato serve un uso nuovo del cibo (per esempio coloni ben nutriti che
  lavorano più in fretta): è una scelta di gioco, da decidere.
- Divise per blocco: fino al Nucleo 10 cibo 51%, ghiaccio 34%, silicio 22%, rame grezzo 16%;
  dall'11 al 20 cibo 65%, ferro grezzo 27%, ghiaccio 16%.
- Le attese ballano di un minuto tra una prova e l'altra: per questo mi sono fermato a 3:00 e non a 3:55.
- I livelli del secondo blocco non sono tutti uguali (da 15 a 61 minuti l'uno).
- Non ancora provata su un telefono vero.

---

## 0.14.1 — Le conclusioni dalla tua partita finita

**Da dove vengono:** hai finito i 50 obiettivi con la 0.11 e mi hai mandato quattro schermate (Nucleo 8, 9, 10 e fine).
Quello che ci ho letto:
- Dal Nucleo 8 alla fine sono passati circa 80 minuti di gioco: il finale era svelto.
- Al Nucleo 8–9 la **regolite** era la più scarsa; alla fine invece i **grezzi** erano a zero (ferro 0, rame 26,
  silicio 1) con migliaia di lingotti fermi: le fonderie alte fondono più di quello che danno trivelle lasciate basse.
- Al Nucleo 10 il **ghiaccio** era arrivato a 1, e il gioco non avvisava.
- A fine partita **37 lavoratori su 122 senza lavoro**, e i robot che non servivano.
- Zarsite (quasi 6000) e Dati (più di 5000) fermi: non c'era più dove spenderli.
- Un **bug**: raccogliendo a mano compariva un numero lunghissimo ("+7.199999...").

**Cosa cambia**
- **Bug del numero corretto:** il raccolto è sempre un numero intero (succedeva con la ricerca "Semi scelti").
- **Avviso quando finisce il ghiaccio:** un messaggio dice che cupole e serre stanno seminando alghe.
- **Regolite:** tolto il +40% della 0.12 dai costi in regolite (gli altri materiali restano +40%).
- **Secondo blocco, acciaio:** nei costi dall'11 al 20 l'acciaio scende a quanto il titanio (era una volta e mezza),
  altrimenti tornava a fare da tappo come nel primo blocco.
- **I robot servono:** su Tizzone fa troppo caldo per i coloni, in trasferta ci vanno **solo i robot**.
  (Su Scheggia e Brina va chi è libero, colono o robot.)
- Per zarsite e Dati non serviva altro: nel secondo blocco la zarsite entra nelle celle e in tutti i costi,
  e i Dati pagano le ricerche fino al livello 10.

**Come l'ho provato** (un numero alla volta, giocatore automatico fino al Nucleo 20)

| Passo | Partita | Attesa più lunga |
|---|---|---|
| 0.14 | 8h24 | 5:57 |
| raccolto intero + avviso ghiaccio | 8h24 | 5:57 |
| regolite senza il +40% | 8h11 | 8:27 (ultimo Nucleo, mancava l'acciaio) |
| acciaio del secondo blocco = titanio | 7h38 | 3:45 |
| Tizzone solo robot | 7h38 | 3:45 |

- Prove delle regole: 49 controlli (5 nuovi su robot e raccolto). Prove nel browser: tutte passate.

**Da sapere**
- Il primo blocco (fino al Nucleo 10) per il giocatore automatico dura 2h48, con la Cintura dentro.
- I lavoratori fermi dovrebbero sparire con le trasferte (fino a una trentina tra Scheggia e Brina, più i robot
  su Tizzone), ma va visto giocando: se ne restano tanti, il passo dopo è dare lavoro anche ai Moli.
- Non ancora provata su un telefono vero.

---

## 0.14 — Il secondo blocco: Nucleo dall'11 al 20 (prima stesura)

**Perché:** "ogni strumento sempre più alto di livello, a blocchi di 10". Il primo blocco (1–10) si fa
con quello che c'è a Casa; il secondo chiede minerali che stanno **solo lontano**, così la Cintura serve davvero.

**Cosa c'è di nuovo**
- **Nucleo fino al 20** e **tutti gli edifici fino al livello 20** (sopra il 10 il livello è scritto col numero).
  Ogni livello costa circa il 22% in più del precedente; macchine e trivelle continuano ad andare più forte,
  con più posti di lavoro (fino a 5 per edificio).
- **Due minerali nuovi, che a Casa non esistono:**
  - *Aurite* (pepite dorate): nel cuore di Brina e su Tizzone. Nella Fonderia diventa **oro**.
  - *Tizzonite* (cristallo rosso): solo in fondo a Tizzone. In Officina, con acciaio e zarsite, diventa **celle di energia**.
  L'oro serve da subito (livello 11), le celle dal 13 per il Nucleo e dal 15 per gli edifici.
- **Tizzone**, il terzo asteroide (serve l'Hangar al livello 3): rame in superficie, aurite sotto, tizzonite in fondo.
- **Trapano Mk6** (buca il cuore di Brina) e **Mk7** (buca la Brace di Tizzone).
- **Ricerche fino al livello 10** per fonderie, officine, trivelle, spazio, cantieri, Briciola e archivio:
  così i Dati servono fino in fondo. Quelle sul cibo restano a 5.
- **Tre colture nuove** (Nucleo 12, 15, 18) e più Fonderie, Officine, Alloggi, Magazzini, Laboratori e Robot.
- **18 obiettivi nuovi** dopo "Capolavoro", fino a "Il Nucleo d'oro" (livello 20).
- Sul telefono il riquadro del Nucleo in alto è diventato un disegnino col numero, per far posto al tasto Mappa.

**Come l'ho provato**
- Giocatore automatico, partita intera fino al Nucleo 20: **8h24** (le prime 2h48 sono il blocco 1–10),
  1181 acquisti (uno ogni 26 secondi), mai fame. Circa 25–35 minuti per livello nel secondo blocco.
- Tabella dei rapporti anche per i livelli 11–20 (`node tools/rapporti.js 2`): 2 trivelle = 1 fonderia, sempre 1,00.
- Prove delle regole (44) e prove nel browser: tutte passate.
- Schermate di una partita al Nucleo 13 con tre asteroidi collegati: barra con 20 risorse, numeri dei livelli,
  Tizzone, Laboratorio con le ricerche a 10 livelli.

**Da sapere (è una prima stesura, i numeri vanno sentiti giocando)**
- L'attesa più lunga è 5:57, una volta sola, prima del Nucleo 19. Le altre restano sotto i 4 minuti.
- Nella prima versione dei costi il rame faceva da tappo (attese di 8–10 minuti, ferro e zarsite ammucchiati):
  ho rifatto i costi perché usino anche acciaio e zarsite, e le celle non chiedono più circuiti.
- Il giocatore automatico corre dritto agli obiettivi e lascia quasi tutti gli edifici al livello 10:
  per questo a lui ghiaccio, silicio e Dati restano ammucchiati (ghiaccio 61%, silicio 55%, Dati 41% del tempo).
  Chi migliora cupole e laboratori li consuma. Resta da verificare giocando davvero.
- Nessuno l'ha ancora provato su un telefono vero.

---

## 0.13 — La Cintura: mappa, navicella, moli e razzetti

**Perché:** l'asteroide di Casa era finito (Briciola senza lavoro), avevi coloni e robot fermi e tutto
il magazzino pieno. Serviva un posto nuovo dove andare, e un motivo per mandarci la gente.

**Cosa c'è di nuovo**
- **Tasto Mappa** in alto (compare quando hai la navicella). Mostra la Cintura: Casa, gli asteroidi
  vicini, dov'è la navicella, le rotte dei razzetti.
- **La navicella vola davvero.** Porta Briciola sugli altri asteroidi (30 secondi per il più vicino).
  Si scava solo dove sono loro. "Guarda" fa vedere un asteroide senza muovere la navicella.
- **Due asteroidi nuovi:**
  - *Scheggia* (vicino, basta il primo Hangar): roccia più dura, **pieno di ferro**.
  - *Brina* (serve l'Hangar al livello 2): ghiaccio, silicio e titanio.
  La roccia è a strati sempre più duri: ci torni quando hai un trapano migliore.
- **La stiva.** Lontano da Casa quello che scavi finisce nella stiva della navicella (150 pezzi, poi di più).
  Quando è piena Briciola si ferma; tornando a Casa si scarica da sola.
- **L'Hangar sale di livello** (4 livelli): stiva più grande, motore più veloce, asteroidi più lontani.
- **Moli e razzetti** (dal Nucleo 6). Un Molo a Casa e uno sull'asteroide: le Trivelle di laggiù riempiono
  il deposito del Molo e un razzetto lo porta a Casa da solo, avanti e indietro. Migliorando il Molo
  lontano il razzetto porta di più. Il Molo di Casa decide quanti asteroidi puoi collegare.
- **Lavoratori in trasferta.** Dal Molo lontano chiami i lavoratori liberi di Casa (coloni o robot):
  servono per le Trivelle di quell'asteroide. Finalmente c'è da fare per chi era senza lavoro.
- **Tutto si paga con le risorse di Casa** (quelle in alto), anche quello che costruisci lontano.
- **La ricerca "Punte al diamante" è tornata** (Briciola scava più in fretta): ora c'è roccia dura da scavare.
- **9 obiettivi nuovi** in mezzo agli altri: primo volo, scavo su Scheggia, bottino a casa, Molo, Molo su
  Scheggia, trasferta, linea merci, Hangar 2, Brina. Nella tua partita il prossimo obiettivo diventa "Prima rotta".
- **Partite vecchie:** la tua partita si apre e tiene tutto. Gli obiettivi ora si ricordano per nome,
  così posso aggiungerne anche in mezzo senza confondere chi ha già giocato.
- **Versione di prova con partita separata:** se il gioco viene aperto da una cartella `prova/`, salva in
  un posto suo e nel menu ha il tasto "Copia qui la mia partita vera". La partita vera non viene toccata.

**Come l'ho provato**
- `node tools/prova-regole.js` (nuovo, senza browser): 44 controlli sulle regole — passaggio della partita
  vecchia, volo, scavo lontano, stiva piena, ritorno, moli, trasferte, razzetti, smontaggio.
- `node tools/prova.js` (browser, col "dito"): tutte le prove di prima più 27 nuove sulla Cintura,
  partendo da una partita vera al Nucleo 6. Tutte passate, zero errori.
- Prova a due: la 0.11 vera e la 0.13 in `prova/` nello stesso browser. La prova copia la partita,
  ci gioca, e la partita vera resta identica (6 controlli).
- Giocatore automatico, partita intera con la Cintura: **3h01** (0.12.1: 2h20), 547 acquisti (uno ogni
  20 secondi), attesa più lunga 3:15, mai fame. Livelli: 4→5 18 min, 5→6 15, 6→7 23, 7→8 32, 8→9 22, 9→10 44.
  Porta a Casa 78.000 pezzi coi razzetti e scava tutto Scheggia e quasi tutto Brina.
- Schermate guardate una per una su telefono (mappa, volo, Scheggia, navicella, moli).

**Da sapere**
- Non l'ha ancora provata nessuno su un telefono vero.
- La partita è più lunga perché c'è più da fare, non perché si aspetta di più.
- Il cuore di Brina ha roccia che nessun trapano di adesso buca: è per il prossimo blocco di livelli.
- Una partita passata alla 0.13 non si riapre con la 0.11: per questo la prova ha il salvataggio separato.

---

## 0.12.1 — Acciaio più veloce

**Perché:** giocando al Nucleo 6-8 avevi migliaia di tutto e pochissimo acciaio. Quasi ogni costo
dal livello 5 all'8 chiede acciaio, ed era la ricetta più lenta (10 secondi contro i 3 di ferro, rame
e vetro): tutto il resto si riempiva ad aspettarlo, trivelle e lavoratori in più non servivano.

**Cosa cambia**
- Acciaio: da 10 a **5 secondi** (sempre 1 lingotto di ferro + 2 regolite). Un solo numero.

**Come l'ho provato**
- Tabella dei rapporti (`node tools/rapporti.js`): 1 fonderia di ferro ora regge giusta 1 fonderia di
  acciaio + 1 officina di componenti (0,98; prima ne usavano solo 0,68 e il ferro avanzava).
- Giocatore automatico: partita 2h20 (uguale), attesa più lunga da 4:06 a 3:10, e i livelli sono più
  regolari (4→5 16 min, 5→6 18, 6→7 14, 7→8 15, 8→9 19, 9→10 38). Mai fame.
- Prove nel browser: tutte passate.

**Da sapere**
- Il giocatore automatico usa già più fonderie sull'acciaio, quindi a lui cambia poco: il vantaggio
  si sente giocando con una fonderia per ricetta, cioè come giochi tu.
- Se l'acciaio resta il più scarso, il passo dopo è abbassare un po' le quantità chieste dai costi.

---

## 0.12 — Tempi un po' più lunghi

**Perché:** la 0.11 aveva tolto i buchi ma anche accorciato troppo la partita.

**Cosa cambia**
- Dal livello 5 in su tutti i costi (edifici, Nucleo, Trapano Mk4 e Mk5) salgono del 40%.
  Lo spazio di Nucleo e Magazzini sale uguale, così ogni costo ci sta ancora.
- Le ricerche costano come prima (alzarle rimetteva il buco più lungo, quello dei Dati).

**Come l'ho provato**
- Giocatore automatico, partita intera: **2h19** (0.11: 2h02; 0.10: 3h43).
  Attesa più lunga senza acquisti 4:06 (0.11: 2:47; 0.10: 6:42). Coloni mai senza cibo.
- Prove nel browser (telefono, tablet, PC): tutte passate.

**Da sapere**
- Ho provato anche aumenti più forti (+70%, +100%): la partita arrivava a 2h50–3h20 ma tornavano
  attese di 7–9 minuti, perché a metà partita manca il ferro. Per questo mi sono fermato a +40%:
  il resto della durata lo portano gli altri asteroidi (versioni dopo), non i costi.
