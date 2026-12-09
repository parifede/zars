# Zars — le versioni del ramo di prova `claude/fase-2`

Su `main` (quello che giochi su https://parifede.github.io/zars/) resta la **0.11**.
Qui sotto c'è quello che ho aggiunto dopo, una versione alla volta: cosa cambia, come l'ho provato,
cosa devi sapere. La più recente è in alto.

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
