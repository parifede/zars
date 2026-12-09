/* ==================================================================
   ZARS — FILE DI CONFIGURAZIONE
   ------------------------------------------------------------------
   Qui dentro ci sono TUTTI i numeri del gioco: costi, tempi, quanto
   producono le cose. Per ritoccare il bilanciamento cambia i numeri
   qui, salva il file e ricarica la pagina.

   - I tempi sono in SECONDI di gioco (a velocità ×1).
   - I costi si scrivono così: { regolite: 10, ferro: 4 }
   - Nelle liste degli edifici ("costi", "tempi" ecc.) il primo
     valore vale per il livello 1, il secondo per il livello 2...
   - Dopo un ritocco puoi lanciare "node tools/bot.js": un giocatore
     automatico ti dice quanto dura la partita e se ci sono intoppi.
   ================================================================== */
(function (Z) {
  'use strict';

  Z.CONFIG = {

    versione: '0.13',

    /* ---------------- TEMPO ---------------- */
    tempo: {
      velocita: [1, 2, 3],     // i tasti ×1 ×2 ×3
      autosalvataggio: 10      // ogni quanti secondi (veri) salva da solo
    },

    /* ---------------- SUONI E MUSICA ----------------
       Gli effetti sono fatti col codice (js/audio.js). La musica invece è un file:
       i nomi stanno nella lista "musica" (se sono più di uno suonano in fila).
       Dal menu si sceglie il volume: basso, medio, alto (oppure spento).
       Qui sotto c'è quanto vale ognuno dei tre livelli (1 = volume pieno).        */
    audio: {
      volumiSuoni: [0.3, 0.5, 0.8],      // effetti: bassi, medi, alti
      volumiMusica: [0.1, 0.22, 0.45],   // musica: bassa, media, alta
      musica: ['audio/zars-tema.mp3']
    },

    /* ---------------- RISORSE ----------------
       L'ordine qui è l'ordine nella barra in alto. */
    risorse: {
      regolite:      { nome: 'Regolite',            desc: 'Polvere e sassi. Serve per costruire quasi tutto.' },
      ghiaccio:      { nome: 'Ghiaccio',            desc: 'Acqua ghiacciata. Serve per le colture migliori.' },
      ferroGrezzo:   { nome: 'Ferro grezzo',        desc: 'Va fuso nella Fonderia per farne lingotti.' },
      rameGrezzo:    { nome: 'Rame grezzo',         desc: 'Va fuso nella Fonderia per farne lingotti.' },
      silicio:       { nome: 'Silicio',             desc: 'Nella Fonderia diventa vetro.' },
      titanioGrezzo: { nome: 'Titanio grezzo',      desc: 'Si trova solo in fondo, nell\'Abisso. Va fuso nella Fonderia.' },
      zarsite:       { nome: 'Zarsite',             desc: 'Cristallo raro che brilla. Qualche tasca in profondità, e un filone nel Cuore.' },
      ferro:         { nome: 'Lingotti di ferro',   desc: 'Ferro pronto per costruire.' },
      rame:          { nome: 'Lingotti di rame',    desc: 'Rame pronto per costruire.' },
      vetro:         { nome: 'Vetro',               desc: 'Serve per cupole e oblò.' },
      acciaio:       { nome: 'Acciaio',             desc: 'Ferro reso più forte nella Fonderia. Serve dal livello 5 in su.' },
      titanio:       { nome: 'Lingotti di titanio', desc: 'Leggero e durissimo. Serve per le cose più avanzate.' },
      componenti:    { nome: 'Componenti',          desc: 'Pezzi montati in Officina. Servono per le cose avanzate.' },
      circuiti:      { nome: 'Circuiti',            desc: 'Rame e vetro montati in Officina. Il cervello delle macchine.' },
      cibo:          { nome: 'Cibo',                desc: 'I coloni mangiano. Senza cibo lavorano più piano.' },
      dati:          { nome: 'Dati',                desc: 'Li produce il Laboratorio. Servono per le ricerche.' }
    },

    /* ---------------- TRAPANO (lo strumento con cui scavi) ----------------
       potenza  = quali strati riesce a bucare (vedi "durezza" negli strati)
       velocita = quanto scava in fretta (2 = il doppio)
       coda     = quante rocce puoi mettere in fila
       estrae   = pezzi che prendi ogni volta che estrai a mano da un filone
       nucleo   = livello del Nucleo che serve per costruirlo                */
    trapani: [
      null,
      { nome: 'Trapano Mk1', potenza: 1, velocita: 1.0, coda: 3, estrae: 1 },
      { nome: 'Trapano Mk2', potenza: 2, velocita: 1.6, coda: 4, estrae: 1, costo: { ferro: 6 } },
      { nome: 'Trapano Mk3', potenza: 3, velocita: 2.4, coda: 5, estrae: 2, costo: { rame: 8, componenti: 6 } },
      { nome: 'Trapano Mk4', potenza: 4, velocita: 3.4, coda: 6, estrae: 3, nucleo: 5, costo: { acciaio: 55, componenti: 70, vetro: 40 } },
      { nome: 'Trapano Mk5', potenza: 5, velocita: 4.8, coda: 8, estrae: 4, nucleo: 7, costo: { acciaio: 110, titanio: 85, circuiti: 55 } }
    ],

    /* ---------------- FILONI (i punti che non finiscono mai) ---------------- */
    filone: {
      resaScoperta: 3,     // quanto ti dà quando lo scopri scavando
      tempoManuale: 3,     // secondi per estrarre a mano (diviso la velocità del trapano)
      // quanto è lento un filone (a mano e con la trivella): 2 = rende la metà, 0.5 = rende il doppio.
      // La regolite è roccia comune e viene su in fretta; ghiaccio e titanio vengono su piano; la zarsite è rara.
      // Regola delle catene: a parità di livello 2 trivelle danno il grezzo che fonde 1 fonderia
      // (controlla con: node tools/rapporti.js).
      lentezza: { zarsite: 6, regolite: 0.5, ghiaccio: 2, titanioGrezzo: 2 }
    },

    /* ---------------- COLONI ---------------- */
    coloni: {
      ciboOgni: 10,            // ogni quanti secondi un colono mangia 1 cibo
      arrivoOgni: 8,           // secondi tra un arrivo e l'altro (se c'è un letto libero)
      ciboMinimoArrivo: 4,     // serve almeno questo cibo perché arrivi qualcuno
      rallentamentoFame: 0.5   // se manca il cibo i coloni lavorano a questa velocità (0.5 = metà)
    },

    /* ---------------- NUCLEO (il "municipio") ----------------
       capienza = spazio per OGNI risorsa (i Magazzini ne aggiungono)
       bonus    = velocità di macchine, trivelle e laboratorio (1.10 = +10%). Le piante no.
       massimi  = quanti edifici di ogni tipo puoi avere a quel livello
       Gli altri edifici non possono superare il livello del Nucleo.
       Attenzione: se un costo è più grande dello spazio che hai, prima
       servono Magazzini più grandi (il gioco lo dice).                     */
    nucleo: [
      null,
      { capienza: 60, bonus: 1.00,
        massimi: { cupola: 1, alloggio: 1, fonderia: 1 } },
      { costo: { regolite: 30, ferro: 8, cibo: 10 }, tempo: 20,
        capienza: 120, bonus: 1.10,
        massimi: { cupola: 2, alloggio: 2, fonderia: 1, magazzino: 1, trivella: 3 } },
      { costo: { regolite: 60, ferro: 15, rame: 8, cibo: 30 }, tempo: 40,
        capienza: 200, bonus: 1.20,
        massimi: { cupola: 3, alloggio: 3, fonderia: 2, magazzino: 2, trivella: 6, officina: 1 } },
      { costo: { regolite: 100, ferro: 25, rame: 15, vetro: 10, componenti: 10, zarsite: 4, cibo: 60 }, tempo: 60,
        capienza: 320, bonus: 1.30,
        massimi: { cupola: 4, alloggio: 4, fonderia: 3, magazzino: 3, trivella: 9, officina: 2, hangar: 1 } },
      { costo: { regolite: 450, ferro: 140, rame: 85, vetro: 70, componenti: 70, cibo: 350 }, tempo: 75,
        capienza: 840, bonus: 1.40,
        massimi: { cupola: 4, alloggio: 4, fonderia: 4, magazzino: 4, trivella: 10, officina: 2, hangar: 1, laboratorio: 1 } },
      { costo: { regolite: 910, acciaio: 110, vetro: 140, componenti: 140, cibo: 730 }, tempo: 90,
        capienza: 1250, bonus: 1.50,
        massimi: { cupola: 4, alloggio: 5, fonderia: 5, magazzino: 4, trivella: 11, officina: 3, hangar: 1, laboratorio: 1, serra: 1, molo: 1 } },
      { costo: { regolite: 1750, acciaio: 280, titanio: 100, circuiti: 75, cibo: 1350 }, tempo: 100,
        capienza: 1800, bonus: 1.60,
        massimi: { cupola: 5, alloggio: 5, fonderia: 5, magazzino: 5, trivella: 12, officina: 3, hangar: 1, laboratorio: 1, serra: 1, robot: 1, molo: 1 } },
      { costo: { regolite: 3150, acciaio: 550, titanio: 250, circuiti: 210, zarsite: 40, cibo: 2500 }, tempo: 110,
        capienza: 2650, bonus: 1.75,
        massimi: { cupola: 5, alloggio: 6, fonderia: 6, magazzino: 6, trivella: 13, officina: 4, hangar: 1, laboratorio: 2, serra: 1, robot: 2, molo: 1 } },
      { costo: { regolite: 5050, acciaio: 950, titanio: 550, circuiti: 460, zarsite: 100, cibo: 4200 }, tempo: 120,
        capienza: 3900, bonus: 1.90,
        massimi: { cupola: 5, alloggio: 7, fonderia: 7, magazzino: 7, trivella: 14, officina: 4, hangar: 1, laboratorio: 2, serra: 2, robot: 2, molo: 1 } },
      { costo: { regolite: 8000, acciaio: 1700, titanio: 1050, circuiti: 950, zarsite: 250, cibo: 7350 }, tempo: 120,
        capienza: 5600, bonus: 2.00,
        massimi: { cupola: 6, alloggio: 8, fonderia: 7, magazzino: 8, trivella: 14, officina: 5, hangar: 1, laboratorio: 2, serra: 2, robot: 3, molo: 1 } }
    ],

    /* ---------------- EDIFICI ----------------
       dove: 'superficie' = sopra l'asteroide
             'grotta'     = in una stanza scavata
             'filone'     = solo sopra un filone
       lavoratori: quanti coloni (o robot) ci possono lavorare a ogni livello.
                   Due lavoratori = velocità doppia, tre = tripla...          */
    edifici: {
      nucleo: {
        nome: 'Nucleo', dove: 'superficie',
        desc: 'Il cuore dell\'avamposto. Più sale di livello, più cose puoi costruire.'
      },
      cupola: {
        nome: 'Cupola', dove: 'superficie',
        desc: 'Una serra sotto vetro: qui cresce il cibo. Con un colono raccoglie e semina da sola.',
        lavoratori: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        costi: [
          { regolite: 10 },
          { regolite: 25, ferro: 4 },
          { regolite: 50, vetro: 6 },
          { regolite: 90, vetro: 12, componenti: 6 },
          { regolite: 530, vetro: 70, acciaio: 35 },
          { regolite: 940, vetro: 140, acciaio: 75, circuiti: 25 },
          { regolite: 1700, vetro: 250, acciaio: 150, titanio: 70 },
          { regolite: 3000, vetro: 450, titanio: 150, circuiti: 100 },
          { regolite: 5300, vetro: 780, titanio: 310, circuiti: 200, zarsite: 35 },
          { regolite: 9450, vetro: 1400, titanio: 560, circuiti: 380, zarsite: 75 }
        ],
        tempi: [5, 15, 30, 45, 60, 75, 90, 100, 110, 120],
        orti: [2, 3, 4, 5, 5, 6, 6, 7, 7, 8]      // quanti orti ha a ogni livello
      },
      hangar: {
        nome: 'Hangar', dove: 'superficie',
        desc: 'La casa della navicella. Più sale di livello, più lontano arriva e più carico porta.',
        costi: [
          { regolite: 120, ferro: 20, vetro: 8, componenti: 10 },
          { regolite: 1000, acciaio: 140, vetro: 100, componenti: 120 },
          { regolite: 3200, acciaio: 450, titanio: 220, circuiti: 140 },
          { regolite: 8000, titanio: 700, circuiti: 500, zarsite: 60 }
        ],
        tempi: [40, 80, 100, 120],
        nucleo: [4, 6, 8, 10],            // livello del Nucleo che serve per ogni livello dell'Hangar
        stiva:  [150, 350, 800, 1800],    // quanti pezzi porta la navicella
        motore: [1, 1.3, 1.6, 2]          // velocità della navicella (2 = viaggi lunghi la metà)
      },
      molo: {
        nome: 'Molo', dove: 'superficie',
        desc: 'Il porto dei razzetti da carico. Ne serve uno a Casa e uno su ogni asteroide da collegare.',
        costi: [
          { regolite: 700, acciaio: 100, componenti: 100, vetro: 60 },
          { regolite: 1000, acciaio: 150, componenti: 120 },
          { regolite: 1500, acciaio: 220, titanio: 60 },
          { regolite: 2200, acciaio: 320, titanio: 100, circuiti: 50 },
          { regolite: 3200, acciaio: 450, titanio: 160, circuiti: 90 },
          { regolite: 4500, acciaio: 620, titanio: 240, circuiti: 140 },
          { regolite: 6000, titanio: 340, circuiti: 220, zarsite: 20 },
          { regolite: 8000, titanio: 480, circuiti: 320, zarsite: 35 },
          { regolite: 10500, titanio: 660, circuiti: 450, zarsite: 55 },
          { regolite: 13500, titanio: 900, circuiti: 620, zarsite: 80 }
        ],
        tempi: [60, 60, 70, 80, 90, 100, 110, 120, 120, 120],
        rotte:    [1, 1, 2, 2, 2, 3, 3, 3, 4, 4],                          // il Molo di Casa: quanti asteroidi può collegare
        carico:   [80, 130, 200, 290, 400, 530, 680, 850, 1050, 1300],     // i Moli lontani: pezzi che il razzetto porta a ogni viaggio
        deposito: [150, 250, 400, 600, 850, 1150, 1500, 1900, 2400, 3000], // i Moli lontani: spazio per OGNI risorsa che aspetta il razzetto
        squadra:  [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]                         // i Moli lontani: quanti lavoratori ci possono stare
      },
      alloggio: {
        nome: 'Alloggio', dove: 'grotta',
        desc: 'Casa per i coloni. Arrivano da soli se c\'è un letto libero e un po\' di cibo.',
        costi: [
          { regolite: 12 },
          { regolite: 30, ferro: 5 },
          { regolite: 60, ferro: 10, rame: 6 },
          { regolite: 100, vetro: 6, componenti: 8 },
          { regolite: 560, ferro: 140, vetro: 55, acciaio: 30 },
          { regolite: 980, acciaio: 75, componenti: 75 },
          { regolite: 1800, acciaio: 150, componenti: 130, circuiti: 35 },
          { regolite: 3150, acciaio: 310, titanio: 100, circuiti: 75 },
          { regolite: 5450, titanio: 250, circuiti: 170, zarsite: 30 },
          { regolite: 9800, titanio: 500, circuiti: 310, zarsite: 65 }
        ],
        tempi: [6, 15, 30, 45, 60, 75, 90, 100, 110, 120],
        letti: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]
      },
      fonderia: {
        nome: 'Fonderia', dove: 'grotta',
        desc: 'Fonde i minerali grezzi. Con un colono lavora da sola.',
        lavoratori: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3],
        costi: [
          { regolite: 20, ferroGrezzo: 4 },
          { regolite: 40, ferro: 8 },
          { regolite: 70, rame: 10 },
          { regolite: 110, componenti: 10 },
          { regolite: 590, componenti: 70, acciaio: 40 },
          { regolite: 1050, acciaio: 120, vetro: 120 },
          { regolite: 1950, acciaio: 220, titanio: 70 },
          { regolite: 3450, titanio: 180, circuiti: 100 },
          { regolite: 5900, titanio: 340, circuiti: 200, zarsite: 35 },
          { regolite: 10700, titanio: 630, circuiti: 380, zarsite: 75 }
        ],
        tempi: [8, 20, 35, 50, 60, 75, 90, 100, 110, 120],
        velocita: [1, 1.4, 1.8, 2.2, 2.6, 3, 3.4, 3.8, 4.2, 4.6]
      },
      magazzino: {
        nome: 'Magazzino', dove: 'grotta',
        desc: 'Dà più spazio a tutte le risorse.',
        costi: [
          { regolite: 25, ferro: 4 },
          { regolite: 50, ferro: 10 },
          { regolite: 90, rame: 10 },
          { regolite: 140, componenti: 8 },
          { regolite: 700, ferro: 210, acciaio: 35 },
          { regolite: 1250, acciaio: 120, vetro: 75 },
          { regolite: 2250, acciaio: 250, componenti: 180 },
          { regolite: 3900, acciaio: 450, titanio: 130 },
          { regolite: 6700, titanio: 310, circuiti: 140 },
          { regolite: 12000, titanio: 600, circuiti: 280, zarsite: 50 }
        ],
        tempi: [8, 20, 35, 50, 60, 75, 90, 100, 110, 120],
        capienza: [60, 130, 210, 300, 1450, 2150, 3200, 4550, 6150, 8200]      // spazio in più per ogni risorsa
      },
      officina: {
        nome: 'Officina', dove: 'grotta',
        desc: 'Monta i pezzi complessi. Con un colono lavora da sola.',
        lavoratori: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3],
        costi: [
          { regolite: 40, ferro: 10, rame: 6 },
          { regolite: 60, ferro: 14, rame: 10 },
          { regolite: 90, rame: 14, vetro: 8 },
          { regolite: 130, vetro: 10, componenti: 14 },
          { regolite: 670, vetro: 85, componenti: 85, acciaio: 35 },
          { regolite: 1200, acciaio: 120, componenti: 150 },
          { regolite: 2100, acciaio: 220, circuiti: 55, titanio: 40 },
          { regolite: 3700, titanio: 180, circuiti: 130 },
          { regolite: 6450, titanio: 360, circuiti: 220, zarsite: 35 },
          { regolite: 11300, titanio: 700, circuiti: 450, zarsite: 75 }
        ],
        tempi: [12, 20, 35, 50, 60, 75, 90, 100, 110, 120],
        velocita: [1, 1.4, 1.8, 2.2, 2.6, 3, 3.4, 3.8, 4.2, 4.6],
        limiteIniziale: 10                 // appena costruita si ferma a 10 pezzi (si cambia dal pannello)
      },
      laboratorio: {
        nome: 'Laboratorio', dove: 'grotta',
        desc: 'I coloni studiano e producono Dati. Con i Dati compri le ricerche.',
        lavoratori: [1, 1, 2, 2, 2, 2, 3, 3, 3, 3],
        costi: [
          { regolite: 530, vetro: 70, componenti: 70, acciaio: 35 },
          { regolite: 700, vetro: 100, componenti: 100 },
          { regolite: 910, acciaio: 70, vetro: 140 },
          { regolite: 1150, acciaio: 100, componenti: 150 },
          { regolite: 1450, acciaio: 150, vetro: 210 },
          { regolite: 2100, acciaio: 240, circuiti: 55 },
          { regolite: 3150, titanio: 110, circuiti: 110 },
          { regolite: 4550, titanio: 220, circuiti: 200 },
          { regolite: 6700, titanio: 390, circuiti: 340, zarsite: 40 },
          { regolite: 10700, titanio: 700, circuiti: 560, zarsite: 100 }
        ],
        tempi: [30, 30, 40, 50, 60, 75, 90, 100, 110, 120],
        ciclo: [6, 5.4, 4.8, 4.3, 3.8, 3.4, 3, 2.7, 2.4, 2.2]      // secondi per 1 dato, per ogni lavoratore
      },
      serra: {
        nome: 'Serra idroponica', dove: 'grotta',
        desc: 'Orti sotto le lampade, dentro la roccia. Funziona come una Cupola.',
        lavoratori: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        costi: [
          { regolite: 780, vetro: 150, acciaio: 75, circuiti: 20 },
          { regolite: 940, vetro: 200, acciaio: 100 },
          { regolite: 1150, vetro: 240, acciaio: 120 },
          { regolite: 1350, vetro: 290, componenti: 150 },
          { regolite: 1700, vetro: 350, acciaio: 180 },
          { regolite: 2100, vetro: 430, circuiti: 55 },
          { regolite: 3150, vetro: 630, titanio: 90 },
          { regolite: 4550, titanio: 180, circuiti: 130 },
          { regolite: 6700, titanio: 340, circuiti: 220, zarsite: 35 },
          { regolite: 10700, titanio: 600, circuiti: 410, zarsite: 75 }
        ],
        tempi: [40, 30, 40, 50, 60, 75, 90, 100, 110, 120],
        orti: [3, 4, 4, 5, 5, 6, 6, 7, 7, 8]
      },
      robot: {
        nome: 'Stazione robot', dove: 'grotta',
        desc: 'Costruisce robot operai: lavorano come i coloni ma non mangiano.',
        costi: [
          { acciaio: 270, componenti: 270, circuiti: 90, titanio: 70 },
          { acciaio: 310, componenti: 310, circuiti: 110 },
          { acciaio: 380, circuiti: 140, titanio: 90 },
          { acciaio: 450, circuiti: 180, titanio: 130 },
          { acciaio: 530, circuiti: 220, titanio: 170 },
          { acciaio: 670, circuiti: 280, titanio: 210 },
          { acciaio: 850, circuiti: 350, titanio: 270 },
          { titanio: 410, circuiti: 500, zarsite: 30 },
          { titanio: 620, circuiti: 730, zarsite: 55 },
          { titanio: 950, circuiti: 1050, zarsite: 100 }
        ],
        tempi: [60, 40, 50, 60, 70, 80, 90, 100, 110, 120],
        robot: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]       // quanti robot dà a ogni livello
      },
      trivella: {
        nome: 'Trivella', dove: 'filone',
        desc: 'Si monta su un filone ed estrae da sola. Ha bisogno di almeno un colono.',
        lavoratori: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3],
        costi: [
          { regolite: 10, ferro: 6 },
          { ferro: 12, rame: 4 },
          { rame: 12, componenti: 4 },
          { componenti: 12, vetro: 6 },
          { componenti: 70, acciaio: 35 },
          { acciaio: 85, vetro: 75, componenti: 75 },
          { acciaio: 150, titanio: 40, circuiti: 20 },
          { acciaio: 200, titanio: 110, circuiti: 65 },
          { titanio: 220, circuiti: 130, zarsite: 17 },
          { titanio: 410, circuiti: 240, zarsite: 35 }
        ],
        tempi: [8, 20, 35, 50, 60, 70, 80, 90, 100, 110],
        ciclo: [3, 2.15, 1.65, 1.35, 1.15, 1, 0.88, 0.79, 0.71, 0.65]     // secondi per estrarre 1 pezzo, per ogni lavoratore (a parità di livello 2 trivelle danno quello che fonde 1 fonderia)
      }
    },

    /* ---------------- COLTURE (cosa cresce nelle cupole e nelle serre) ----------------
       tempo = secondi per crescere, resa = cibo che dà,
       costo = cosa serve per seminare,
       nucleo  = livello del Nucleo che la sblocca,
       livello = livello che deve avere la Cupola (o la Serra) per coltivarla,
       colore = il colore del frutto (un nome preso da js/palette.js).
       Il cibo deve bastare "giusto giusto": con cupole e serre tenute al livello
       del Nucleo se ne produce circa una volta e mezza quello che si mangia;
       lasciandole indietro di un paio di livelli non basta più.              */
    colture: {
      alga:     { nome: 'Alghe',            tempo: 12,  resa: 2,  costo: {},              nucleo: 1, livello: 1, colore: 'turchese' },
      patata:   { nome: 'Patate di roccia', tempo: 40,  resa: 8,  costo: { ghiaccio: 1 }, nucleo: 2, livello: 2, colore: 'sabbia' },
      fagiolo:  { nome: 'Fagioli lunari',   tempo: 60,  resa: 14, costo: { ghiaccio: 2 }, nucleo: 3, livello: 3, colore: 'giallo' },
      pomodoro: { nome: 'Pomodori nani',    tempo: 60,  resa: 17, costo: { ghiaccio: 3 }, nucleo: 5, livello: 5, colore: 'rosso' },
      grano:    { nome: 'Grano stellare',   tempo: 80,  resa: 24, costo: { ghiaccio: 4 }, nucleo: 7, livello: 7, colore: 'giallo' },
      zucca:    { nome: 'Zucche giganti',   tempo: 100, resa: 33, costo: { ghiaccio: 6 }, nucleo: 9, livello: 9, colore: 'arancio' }
    },

    /* ---------------- RICETTE (cosa fanno le macchine) ----------------
       da = cosa consuma, a = cosa produce, nucleo = livello che la sblocca */
    ricette: {
      fonderia: [
        { id: 'ferro',   nome: 'Lingotto di ferro',   da: { ferroGrezzo: 2 },        a: { ferro: 1 },   tempo: 3 },
        { id: 'rame',    nome: 'Lingotto di rame',    da: { rameGrezzo: 2 },         a: { rame: 1 },    tempo: 3 },
        { id: 'vetro',   nome: 'Vetro',               da: { silicio: 2 },            a: { vetro: 1 },   tempo: 3 },
        { id: 'acciaio', nome: 'Acciaio',             da: { ferro: 1, regolite: 2 }, a: { acciaio: 1 }, tempo: 5, nucleo: 5 },
        { id: 'titanio', nome: 'Lingotto di titanio', da: { titanioGrezzo: 2 },      a: { titanio: 1 }, tempo: 6, nucleo: 6 }
      ],
      officina: [
        { id: 'componenti', nome: 'Componenti', da: { ferro: 1, rame: 1 },  a: { componenti: 1 }, tempo: 8 },
        { id: 'circuiti',   nome: 'Circuiti',   da: { rame: 2, vetro: 1 },  a: { circuiti: 1 },   tempo: 12, nucleo: 6 }
      ]
    },

    /* Le macchine con un colono si fermano quando hai già abbastanza pezzi,
       così non consumano tutto il materiale. Questi sono i limiti tra cui
       scegliere col tasto − e + (0 = nessun limite, va avanti finché c'è spazio). */
    limitiProduzione: [5, 10, 20, 30, 50, 100, 200, 500, 1000, 0],

    /* ---------------- RICERCHE (si comprano nel Laboratorio) ----------------
       Ogni ricerca ha più livelli. "effetto" è quanto migliora OGNI livello
       (0.15 = +15%). Il livello più alto che puoi comprare dipende dal
       livello del Laboratorio: vedi "laboratorioPerLivello".                */
    laboratorioPerLivello: [1, 3, 5, 7, 9],      // il livello 1 delle ricerche vuole il Laboratorio a 1, il 2 a 3...
    ricerche: {
      cantieri:  { nome: 'Cantieri rapidi',     effetto: 0.15, desc: 'Costruzioni e miglioramenti finiscono prima.',
                   costi: [{ dati: 40, acciaio: 40 }, { dati: 110, acciaio: 110 }, { dati: 290, titanio: 80 }, { dati: 650, titanio: 220 }, { dati: 1300, titanio: 480, zarsite: 60 }] },
      semi:      { nome: 'Semi scelti',         effetto: 0.10, desc: 'Ogni raccolto dà più cibo.',
                   costi: [{ dati: 40, ghiaccio: 75 }, { dati: 110, ghiaccio: 220 }, { dati: 290, vetro: 190 }, { dati: 650, vetro: 500 }, { dati: 1300, circuiti: 320, zarsite: 40 }] },
      forni:     { nome: 'Forni efficienti',    effetto: 0.10, desc: 'Le Fonderie lavorano più in fretta.',
                   costi: [{ dati: 40, ferro: 150 }, { dati: 110, acciaio: 110 }, { dati: 290, acciaio: 290 }, { dati: 650, titanio: 220 }, { dati: 1300, titanio: 480, zarsite: 40 }] },
      montaggio: { nome: 'Catena di montaggio', effetto: 0.10, desc: 'Le Officine lavorano più in fretta.',
                   costi: [{ dati: 40, componenti: 75 }, { dati: 110, componenti: 200 }, { dati: 290, circuiti: 80 }, { dati: 650, circuiti: 220 }, { dati: 1300, circuiti: 520, zarsite: 40 }] },
      turbo:     { nome: 'Trivelle turbo',      effetto: 0.10, desc: 'Le Trivelle estraggono più in fretta.',
                   costi: [{ dati: 50, componenti: 75 }, { dati: 140, acciaio: 140 }, { dati: 350, titanio: 95 }, { dati: 790, titanio: 250, circuiti: 140 }, { dati: 1500, titanio: 560, zarsite: 60 }] },
      scaffali:  { nome: 'Scaffali alti',       effetto: 0.10, desc: 'Più spazio per tutte le risorse.',
                   costi: [{ dati: 50, ferro: 200 }, { dati: 140, acciaio: 170 }, { dati: 350, acciaio: 420 }, { dati: 790, titanio: 290 }, { dati: 1500, titanio: 640, zarsite: 60 }] },
      razioni:   { nome: 'Razioni furbe',       effetto: 0.08, desc: 'I coloni mangiano un po\' meno.',
                   costi: [{ dati: 40, cibo: 380 }, { dati: 110, cibo: 840 }, { dati: 290, cibo: 1900 }, { dati: 650, cibo: 4300 }, { dati: 1300, cibo: 9600 }] },
      punte:     { nome: 'Punte al diamante',   effetto: 0.15, desc: 'Briciola scava ed estrae più in fretta. Utile sulla roccia dura degli altri asteroidi.',
                   costi: [{ dati: 40, acciaio: 40 }, { dati: 110, acciaio: 110 }, { dati: 290, titanio: 80 }, { dati: 650, titanio: 220 }, { dati: 1300, titanio: 480, zarsite: 60 }] },
      archivio:  { nome: 'Archivio ordinato',   effetto: 0.12, desc: 'Il Laboratorio produce più Dati.',
                   costi: [{ dati: 50, vetro: 75 }, { dati: 140, vetro: 200 }, { dati: 350, circuiti: 80 }, { dati: 790, circuiti: 220 }, { dati: 1500, circuiti: 520, zarsite: 40 }] }
    },

    /* ---------------- NAVICELLA (si costruisce nell'Hangar) ---------------- */
    navicella: {
      costo: { ferro: 30, rame: 20, vetro: 15, componenti: 20, zarsite: 8, cibo: 80 },
      tempo: 90,
      viaggioMinimo: 10        // un volo non dura mai meno di così (secondi)
      // stiva e velocità dipendono dal livello dell'Hangar: vedi "hangar" negli edifici
    },

    /* ---------------- RAZZETTI DA CARICO (partono dai Moli lontani verso Casa) ---------------- */
    razzetti: {
      sosta: 4,         // secondi fermo al Molo per caricare
      attesa: 15,       // se il carico non è pieno, aspetta al massimo così prima di partire lo stesso
      velocita: 1       // 1 = ci mette quanto la distanza dell'asteroide, 2 = la metà
    },

    /* ---------------- ASTEROIDI ----------------
       distanza = secondi di volo da Casa (con la prima navicella)
       hangar   = livello dell'Hangar che serve per arrivarci
       mappa    = dove sta sulla Mappa della Cintura (x e y da 0 a 1)
       colonnaNave = dove atterra la navicella (lì non si costruisce)
       massimi  = quanti edifici di ogni tipo ci si possono mettere (a Casa decide il Nucleo)
       profilo = quante celle di roccia ha ogni colonna (dall'alto in basso)
       strati  = le fasce di roccia, dall'alto verso il cuore:
         aspetto    = come è disegnato (crosta, mantello, profondo, abisso, cuore)
         righe      = da quale a quale riga
         durezza    = potenza del trapano che serve
         tempoScavo = secondi per scavare una cella col Trapano Mk1
         regolite   = regolite che dà ogni cella scavata
         resaTasca  = quanto dà una cella con dentro un minerale
         filoni     = punti che non finiscono mai (uno per riga della lista)
         tasche     = celle con un po' di minerale dentro                   */
    asteroidi: {
      casa: {
        nome: 'Casa', desc: 'Il tuo avamposto.',
        distanza: 0, mappa: { x: 0.24, y: 0.62 },
        seme: 7,                                   // cambia questo numero per avere un asteroide diverso (solo partite nuove)
        profilo: [6, 10, 13, 15, 16, 15, 13, 10, 6],
        colonnaNucleo: 4,
        strati: [
          { nome: 'Crosta', aspetto: 'crosta', righe: [1, 3], durezza: 1, tempoScavo: 2, regolite: 2, resaTasca: 4,
            filoni: [{ ris: 'regolite', righe: [1, 1] }, { ris: 'ferroGrezzo', righe: [2, 3] }],
            tasche: [{ ris: 'ferroGrezzo', quante: 2, righe: [1, 1] }, { ris: 'ferroGrezzo', quante: 5 }, { ris: 'ghiaccio', quante: 4 }] },
          { nome: 'Mantello', aspetto: 'mantello', righe: [4, 7], durezza: 2, tempoScavo: 4, regolite: 3, resaTasca: 5,
            filoni: [{ ris: 'rameGrezzo', righe: [4, 6] }, { ris: 'ghiaccio', righe: [4, 5] }, { ris: 'regolite' }, { ris: 'ferroGrezzo' }],
            tasche: [{ ris: 'rameGrezzo', quante: 7 }, { ris: 'ferroGrezzo', quante: 4 }, { ris: 'ghiaccio', quante: 5 }] },
          { nome: 'Profondo', aspetto: 'profondo', righe: [8, 11], durezza: 3, tempoScavo: 6, regolite: 4, resaTasca: 6,
            filoni: [{ ris: 'silicio', righe: [8, 9] }, { ris: 'rameGrezzo' }, { ris: 'ghiaccio' }, { ris: 'regolite' }],
            tasche: [{ ris: 'silicio', quante: 5 }, { ris: 'zarsite', quante: 4 }, { ris: 'rameGrezzo', quante: 3 }] },
          { nome: 'Abisso', aspetto: 'abisso', righe: [12, 14], durezza: 4, tempoScavo: 9, regolite: 5, resaTasca: 8,
            filoni: [{ ris: 'titanioGrezzo', righe: [12, 13] }, { ris: 'silicio' }],
            tasche: [{ ris: 'titanioGrezzo', quante: 4 }, { ris: 'zarsite', quante: 3 }, { ris: 'ghiaccio', quante: 2 }] },
          { nome: 'Cuore', aspetto: 'cuore', righe: [15, 16], durezza: 5, tempoScavo: 12, regolite: 6, resaTasca: 10,
            filoni: [{ ris: 'zarsite', righe: [16, 16] }, { ris: 'titanioGrezzo', righe: [15, 15] }],
            tasche: [{ ris: 'zarsite', quante: 2 }] }
        ]
      },

      /* Più lontano da Casa = roccia più dura e minerali più ricchi. */
      scheggia: {
        nome: 'Scheggia', desc: 'Un sasso rugginoso a due passi da Casa: pieno di ferro.',
        distanza: 30, hangar: 1, mappa: { x: 0.42, y: 0.44 },
        seme: 21,
        profilo: [3, 5, 6, 6, 5, 3],
        colonnaNave: 1,
        massimi: { molo: 1, trivella: 4 },
        strati: [
          { nome: 'Crosta rugginosa', aspetto: 'mantello', righe: [1, 2], durezza: 3, tempoScavo: 6, regolite: 1, resaTasca: 12,
            filoni: [{ ris: 'ferroGrezzo', righe: [2, 2] }],
            tasche: [{ ris: 'ferroGrezzo', quante: 4 }, { ris: 'rameGrezzo', quante: 2 }] },
          { nome: 'Nocciolo', aspetto: 'profondo', righe: [3, 4], durezza: 4, tempoScavo: 10, regolite: 2, resaTasca: 16,
            filoni: [{ ris: 'ferroGrezzo' }, { ris: 'regolite' }],
            tasche: [{ ris: 'ferroGrezzo', quante: 3 }, { ris: 'titanioGrezzo', quante: 2 }] },
          { nome: 'Cuore di ferro', aspetto: 'abisso', righe: [5, 6], durezza: 5, tempoScavo: 14, regolite: 2, resaTasca: 20,
            filoni: [{ ris: 'ferroGrezzo' }],
            tasche: [{ ris: 'zarsite', quante: 2 }, { ris: 'ferroGrezzo', quante: 2 }] }
        ]
      },
      brina: {
        nome: 'Brina', desc: 'Una palla di ghiaccio sporco: acqua, silicio e titanio.',
        distanza: 60, hangar: 2, mappa: { x: 0.62, y: 0.60 },
        seme: 33,
        profilo: [4, 6, 8, 9, 8, 6, 4],
        colonnaNave: 5,
        massimi: { molo: 1, trivella: 6 },
        strati: [
          { nome: 'Neve vecchia', aspetto: 'brina', righe: [1, 3], durezza: 4, tempoScavo: 9, regolite: 1, resaTasca: 14,
            filoni: [{ ris: 'ghiaccio', righe: [2, 3] }, { ris: 'silicio', righe: [2, 3] }],
            tasche: [{ ris: 'ghiaccio', quante: 5 }, { ris: 'silicio', quante: 4 }] },
          { nome: 'Ghiaccio blu', aspetto: 'gelo', righe: [4, 6], durezza: 5, tempoScavo: 13, regolite: 2, resaTasca: 18,
            filoni: [{ ris: 'silicio' }, { ris: 'titanioGrezzo' }, { ris: 'ghiaccio' }],
            tasche: [{ ris: 'titanioGrezzo', quante: 4 }, { ris: 'zarsite', quante: 2 }] },
          { nome: 'Cuore gelato', aspetto: 'abisso', righe: [7, 9], durezza: 6, tempoScavo: 18, regolite: 2, resaTasca: 24,
            filoni: [{ ris: 'titanioGrezzo' }],
            tasche: [{ ris: 'zarsite', quante: 3 }] }
        ]
      }
    },

    /* ---------------- OBIETTIVI ----------------
       Si fanno uno dopo l'altro, nell'ordine in cui sono scritti. "n" è il traguardo, "premio" il regalo.
       tipo: scavate | edificio | totale | coloni | lavoratori | trapano | nucleo | nave | ricerche
             viaggi (voli della navicella) | scavateFuori (rocce scavate lontano da Casa)
             portati (pezzi arrivati a Casa con navicella e razzetti) | squadra (lavoratori in trasferta)
             visitati (asteroidi raggiunti, oltre a Casa)
       "edificio" guarda Casa; con dove: 'scheggia' guarda quell'asteroide.
       Ogni obiettivo ha un nome interno ("id") che non va mai cambiato: la partita salvata ricorda
       quelli già fatti con quel nome. Così se ne possono aggiungere anche in mezzo alla lista.     */
    missioni: [
      { id: 'm1', titolo: 'Primi colpi di trapano', testo: 'Tocca le rocce a blocchi sotto la superficie: il robot Briciola le scava per te.',
        tipo: 'scavate', n: 3, premio: { regolite: 6 } },
      { id: 'm2', titolo: 'Una serra tra le stelle', testo: 'Tocca un punto libero in superficie (il segno +) e costruisci una Cupola.',
        tipo: 'edificio', edificio: 'cupola', n: 1, premio: { regolite: 8 } },
      { id: 'm3', titolo: 'Il primo raccolto', testo: 'Quando le alghe sono pronte, tocca la Cupola per raccoglierle.',
        tipo: 'totale', ris: 'cibo', n: 6, premio: { regolite: 8 } },
      { id: 'm4', titolo: 'Un tetto sopra la testa', testo: 'Tocca una stanza vuota (una roccia già scavata) e costruisci un Alloggio.',
        tipo: 'edificio', edificio: 'alloggio', n: 1, premio: { cibo: 6 } },
      { id: 'm5', titolo: 'Benvenuti!', testo: 'Aspetta i primi 2 coloni. Arrivano da soli se c\'è un po\' di cibo.',
        tipo: 'coloni', n: 2, premio: { regolite: 10 } },
      { id: 'm6', titolo: 'Al lavoro', testo: 'Tocca la Cupola e assegna un colono: raccoglie e semina da solo.',
        tipo: 'lavoratori', n: 1, premio: { regolite: 6 } },
      { id: 'm7', titolo: 'Qualcosa luccica', testo: 'Scava le rocce con i puntini arancioni: è ferro grezzo.',
        tipo: 'totale', ris: 'ferroGrezzo', n: 6, premio: { ferroGrezzo: 4 } },
      { id: 'm8', titolo: 'Fuoco!', testo: 'Costruisci una Fonderia in una stanza vuota.',
        tipo: 'edificio', edificio: 'fonderia', n: 1, premio: { ferroGrezzo: 4 } },
      { id: 'm9', titolo: 'Lingotti', testo: 'Tocca la Fonderia e avvia la fusione, oppure assegnale un colono.',
        tipo: 'totale', ris: 'ferro', n: 4, premio: { ferro: 2 } },
      { id: 'm10', titolo: 'Un trapano migliore', testo: 'Tocca il Nucleo e costruisci il Trapano Mk2: scava più in fretta e più in profondità.',
        tipo: 'trapano', n: 2, premio: { regolite: 15 } },
      { id: 'm11', titolo: 'L\'avamposto cresce', testo: 'Tocca il Nucleo e portalo al livello 2. Sblocca edifici nuovi.',
        tipo: 'nucleo', n: 2, premio: { cibo: 10 } },
      { id: 'm12', titolo: 'Lascia fare alla macchina', testo: 'Monta una Trivella su un filone (le stanze con i cristalli che brillano) e dalle un colono.',
        tipo: 'edificio', edificio: 'trivella', n: 1, premio: { ferro: 4 } },
      { id: 'm13', titolo: 'Più braccia', testo: 'Arriva a 4 coloni: costruisci un altro Alloggio o migliora quello che hai.',
        tipo: 'coloni', n: 4, premio: { cibo: 15 } },
      { id: 'm14', titolo: 'Fare spazio', testo: 'Costruisci un Magazzino: ogni risorsa avrà più spazio.',
        tipo: 'edificio', edificio: 'magazzino', n: 1, premio: { regolite: 20 } },
      { id: 'm15', titolo: 'Verde rame', testo: 'Più in basso c\'è il rame grezzo (puntini verde acqua). Fondilo nella Fonderia.',
        tipo: 'totale', ris: 'rame', n: 4, premio: { rame: 3 } },
      { id: 'm16', titolo: 'Un Nucleo più grande', testo: 'Porta il Nucleo al livello 3.',
        tipo: 'nucleo', n: 3, premio: { ghiaccio: 10 } },
      { id: 'm17', titolo: 'Mani esperte', testo: 'Costruisci un\'Officina in una stanza vuota.',
        tipo: 'edificio', edificio: 'officina', n: 1, premio: { ferro: 4, rame: 4 } },
      { id: 'm18', titolo: 'Pezzo per pezzo', testo: 'Nell\'Officina produci i Componenti (ferro + rame).',
        tipo: 'totale', ris: 'componenti', n: 4, premio: { componenti: 2 } },
      { id: 'm19', titolo: 'Roccia scura', testo: 'Tocca il Nucleo e costruisci il Trapano Mk3: buca anche lo strato Profondo.',
        tipo: 'trapano', n: 3, premio: { regolite: 30 } },
      { id: 'm20', titolo: 'Trasparente', testo: 'Nello strato Profondo c\'è il silicio (puntini bianchi). Nella Fonderia diventa vetro.',
        tipo: 'totale', ris: 'vetro', n: 4, premio: { vetro: 3 } },
      { id: 'm21', titolo: 'Una serra come si deve', testo: 'Migliora una Cupola fino al livello 3.',
        tipo: 'edificio', edificio: 'cupola', livello: 3, n: 1, premio: { cibo: 30 } },
      { id: 'm22', titolo: 'La luce viola', testo: 'Nella roccia scura c\'è un cristallo raro: la Zarsite (puntini viola). Trovala.',
        tipo: 'totale', ris: 'zarsite', n: 1, premio: { zarsite: 1 } },
      { id: 'm23', titolo: 'Una piccola città', testo: 'Porta il Nucleo al livello 4.',
        tipo: 'nucleo', n: 4, premio: { componenti: 5 } },
      { id: 'm24', titolo: 'La pista', testo: 'Costruisci l\'Hangar in superficie.',
        tipo: 'edificio', edificio: 'hangar', n: 1, premio: { zarsite: 2 } },
      { id: 'm25', titolo: 'Ali tue', testo: 'Tocca l\'Hangar e costruisci la navicella. Là fuori ci sono altri asteroidi...',
        tipo: 'nave', n: 1, premio: { cibo: 60 } },

      /* --- la Cintura: i primi viaggi (la navicella porta Briciola sugli asteroidi vicini) --- */
      { id: 'rotta', titolo: 'Prima rotta', testo: 'Apri la Mappa (il tasto col pianeta, in alto) e manda la navicella su Scheggia, il sasso qui vicino.',
        tipo: 'viaggi', n: 1, premio: { cibo: 60 } },
      { id: 'sbarco', titolo: 'Roccia nuova', testo: 'Su Scheggia la roccia è più dura, ma è piena di ferro. Scava 6 rocce: quello che trovi finisce nella stiva.',
        tipo: 'scavateFuori', n: 6, premio: { ferro: 20 } },
      { id: 'bottino', titolo: 'A casa col bottino', testo: 'Riempi la stiva (anche estraendo dai filoni) e torna a Casa dalla Mappa: la navicella scarica da sola. Porta a casa 100 pezzi.',
        tipo: 'portati', n: 100, premio: { componenti: 10 } },
      { id: 'm26', titolo: 'Spazio alle scorte', testo: 'Per crescere serve spazio: porta un Magazzino al livello 4.',
        tipo: 'edificio', edificio: 'magazzino', livello: 4, n: 1, premio: { regolite: 80 } },
      { id: 'm27', titolo: 'Si fa sul serio', testo: 'Porta il Nucleo al livello 5: arrivano l\'acciaio, il Laboratorio e un trapano nuovo.',
        tipo: 'nucleo', n: 5, premio: { ferro: 30 } },
      { id: 'm28', titolo: 'Tempra', testo: 'Nella Fonderia scegli la ricetta Acciaio (ferro + regolite).',
        tipo: 'totale', ris: 'acciaio', n: 10, premio: { acciaio: 8 } },
      { id: 'm29', titolo: 'Giù nell\'Abisso', testo: 'Costruisci il Trapano Mk4: buca la roccia blu dell\'Abisso.',
        tipo: 'trapano', n: 4, premio: { regolite: 100 } },
      { id: 'm30', titolo: 'Metallo leggero', testo: 'Nell\'Abisso c\'è il titanio grezzo (puntini blu). Scavane un po\'.',
        tipo: 'totale', ris: 'titanioGrezzo', n: 8, premio: { titanioGrezzo: 6 } },
      { id: 'm31', titolo: 'Cervelli al lavoro', testo: 'Costruisci un Laboratorio in una stanza vuota e dagli un colono.',
        tipo: 'edificio', edificio: 'laboratorio', n: 1, premio: { dati: 10 } },
      { id: 'm32', titolo: 'Eureka!', testo: 'Tocca il Laboratorio e compra 3 ricerche (bastano i primi livelli).',
        tipo: 'ricerche', n: 3, premio: { dati: 20 } },
      { id: 'm33', titolo: 'Un bel paesino', testo: 'Arriva a 20 coloni.',
        tipo: 'coloni', n: 20, premio: { cibo: 150 } },
      { id: 'm34', titolo: 'Sempre più su', testo: 'Porta il Nucleo al livello 6: arrivano titanio, circuiti e la Serra idroponica.',
        tipo: 'nucleo', n: 6, premio: { acciaio: 20 } },
      { id: 'm35', titolo: 'Verde sottoterra', testo: 'Costruisci una Serra idroponica in una stanza vuota.',
        tipo: 'edificio', edificio: 'serra', n: 1, premio: { ghiaccio: 60 } },
      { id: 'm36', titolo: 'Lingotti leggeri', testo: 'Nella Fonderia fondi il titanio grezzo.',
        tipo: 'totale', ris: 'titanio', n: 10, premio: { titanio: 8 } },
      { id: 'm37', titolo: 'Il cervello delle macchine', testo: 'Nell\'Officina monta i Circuiti (rame + vetro).',
        tipo: 'totale', ris: 'circuiti', n: 10, premio: { circuiti: 8 } },

      /* --- moli e razzetti: il trasporto diventa automatico --- */
      { id: 'molo', titolo: 'Il molo', testo: 'Costruisci un Molo in superficie, a Casa: è il porto dei razzetti da carico.',
        tipo: 'edificio', edificio: 'molo', n: 1, premio: { acciaio: 30 } },
      { id: 'capolinea', titolo: 'Capolinea', testo: 'Vola su Scheggia e costruisci un Molo anche lì (tocca un punto libero in superficie).',
        tipo: 'edificio', dove: 'scheggia', edificio: 'molo', n: 1, premio: { componenti: 30 } },
      { id: 'trasferta', titolo: 'In trasferta', testo: 'Tocca il Molo di Scheggia e manda 2 lavoratori. Poi monta una Trivella su un filone e dagliene uno.',
        tipo: 'squadra', n: 2, premio: { cibo: 200 } },
      { id: 'linea', titolo: 'Linea merci', testo: 'I razzetti vanno e vengono da soli. Fai arrivare a Casa 600 pezzi in tutto.',
        tipo: 'portati', n: 600, premio: { acciaio: 40 } },
      { id: 'm38', titolo: 'Quota sette', testo: 'Porta il Nucleo al livello 7: arrivano i robot e l\'ultimo trapano.',
        tipo: 'nucleo', n: 7, premio: { titanio: 15 } },
      { id: 'm39', titolo: 'La punta definitiva', testo: 'Costruisci il Trapano Mk5: arriva fino al Cuore dell\'asteroide.',
        tipo: 'trapano', n: 5, premio: { regolite: 300 } },
      { id: 'm40', titolo: 'Colleghi di latta', testo: 'Costruisci una Stazione robot: i robot lavorano e non mangiano.',
        tipo: 'edificio', edificio: 'robot', n: 1, premio: { circuiti: 15 } },
      { id: 'm41', titolo: 'Il cuore di Zars', testo: 'In fondo a tutto c\'è un filone di Zarsite. Raggiungilo e montaci una Trivella.',
        tipo: 'totale', ris: 'zarsite', n: 80, premio: { zarsite: 10 } },

      { id: 'ali2', titolo: 'Ali più grandi', testo: 'Porta l\'Hangar al livello 2: la navicella arriva più lontano e ha una stiva più grande.',
        tipo: 'edificio', edificio: 'hangar', livello: 2, n: 1, premio: { titanio: 20 } },
      { id: 'brina', titolo: 'Il sasso di ghiaccio', testo: 'Dalla Mappa vola su Brina: ghiaccio, silicio e titanio in quantità.',
        tipo: 'visitati', n: 2, premio: { ghiaccio: 150 } },
      { id: 'm42', titolo: 'Otto volante', testo: 'Porta il Nucleo al livello 8: c\'è posto per un secondo Laboratorio.',
        tipo: 'nucleo', n: 8, premio: { titanio: 40 } },
      { id: 'm43', titolo: 'Sapere è potere', testo: 'Arriva a 16 livelli di ricerca in tutto (migliora anche il Laboratorio).',
        tipo: 'ricerche', n: 16, premio: { dati: 100 } },
      { id: 'm44', titolo: 'Una vera città', testo: 'Arriva a 60 coloni.',
        tipo: 'coloni', n: 60, premio: { cibo: 800 } },
      { id: 'm45', titolo: 'Gruviera', testo: 'Scava 95 rocce in tutto: ormai l\'asteroide è quasi tutto stanze.',
        tipo: 'scavate', n: 95, premio: { regolite: 500 } },
      { id: 'm46', titolo: 'Quasi in cima', testo: 'Porta il Nucleo al livello 9.',
        tipo: 'nucleo', n: 9, premio: { circuiti: 60 } },
      { id: 'm47', titolo: 'Maestri fonditori', testo: 'Porta una Fonderia al livello 9.',
        tipo: 'edificio', edificio: 'fonderia', livello: 9, n: 1, premio: { zarsite: 20 } },
      { id: 'm48', titolo: 'Tutto lo scibile', testo: 'Arriva a 32 livelli di ricerca in tutto.',
        tipo: 'ricerche', n: 32, premio: { dati: 300 } },
      { id: 'm49', titolo: 'Il grande Nucleo', testo: 'Porta il Nucleo al livello 10. È il più alto, per ora.',
        tipo: 'nucleo', n: 10, premio: { zarsite: 50 } },
      { id: 'm50', titolo: 'Capolavoro', testo: 'Porta una Cupola al livello 10: dodici orti sotto un solo vetro.',
        tipo: 'edificio', edificio: 'cupola', livello: 10, n: 1, premio: { cibo: 2000 } }
    ]
  };

})(window.ZARS = window.ZARS || {});
