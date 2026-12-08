# Zars — stato del progetto

Questo file dice a che punto siamo. Si aggiorna alla fine di ogni fase.

**Ultimo aggiornamento:** 8 dicembre 2026
**Siamo qui:** Fase 1 giocabile dall'inizio alla fine + grafica rifatta in pixel art
(la schermata principale è in attesa del tuo "sì").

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

**Gioco (Fase 1, "taglia piccola")**
- Asteroide "Casa" a griglia: 9 colonne, fino a 11 righe, 3 strati (Crosta, Mantello, Cuore).
- Scavo con il robot Briciola: fila di scavo, trapani Mk1 → Mk3 (ogni trapano buca uno strato più duro).
- Tasche di minerale (finiscono) e filoni (non finiscono mai: si estrae a mano o con la Trivella).
- 11 risorse: regolite, ghiaccio, ferro grezzo, rame grezzo, silicio, zarsite, lingotti di ferro,
  lingotti di rame, vetro, componenti, cibo. Ogni risorsa ha uno spazio massimo (magazzino).
- 8 edifici: Nucleo, Cupola, Hangar (in superficie); Alloggio, Fonderia, Magazzino, Officina (nelle grotte);
  Trivella (sui filoni). Si migliorano di livello; il Nucleo (1–4) decide quanti e quali puoi averne.
- Coloni: arrivano da soli se ci sono letti e cibo, mangiano, e messi in un edificio lo fanno lavorare da solo.
  Senza cibo lavorano a metà velocità (non muore nessuno).
- Macchine con ricette, coda a mano e limite "fermati quando ne hai N" (così non mangiano tutto il materiale).
- 3 colture: alghe, patate di roccia, fagioli lunari.
- 25 obiettivi in fila con premio; l'ultimo è costruire la navicella nell'Hangar.
- Pausa, ×1/×2/×3, salvataggio automatico ogni 10 secondi, esporta/importa con codice (`ZARS1:...`).

**Grafica (pixel art)**
- Tutta la scena è in pixel art: 1 cella = 16×16 pixel, ingranditi di un numero intero, mai sfocati.
- Asteroide di forma irregolare con gobbe e crateri, strati di roccia di colori diversi,
  blocchi "a mattone" per le rocce che puoi scavare, grotte scure per quelle scavate.
- Disegnini (sprite) per: Briciola, Nucleo (cresce col livello, prende parabola e pannelli solari),
  Cupola con le piantine che crescono, Hangar e navicella, Alloggio, Fonderia (col fuoco acceso),
  Magazzino, Officina, Trivella, filoni, lucchetti, caschetti dei coloni, icone 8×8 di tutte le risorse.
- Sfondo: colore pieno scuro, stelle a puntini, un pianeta con l'anello, il sole come dischetto, sassi lontani.
- Interfaccia: pannelli pieni, bordi spessi, angoli netti, tasti "a scalino", font a pixel.

**Controlli fatti**
- `tools/bot.js` (un giocatore automatico) finisce la Fase 1 in circa 35 minuti a ×1 giocando perfetto.
- `tools/prova.js` (browser automatico, col "dito"): scavo, costruzione, raccolto, salvataggio e ricarica,
  esporta/importa, pausa e velocità, verticale / orizzontale / PC, zero errori. Tutto passa.

## 4. Cosa manca (in ordine)

1. **Il tuo sì sulla grafica.** Se non ti piace qualcosa si cambia in un posto solo
   (colori in `js/palette.js`, disegnini in `js/sprites.js`, menu in `css/style.css`).
2. **Allungare il gioco** (hai detto: un'ora è pochissimo). Piano già deciso, ancora da scrivere:
   - Nucleo fino al livello 10, edifici fino al livello 10;
   - asteroide più profondo con 5 strati (Crosta, Mantello, Profondo, Abisso, Cuore);
   - trapani Mk4 e Mk5; risorse nuove: titanio, acciaio, circuiti, dati;
   - colture nuove (pomodoro, grano, zucca); più coloni per edificio ai livelli alti;
   - edifici nuovi: Laboratorio (ricerche), Serra idroponica (sottoterra), Stazione robot (lavoratori che non mangiano);
   - una cinquantina di obiettivi; il giocatore automatico va riscritto per controllare che ci sia
     sempre qualcosa da comprare entro 1–3 minuti. Più cose da fare, **non** timer più lunghi.
3. **Fase 2:** mappa della Cintura, viaggi con la navicella, altri asteroidi con risorse diverse.
   Più lontano da casa = minerali più rari.
4. **Fase 3:** un "molo" da costruire su tutti e due gli asteroidi e i razzetti da carico che fanno
   avanti e indietro portando solo materiali.
5. Più avanti: altri livelli del Nucleo (oltre il 10), altre idee.
6. Pubblicazione con GitHub Pages (vedi punto 8) e un `README.md` breve.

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

**Stile grafico (deciso il giorno 8/12, dopo che la prima versione "sembrava fatta dall'AI")**
- **Pixel art**, tutto su griglia (16×16 per cella), ingrandito senza sfocare.
- Palette di **16 colori**, definiti in un solo posto (`js/palette.js`). Nient'altro colore nel gioco.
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

**Regole di gioco decise strada facendo**
- La produzione automatica si ferma quando il magazzino è pieno; quello che prendi a mano entra sempre.
- Smontare un edificio ridà indietro tutto quello che è costato.
- Le macchine con un colono hanno un limite di produzione regolabile.
- Il gioco si allunga con più cose da costruire e migliorare, mai con attese più lunghe (costruzioni max 2 minuti).

**Tecnica**
- File semplici caricati in ordine da `index.html`, niente moduli e niente build: funziona anche aprendo il file.
- Nomi e commenti in italiano, perché `js/config.js` lo modifichi tu.
- Il salvataggio ha un numero di versione, per poter aggiornare le partite vecchie quando il gioco cambia.

## 6. File principali

| File | Cosa c'è dentro |
|---|---|
| `index.html` | la pagina: carica tutto nell'ordine giusto |
| `css/style.css` | l'aspetto di barra in alto, pannelli, tasti, finestre |
| `js/palette.js` | **i 16 colori** (unico posto) |
| `js/config.js` | **tutti i numeri**: costi, tempi, livelli, ricette, asteroide, obiettivi |
| `js/sprites.js` | i disegnini a pixel, scritti lettera per lettera |
| `js/render.js` | disegna la scena (cielo, asteroide, celle, edifici, Briciola, effetti) |
| `js/ui.js` | barra in alto, obiettivo, pannelli, messaggi, menu, tocchi |
| `js/game.js` | le regole (scavo, edifici, coloni, macchine, obiettivi). Non tocca la pagina |
| `js/world.js` | come è fatto un asteroide (la griglia di celle) |
| `js/state.js` | partita nuova, salva, carica, esporta, importa |
| `js/icons.js` | trasforma i disegnini 8×8 in icone per i pannelli |
| `js/util.js` | piccoli attrezzi (eventi, numeri a caso ripetibili...) |
| `js/main.js` | avvio e "battito" del gioco (il tempo che passa) |
| `fonts/` | il font Jersey 15 e la sua licenza |
| `tools/bot.js` | giocatore automatico: `node tools/bot.js` dice in quanto tempo si finisce |
| `tools/prova.js` | prova automatica nel browser (serve Playwright) |
| `tools/disegni.html` | una pagina che mostra tutti i disegnini ingranditi |
| `STATO.md` | questo file |

## 7. Come si prova

- Sul computer: nella cartella del gioco `python3 -m http.server 8765`, poi apri `http://localhost:8765`.
- Dalla console del browser: `ZARS.debug.avanti(60)` fa passare 60 secondi, `ZARS.debug.dai('ferro', 50)` regala risorse.
- `node tools/bot.js` → tempi degli obiettivi con un giocatore perfetto.
- `node tools/prova.js` → la prova col "dito" (con il server acceso).

## 8. Cose in sospeso

- **GitHub Pages:** non ancora attivato. Il lavoro è sul ramo `claude/sweet-meitner-55jx7f`;
  Pages di solito pubblica dal ramo `main`. Da decidere insieme: pubblicare da questo ramo oppure
  creare/aggiornare `main` (serve il tuo permesso esplicito).
- I messaggi (toast) compaiono sotto la barra in alto e per qualche secondo coprono il Nucleo e le cupole:
  da valutare se spostarli in basso.
- Al livello 10 la torre del Nucleo va ripensata per non uscire dallo schermo (per ora cresce un anello ogni 2 livelli).
