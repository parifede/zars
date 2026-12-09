# Zars — le versioni del ramo di prova `claude/fase-2`

Su `main` (quello che giochi su https://parifede.github.io/zars/) resta la **0.11**.
Qui sotto c'è quello che ho aggiunto dopo, una versione alla volta: cosa cambia, come l'ho provato,
cosa devi sapere. La più recente è in alto.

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
