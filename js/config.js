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

    versione: '1.0.1',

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
      aurite:        { nome: 'Aurite',              desc: 'Pepite dorate. A Casa non ce n\'è: sta nella roccia più dura degli altri asteroidi. Va fusa nella Fonderia.' },
      tizzonite:     { nome: 'Tizzonite',           desc: 'Un cristallo rosso che resta caldo per sempre. Solo in fondo a Tizzone.' },
      zarsite:       { nome: 'Zarsite',             desc: 'Cristallo raro che brilla. Qualche tasca in profondità, e un filone nel Cuore.' },
      ferro:         { nome: 'Lingotti di ferro',   desc: 'Ferro pronto per costruire.' },
      rame:          { nome: 'Lingotti di rame',    desc: 'Rame pronto per costruire.' },
      vetro:         { nome: 'Vetro',               desc: 'Serve per cupole e oblò.' },
      acciaio:       { nome: 'Acciaio',             desc: 'Ferro reso più forte nella Fonderia. Serve dal livello 5 in su.' },
      titanio:       { nome: 'Lingotti di titanio', desc: 'Leggero e durissimo. Serve per le cose più avanzate.' },
      oro:           { nome: 'Lingotti d\'oro',     desc: 'Aurite lavata col ghiaccio e poi fusa. Serve per tutto quello che va oltre il livello 10.' },
      componenti:    { nome: 'Componenti',          desc: 'Pezzi montati in Officina. Servono per le cose avanzate.' },
      circuiti:      { nome: 'Circuiti',            desc: 'Rame e vetro montati in Officina. Il cervello delle macchine.' },
      celle:         { nome: 'Celle di energia',    desc: 'Tizzonite, acciaio e zarsite montati in Officina. Servono dal livello 13 del Nucleo.' },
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
      { nome: 'Trapano Mk5', potenza: 5, velocita: 4.8, coda: 8, estrae: 4, nucleo: 7, costo: { acciaio: 110, titanio: 85, circuiti: 55 } },
      { nome: 'Trapano Mk6', potenza: 6, velocita: 6.4, coda: 10, estrae: 5, nucleo: 10, costo: { titanio: 900, circuiti: 700, zarsite: 150 } },
      { nome: 'Trapano Mk7', potenza: 7, velocita: 8.4, coda: 12, estrae: 6, nucleo: 12, costo: { titanio: 1800, oro: 450, circuiti: 1400, zarsite: 300 } }
    ],

    /* ---------------- FILONI (i punti che non finiscono mai) ---------------- */
    filone: {
      resaScoperta: 3,     // quanto ti dà quando lo scopri scavando
      tempoManuale: 3,     // secondi per estrarre a mano (diviso la velocità del trapano)
      // quanto è lento un filone (a mano e con la trivella): 2 = rende la metà, 0.5 = rende il doppio.
      // La regolite è roccia comune e viene su in fretta; ghiaccio e titanio vengono su piano; la zarsite è rara.
      // Regola delle catene: a parità di livello 2 trivelle danno il grezzo che fonde 1 fonderia
      // (controlla con: node tools/rapporti.js).
      lentezza: { zarsite: 6, regolite: 0.5, ghiaccio: 2, titanioGrezzo: 2, aurite: 2, tizzonite: 4 }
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
      { costo: { regolite: 320, ferro: 140, rame: 85, vetro: 70, componenti: 70, cibo: 350 }, tempo: 75,
        capienza: 840, bonus: 1.40,
        massimi: { cupola: 4, alloggio: 4, fonderia: 4, magazzino: 4, trivella: 10, officina: 2, hangar: 1, laboratorio: 1 } },
      { costo: { regolite: 810, acciaio: 140, vetro: 180, componenti: 180, cibo: 910 }, tempo: 90,
        capienza: 1550, bonus: 1.50,
        massimi: { cupola: 4, alloggio: 5, fonderia: 6, magazzino: 4, trivella: 11, officina: 3, hangar: 1, laboratorio: 1, serra: 1, molo: 1 } },
      { costo: { regolite: 1750, acciaio: 390, titanio: 130, circuiti: 110, cibo: 1900 }, tempo: 100,
        capienza: 2500, bonus: 1.60,
        massimi: { cupola: 5, alloggio: 5, fonderia: 7, magazzino: 5, trivella: 12, officina: 3, hangar: 1, laboratorio: 1, serra: 1, robot: 1, molo: 1 } },
      { costo: { regolite: 3150, acciaio: 770, titanio: 350, circuiti: 290, zarsite: 55, cibo: 3450 }, tempo: 110,
        capienza: 3700, bonus: 1.75,
        massimi: { cupola: 5, alloggio: 6, fonderia: 8, magazzino: 6, trivella: 13, officina: 4, hangar: 1, laboratorio: 2, serra: 1, robot: 2, molo: 1 } },
      { costo: { regolite: 4050, acciaio: 1100, titanio: 620, circuiti: 520, zarsite: 100, cibo: 4700 }, tempo: 120,
        capienza: 5500, bonus: 1.90,
        massimi: { cupola: 5, alloggio: 7, fonderia: 9, magazzino: 7, trivella: 14, officina: 4, hangar: 1, laboratorio: 2, serra: 2, robot: 2, molo: 1 } },
      { costo: { regolite: 6350, acciaio: 1900, titanio: 1150, circuiti: 1100, zarsite: 280, cibo: 8250 }, tempo: 120,
        capienza: 7850, bonus: 2.00,
        massimi: { cupola: 6, alloggio: 8, fonderia: 10, magazzino: 8, trivella: 14, officina: 5, hangar: 1, laboratorio: 2, serra: 2, robot: 3, molo: 1 } },
      /* --- secondo blocco: dal livello 11 il Nucleo chiede oro (e dal 13 celle di energia), che si trovano solo lontano da Casa --- */
      { costo: { regolite: 7150, vetro: 1350, acciaio: 2250, titanio: 1350, circuiti: 1000, oro: 550, zarsite: 650, cibo: 9250 }, tempo: 120,
        capienza: 9750, bonus: 2.10,
        massimi: { cupola: 6, alloggio: 8, fonderia: 11, magazzino: 9, trivella: 14, officina: 6, hangar: 1, laboratorio: 2, serra: 3, robot: 3, molo: 1 } },
      { costo: { regolite: 8500, vetro: 1600, acciaio: 2600, titanio: 1600, circuiti: 1200, oro: 660, zarsite: 770, cibo: 11100 }, tempo: 120,
        capienza: 12500, bonus: 2.20,
        massimi: { cupola: 6, alloggio: 9, fonderia: 11, magazzino: 9, trivella: 14, officina: 6, hangar: 1, laboratorio: 3, serra: 3, robot: 3, molo: 1 } },
      { costo: { regolite: 10300, vetro: 1950, acciaio: 3250, titanio: 1950, circuiti: 1450, oro: 800, celle: 310, zarsite: 950, cibo: 13300 }, tempo: 120,
        capienza: 16400, bonus: 2.30,
        massimi: { cupola: 6, alloggio: 9, fonderia: 12, magazzino: 10, trivella: 14, officina: 6, hangar: 1, laboratorio: 3, serra: 3, robot: 4, molo: 1 } },
      { costo: { regolite: 12400, vetro: 2450, acciaio: 3900, titanio: 2450, circuiti: 1750, oro: 990, celle: 360, zarsite: 1200, cibo: 15900 }, tempo: 120,
        capienza: 21300, bonus: 2.40,
        massimi: { cupola: 6, alloggio: 10, fonderia: 12, magazzino: 10, trivella: 14, officina: 7, hangar: 1, laboratorio: 3, serra: 3, robot: 4, molo: 1 } },
      { costo: { regolite: 13600, vetro: 2700, acciaio: 4300, titanio: 2700, circuiti: 1950, oro: 1100, celle: 430, zarsite: 1300, cibo: 17600 }, tempo: 120,
        capienza: 35800, bonus: 2.50,
        massimi: { cupola: 6, alloggio: 10, fonderia: 13, magazzino: 11, trivella: 14, officina: 7, hangar: 1, laboratorio: 3, serra: 3, robot: 4, molo: 1 } },
      { costo: { regolite: 16400, vetro: 3350, acciaio: 5300, titanio: 3350, circuiti: 2400, oro: 1350, celle: 500, zarsite: 1550, cibo: 20900 }, tempo: 120,
        capienza: 46700, bonus: 2.60,
        massimi: { cupola: 6, alloggio: 10, fonderia: 13, magazzino: 11, trivella: 14, officina: 8, hangar: 1, laboratorio: 3, serra: 3, robot: 5, molo: 1 } },
      { costo: { regolite: 19600, vetro: 4000, acciaio: 6400, titanio: 4000, circuiti: 2950, oro: 1700, celle: 620, zarsite: 1900, cibo: 25200 }, tempo: 120,
        capienza: 60700, bonus: 2.70,
        massimi: { cupola: 6, alloggio: 11, fonderia: 13, magazzino: 12, trivella: 14, officina: 8, hangar: 1, laboratorio: 3, serra: 3, robot: 5, molo: 1 } },
      { costo: { regolite: 23500, vetro: 4950, acciaio: 7900, titanio: 4950, circuiti: 3650, oro: 1950, celle: 730, zarsite: 2350, cibo: 30400 }, tempo: 120,
        capienza: 79000, bonus: 2.80,
        massimi: { cupola: 6, alloggio: 11, fonderia: 14, magazzino: 12, trivella: 14, officina: 8, hangar: 1, laboratorio: 3, serra: 3, robot: 5, molo: 1 } },
      { costo: { regolite: 28300, vetro: 6000, acciaio: 9650, titanio: 6000, circuiti: 4400, oro: 2350, celle: 910, zarsite: 2850, cibo: 36300 }, tempo: 120,
        capienza: 103000, bonus: 2.90,
        massimi: { cupola: 6, alloggio: 11, fonderia: 14, magazzino: 12, trivella: 14, officina: 8, hangar: 1, laboratorio: 4, serra: 3, robot: 6, molo: 1 } },
      { costo: { regolite: 33900, vetro: 7300, acciaio: 11800, titanio: 7300, circuiti: 5400, oro: 2950, celle: 1100, zarsite: 3550, cibo: 43700 }, tempo: 120,
        capienza: 133000, bonus: 3.00,
        massimi: { cupola: 6, alloggio: 12, fonderia: 14, magazzino: 13, trivella: 14, officina: 9, hangar: 1, laboratorio: 4, serra: 3, robot: 6, molo: 1 } }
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
        lavoratori: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        costi: [
          { regolite: 10 },
          { regolite: 25, ferro: 4 },
          { regolite: 50, vetro: 6 },
          { regolite: 90, vetro: 12, componenti: 6 },
          { regolite: 380, vetro: 70, acciaio: 35 },
          { regolite: 840, vetro: 180, acciaio: 95, circuiti: 30 },
          { regolite: 1700, vetro: 350, acciaio: 210, titanio: 100 },
          { regolite: 3000, vetro: 630, titanio: 210, circuiti: 130 },
          { regolite: 5300, vetro: 1100, titanio: 440, circuiti: 280, zarsite: 50 },
          { regolite: 9450, vetro: 1950, titanio: 780, circuiti: 540, zarsite: 110 },
          // --- secondo blocco: livelli 11-20 (serve l'oro, dal 15 anche le celle di energia) ---
          { regolite: 9650, vetro: 2050, acciaio: 1300, titanio: 810, circuiti: 450, oro: 320, zarsite: 210 },
          { regolite: 11600, vetro: 2600, acciaio: 1600, titanio: 1000, circuiti: 560, oro: 400, zarsite: 260 },
          { regolite: 13800, vetro: 3100, acciaio: 1900, titanio: 1200, circuiti: 660, oro: 470, zarsite: 340 },
          { regolite: 16700, vetro: 3750, acciaio: 2350, titanio: 1450, circuiti: 810, oro: 590, zarsite: 410 },
          { regolite: 26100, vetro: 5900, acciaio: 3750, titanio: 2300, circuiti: 1300, oro: 930, celle: 360, zarsite: 630 },
          { regolite: 31200, vetro: 7150, acciaio: 4600, titanio: 2850, circuiti: 1600, oro: 1200, celle: 430, zarsite: 770 },
          { regolite: 37600, vetro: 8850, acciaio: 5600, titanio: 3400, circuiti: 2000, oro: 1400, celle: 540, zarsite: 930 },
          { regolite: 45100, vetro: 10600, acciaio: 6850, titanio: 4300, circuiti: 2300, oro: 1750, celle: 640, zarsite: 1200 },
          { regolite: 54200, vetro: 13100, acciaio: 8300, titanio: 5150, circuiti: 2900, oro: 2050, celle: 770, zarsite: 1400 },
          { regolite: 65100, vetro: 15900, acciaio: 10100, titanio: 6400, circuiti: 3700, oro: 2650, celle: 970, zarsite: 1750 }
        ],
        tempi: [5, 15, 30, 45, 60, 75, 90, 100, 110, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
        orti: [2, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11]      // quanti orti ha a ogni livello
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
          { regolite: 880, acciaio: 120, componenti: 120, vetro: 75 },
          { regolite: 1250, acciaio: 190, componenti: 150 },
          { regolite: 1900, acciaio: 280, titanio: 75 },
          { regolite: 2750, acciaio: 400, titanio: 120, circuiti: 60 },
          { regolite: 4000, acciaio: 560, titanio: 200, circuiti: 110 },
          { regolite: 5600, acciaio: 780, titanio: 300, circuiti: 180 },
          { regolite: 8400, titanio: 470, circuiti: 310, zarsite: 30 },
          { regolite: 11200, titanio: 670, circuiti: 450, zarsite: 50 },
          { regolite: 14700, titanio: 920, circuiti: 630, zarsite: 80 },
          { regolite: 18900, titanio: 1250, circuiti: 870, zarsite: 110 },
          // --- secondo blocco: livelli 11-20 (serve l'oro, dal 15 anche le celle di energia) ---
          { regolite: 11600, vetro: 780, acciaio: 1300, titanio: 780, circuiti: 450, oro: 320, zarsite: 130 },
          { regolite: 14000, vetro: 960, acciaio: 1550, titanio: 960, circuiti: 540, oro: 380, zarsite: 190 },
          { regolite: 16700, vetro: 1200, acciaio: 1850, titanio: 1200, circuiti: 670, oro: 460, zarsite: 210 },
          { regolite: 20200, vetro: 1450, acciaio: 2250, titanio: 1450, circuiti: 780, oro: 580, zarsite: 260 },
          { regolite: 31500, vetro: 2250, acciaio: 3700, titanio: 2250, circuiti: 1250, oro: 910, celle: 350, zarsite: 410 },
          { regolite: 37600, vetro: 2800, acciaio: 4350, titanio: 2800, circuiti: 1550, oro: 1100, celle: 410, zarsite: 470 },
          { regolite: 45400, vetro: 3350, acciaio: 5400, titanio: 3350, circuiti: 1900, oro: 1400, celle: 520, zarsite: 580 },
          { regolite: 54200, vetro: 4050, acciaio: 6600, titanio: 4050, circuiti: 2250, oro: 1700, celle: 620, zarsite: 740 },
          { regolite: 65100, vetro: 5000, acciaio: 8100, titanio: 5000, circuiti: 2800, oro: 2000, celle: 760, zarsite: 910 },
          { regolite: 78300, vetro: 6050, acciaio: 9800, titanio: 6050, circuiti: 3550, oro: 2350, celle: 910, zarsite: 1100 }
        ],
        tempi: [60, 60, 70, 80, 90, 100, 110, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
        rotte:    [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5],                          // il Molo di Casa: quanti asteroidi può collegare
        portata:  [120, 170, 220, 530, 630, 720, 820, 1350, 1500, 1650, 1800, 1950, 2100, 3000, 3200, 3350, 3500, 4750, 4850, 5150],     // i Moli lontani: pezzi al minuto che il razzetto riesce a portare (come 6 trivelle normali dello stesso livello; poi vale il bonus del Nucleo)
        deposito: [150, 250, 400, 600, 850, 1150, 1500, 1900, 2400, 3000, 3750, 4700, 5850, 7300, 9150, 11400, 14300, 17900, 22400, 27900], // i Moli lontani: spazio per OGNI risorsa che aspetta il razzetto
        squadra:  [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32]                         // i Moli lontani: quanti lavoratori ci possono stare
      },
      alloggio: {
        nome: 'Alloggio', dove: 'grotta',
        desc: 'Casa per i coloni. Arrivano da soli se c\'è un letto libero e un po\' di cibo.',
        costi: [
          { regolite: 12 },
          { regolite: 30, ferro: 5 },
          { regolite: 60, ferro: 10, rame: 6 },
          { regolite: 100, vetro: 6, componenti: 8 },
          { regolite: 400, ferro: 140, vetro: 55, acciaio: 30 },
          { regolite: 880, acciaio: 95, componenti: 95 },
          { regolite: 1800, acciaio: 210, componenti: 180, circuiti: 50 },
          { regolite: 3150, acciaio: 440, titanio: 130, circuiti: 110 },
          { regolite: 5500, titanio: 350, circuiti: 240, zarsite: 45 },
          { regolite: 9800, titanio: 690, circuiti: 440, zarsite: 90 },
          // --- secondo blocco: livelli 11-20 (serve l'oro, dal 15 anche le celle di energia) ---
          { regolite: 10100, vetro: 740, acciaio: 1200, titanio: 740, circuiti: 370, oro: 290, zarsite: 190 },
          { regolite: 12100, vetro: 900, acciaio: 1450, titanio: 900, circuiti: 450, oro: 360, zarsite: 220 },
          { regolite: 14400, vetro: 1100, acciaio: 1750, titanio: 1100, circuiti: 560, oro: 430, zarsite: 290 },
          { regolite: 17400, vetro: 1300, acciaio: 2150, titanio: 1300, circuiti: 660, oro: 540, zarsite: 340 },
          { regolite: 27100, vetro: 2050, acciaio: 3350, titanio: 2050, circuiti: 1050, oro: 850, celle: 310, zarsite: 560 },
          { regolite: 32400, vetro: 2650, acciaio: 4100, titanio: 2650, circuiti: 1250, oro: 1000, celle: 380, zarsite: 650 },
          { regolite: 39100, vetro: 3150, acciaio: 5000, titanio: 3150, circuiti: 1600, oro: 1250, celle: 460, zarsite: 810 },
          { regolite: 46800, vetro: 3800, acciaio: 6050, titanio: 3800, circuiti: 1900, oro: 1550, celle: 570, zarsite: 1000 },
          { regolite: 56100, vetro: 4650, acciaio: 7400, titanio: 4650, circuiti: 2300, oro: 1900, celle: 680, zarsite: 1200 },
          { regolite: 67500, vetro: 5700, acciaio: 9000, titanio: 5700, circuiti: 2800, oro: 2250, celle: 860, zarsite: 1450 }
        ],
        tempi: [6, 15, 30, 45, 60, 75, 90, 100, 110, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
        letti: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30]
      },
      fonderia: {
        nome: 'Fonderia', dove: 'grotta',
        desc: 'Fonde i minerali grezzi. Con un colono lavora da sola.',
        lavoratori: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5],
        costi: [
          { regolite: 20, ferroGrezzo: 4 },
          { regolite: 40, ferro: 8 },
          { regolite: 70, rame: 10 },
          { regolite: 110, componenti: 10 },
          { regolite: 420, componenti: 70, acciaio: 40 },
          { regolite: 940, acciaio: 150, vetro: 150 },
          { regolite: 1950, acciaio: 310, titanio: 100 },
          { regolite: 3400, titanio: 250, circuiti: 130 },
          { regolite: 5900, titanio: 470, circuiti: 280, zarsite: 50 },
          { regolite: 10700, titanio: 880, circuiti: 540, zarsite: 110 },
          // --- secondo blocco: livelli 11-20 (serve l'oro, dal 15 anche le celle di energia) ---
          { regolite: 11000, vetro: 920, acciaio: 1450, titanio: 920, circuiti: 450, oro: 370, zarsite: 210 },
          { regolite: 13200, vetro: 1100, acciaio: 1800, titanio: 1100, circuiti: 560, oro: 450, zarsite: 260 },
          { regolite: 15800, vetro: 1400, acciaio: 2200, titanio: 1400, circuiti: 660, oro: 550, zarsite: 340 },
          { regolite: 19000, vetro: 1700, acciaio: 2700, titanio: 1700, circuiti: 810, oro: 660, zarsite: 410 },
          { regolite: 29600, vetro: 2700, acciaio: 4250, titanio: 2700, circuiti: 1300, oro: 1050, celle: 400, zarsite: 630 },
          { regolite: 35600, vetro: 3250, acciaio: 5150, titanio: 3250, circuiti: 1600, oro: 1300, celle: 520, zarsite: 770 },
          { regolite: 42800, vetro: 4000, acciaio: 6400, titanio: 4000, circuiti: 2000, oro: 1550, celle: 580, zarsite: 930 },
          { regolite: 51200, vetro: 4850, acciaio: 7750, titanio: 4850, circuiti: 2300, oro: 1900, celle: 740, zarsite: 1200 },
          { regolite: 61400, vetro: 5900, acciaio: 9300, titanio: 5900, circuiti: 2900, oro: 2300, celle: 860, zarsite: 1400 },
          { regolite: 73800, vetro: 7150, acciaio: 11400, titanio: 7150, circuiti: 3700, oro: 2850, celle: 1100, zarsite: 1750 }
        ],
        tempi: [8, 20, 35, 50, 60, 75, 90, 100, 110, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
        velocita: [1, 1.4, 1.8, 2.2, 2.6, 3, 3.4, 3.8, 4.2, 4.6, 5, 5.4, 5.8, 6.2, 6.6, 7, 7.4, 7.8, 8.2, 8.6]
      },
      magazzino: {
        nome: 'Magazzino', dove: 'grotta',
        desc: 'Dà più spazio a tutte le risorse.',
        costi: [
          { regolite: 25, ferro: 4 },
          { regolite: 50, ferro: 10 },
          { regolite: 90, rame: 10 },
          { regolite: 140, componenti: 8 },
          { regolite: 500, ferro: 210, acciaio: 35 },
          { regolite: 1100, acciaio: 150, vetro: 95 },
          { regolite: 2250, acciaio: 350, componenti: 250 },
          { regolite: 3900, acciaio: 630, titanio: 180 },
          { regolite: 6700, titanio: 440, circuiti: 200 },
          { regolite: 12000, titanio: 840, circuiti: 390, zarsite: 65 },
          // --- secondo blocco: livelli 11-20 (serve l'oro, dal 15 anche le celle di energia) ---
          { regolite: 12300, vetro: 870, acciaio: 1400, titanio: 870, circuiti: 320, oro: 350, zarsite: 150 },
          { regolite: 14800, vetro: 1050, acciaio: 1700, titanio: 1050, circuiti: 400, oro: 430, zarsite: 190 },
          { regolite: 17700, vetro: 1300, acciaio: 2150, titanio: 1300, circuiti: 520, oro: 540, zarsite: 210 },
          { regolite: 21300, vetro: 1600, acciaio: 2650, titanio: 1600, circuiti: 590, oro: 650, zarsite: 260 },
          { regolite: 33400, vetro: 2600, acciaio: 4000, titanio: 2600, circuiti: 960, oro: 1000, celle: 380, zarsite: 430 },
          { regolite: 39800, vetro: 3150, acciaio: 5000, titanio: 3150, circuiti: 1200, oro: 1250, celle: 460, zarsite: 520 },
          { regolite: 47700, vetro: 3750, acciaio: 6000, titanio: 3750, circuiti: 1450, oro: 1450, celle: 560, zarsite: 630 },
          { regolite: 57500, vetro: 4600, acciaio: 7300, titanio: 4600, circuiti: 1750, oro: 1900, celle: 680, zarsite: 770 },
          { regolite: 68800, vetro: 5600, acciaio: 8950, titanio: 5600, circuiti: 2050, oro: 2250, celle: 850, zarsite: 930 },
          { regolite: 82700, vetro: 6850, acciaio: 11000, titanio: 6850, circuiti: 2650, oro: 2800, celle: 1000, zarsite: 1200 }
        ],
        tempi: [8, 20, 35, 50, 60, 75, 90, 100, 110, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
        capienza: [60, 130, 210, 300, 1450, 2700, 4500, 6400, 8600, 11400, 14200, 18500, 24000, 31100, 52500, 68500, 89000, 115000, 151000, 196000]      // spazio in più per ogni risorsa
      },
      officina: {
        nome: 'Officina', dove: 'grotta',
        desc: 'Monta i pezzi complessi. Con un colono lavora da sola.',
        lavoratori: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5],
        costi: [
          { regolite: 40, ferro: 10, rame: 6 },
          { regolite: 60, ferro: 14, rame: 10 },
          { regolite: 90, rame: 14, vetro: 8 },
          { regolite: 130, vetro: 10, componenti: 14 },
          { regolite: 480, vetro: 85, componenti: 85, acciaio: 35 },
          { regolite: 1100, acciaio: 150, componenti: 190 },
          { regolite: 2150, acciaio: 310, circuiti: 80, titanio: 55 },
          { regolite: 3700, titanio: 250, circuiti: 180 },
          { regolite: 6450, titanio: 500, circuiti: 310, zarsite: 50 },
          { regolite: 11300, titanio: 990, circuiti: 630, zarsite: 110 },
          // --- secondo blocco: livelli 11-20 (serve l'oro, dal 15 anche le celle di energia) ---
          { regolite: 11600, vetro: 1000, acciaio: 1600, titanio: 1000, circuiti: 540, oro: 410, zarsite: 210 },
          { regolite: 13800, vetro: 1250, acciaio: 2050, titanio: 1250, circuiti: 650, oro: 520, zarsite: 260 },
          { regolite: 16600, vetro: 1450, acciaio: 2350, titanio: 1450, circuiti: 780, oro: 590, zarsite: 340 },
          { regolite: 19900, vetro: 1850, acciaio: 2950, titanio: 1850, circuiti: 970, oro: 750, zarsite: 410 },
          { regolite: 31200, vetro: 2900, acciaio: 4800, titanio: 2900, circuiti: 1550, oro: 1200, celle: 450, zarsite: 630 },
          { regolite: 37500, vetro: 3550, acciaio: 5750, titanio: 3550, circuiti: 1900, oro: 1450, celle: 560, zarsite: 770 },
          { regolite: 45000, vetro: 4300, acciaio: 7000, titanio: 4300, circuiti: 2300, oro: 1750, celle: 650, zarsite: 930 },
          { regolite: 54000, vetro: 5400, acciaio: 8550, titanio: 5400, circuiti: 2700, oro: 2150, celle: 810, zarsite: 1200 },
          { regolite: 64600, vetro: 6600, acciaio: 10500, titanio: 6600, circuiti: 3350, oro: 2700, celle: 990, zarsite: 1400 },
          { regolite: 77700, vetro: 7950, acciaio: 12700, titanio: 7950, circuiti: 4250, oro: 3200, celle: 1200, zarsite: 1750 }
        ],
        tempi: [12, 20, 35, 50, 60, 75, 90, 100, 110, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
        velocita: [1, 1.4, 1.8, 2.2, 2.6, 3, 3.4, 3.8, 4.2, 4.6, 5, 5.4, 5.8, 6.2, 6.6, 7, 7.4, 7.8, 8.2, 8.6],
        limiteIniziale: 10                 // appena costruita si ferma a 10 pezzi (si cambia dal pannello)
      },
      laboratorio: {
        nome: 'Laboratorio', dove: 'grotta',
        desc: 'I coloni studiano e producono Dati. Con i Dati compri le ricerche.',
        lavoratori: [1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6],
        costi: [
          { regolite: 380, vetro: 70, componenti: 70, acciaio: 35 },
          { regolite: 500, vetro: 100, componenti: 100 },
          { regolite: 650, acciaio: 70, vetro: 140 },
          { regolite: 820, acciaio: 100, componenti: 150 },
          { regolite: 1050, acciaio: 150, vetro: 210 },
          { regolite: 1900, acciaio: 300, circuiti: 70 },
          { regolite: 3150, titanio: 160, circuiti: 160 },
          { regolite: 4550, titanio: 310, circuiti: 280 },
          { regolite: 6700, titanio: 550, circuiti: 470, zarsite: 55 },
          { regolite: 10700, titanio: 990, circuiti: 780, zarsite: 130 },
          // --- secondo blocco: livelli 11-20 (serve l'oro, dal 15 anche le celle di energia) ---
          { regolite: 11000, vetro: 1000, acciaio: 1600, titanio: 1000, circuiti: 660, oro: 410, zarsite: 290 },
          { regolite: 13200, vetro: 1250, acciaio: 2050, titanio: 1250, circuiti: 810, oro: 520, zarsite: 360 },
          { regolite: 15800, vetro: 1450, acciaio: 2350, titanio: 1450, circuiti: 970, oro: 590, zarsite: 430 },
          { regolite: 19000, vetro: 1850, acciaio: 2950, titanio: 1850, circuiti: 1250, oro: 750, zarsite: 540 },
          { regolite: 29600, vetro: 2900, acciaio: 4800, titanio: 2900, circuiti: 1900, oro: 1200, celle: 450, zarsite: 850 },
          { regolite: 35600, vetro: 3550, acciaio: 5750, titanio: 3550, circuiti: 2300, oro: 1450, celle: 560, zarsite: 1000 },
          { regolite: 42800, vetro: 4300, acciaio: 7000, titanio: 4300, circuiti: 2800, oro: 1750, celle: 650, zarsite: 1250 },
          { regolite: 51200, vetro: 5400, acciaio: 8550, titanio: 5400, circuiti: 3550, oro: 2150, celle: 810, zarsite: 1550 },
          { regolite: 61400, vetro: 6600, acciaio: 10500, titanio: 6600, circuiti: 4250, oro: 2700, celle: 990, zarsite: 1900 },
          { regolite: 73800, vetro: 7950, acciaio: 12700, titanio: 7950, circuiti: 5100, oro: 3200, celle: 1200, zarsite: 2250 }
        ],
        tempi: [30, 30, 40, 50, 60, 75, 90, 100, 110, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
        ciclo: [6, 5.4, 4.8, 4.3, 3.8, 3.4, 3, 2.7, 2.4, 2.2, 2.07, 1.94, 1.83, 1.72, 1.61, 1.52, 1.43, 1.34, 1.26, 1.18]      // secondi per 1 dato, per ogni lavoratore
      },
      serra: {
        nome: 'Serra idroponica', dove: 'grotta',
        desc: 'Orti sotto le lampade, dentro la roccia. Funziona come una Cupola.',
        lavoratori: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        costi: [
          { regolite: 700, vetro: 190, acciaio: 95, circuiti: 25 },
          { regolite: 840, vetro: 250, acciaio: 120 },
          { regolite: 1000, vetro: 300, acciaio: 150 },
          { regolite: 1200, vetro: 360, componenti: 190 },
          { regolite: 1500, vetro: 440, acciaio: 220 },
          { regolite: 1900, vetro: 540, circuiti: 70 },
          { regolite: 3150, vetro: 880, titanio: 120 },
          { regolite: 4550, titanio: 250, circuiti: 180 },
          { regolite: 6700, titanio: 470, circuiti: 310, zarsite: 50 },
          { regolite: 10700, titanio: 840, circuiti: 570, zarsite: 110 },
          // --- secondo blocco: livelli 11-20 (serve l'oro, dal 15 anche le celle di energia) ---
          { regolite: 11000, vetro: 870, acciaio: 1400, titanio: 870, circuiti: 470, oro: 350, zarsite: 210 },
          { regolite: 13200, vetro: 1050, acciaio: 1700, titanio: 1050, circuiti: 590, oro: 430, zarsite: 260 },
          { regolite: 15800, vetro: 1300, acciaio: 2150, titanio: 1300, circuiti: 720, oro: 540, zarsite: 340 },
          { regolite: 19000, vetro: 1600, acciaio: 2650, titanio: 1600, circuiti: 910, oro: 650, zarsite: 410 },
          { regolite: 29600, vetro: 2600, acciaio: 4000, titanio: 2600, circuiti: 1400, oro: 1000, celle: 380, zarsite: 630 },
          { regolite: 35600, vetro: 3150, acciaio: 5000, titanio: 3150, circuiti: 1750, oro: 1250, celle: 460, zarsite: 770 },
          { regolite: 42800, vetro: 3750, acciaio: 6000, titanio: 3750, circuiti: 2050, oro: 1450, celle: 560, zarsite: 930 },
          { regolite: 51200, vetro: 4600, acciaio: 7300, titanio: 4600, circuiti: 2650, oro: 1900, celle: 680, zarsite: 1200 },
          { regolite: 61400, vetro: 5600, acciaio: 8950, titanio: 5600, circuiti: 3100, oro: 2250, celle: 850, zarsite: 1400 },
          { regolite: 73800, vetro: 6850, acciaio: 11000, titanio: 6850, circuiti: 3750, oro: 2800, celle: 1000, zarsite: 1750 }
        ],
        tempi: [40, 30, 40, 50, 60, 75, 90, 100, 110, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
        orti: [3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 11, 11]
      },
      robot: {
        nome: 'Stazione robot', dove: 'grotta',
        desc: 'Costruisce robot operai: lavorano come i coloni ma non mangiano.',
        costi: [
          { acciaio: 380, componenti: 380, circuiti: 120, titanio: 100 },
          { acciaio: 440, componenti: 440, circuiti: 160 },
          { acciaio: 540, circuiti: 200, titanio: 120 },
          { acciaio: 630, circuiti: 250, titanio: 180 },
          { acciaio: 740, circuiti: 310, titanio: 240 },
          { acciaio: 940, circuiti: 390, titanio: 290 },
          { acciaio: 1200, circuiti: 490, titanio: 380 },
          { titanio: 570, circuiti: 690, zarsite: 45 },
          { titanio: 870, circuiti: 1000, zarsite: 80 },
          { titanio: 1350, circuiti: 1450, zarsite: 130 },
          // --- secondo blocco: livelli 11-20 (serve l'oro, dal 15 anche le celle di energia) ---
          { vetro: 1400, acciaio: 2200, titanio: 1400, circuiti: 1250, oro: 550, zarsite: 290 },
          { vetro: 1700, acciaio: 2700, titanio: 1700, circuiti: 1550, oro: 660, zarsite: 360 },
          { vetro: 2150, acciaio: 3300, titanio: 2150, circuiti: 1850, oro: 840, zarsite: 430 },
          { vetro: 2600, acciaio: 4000, titanio: 2600, circuiti: 2250, oro: 1000, zarsite: 540 },
          { vetro: 4000, acciaio: 6400, titanio: 4000, circuiti: 3700, oro: 1550, celle: 580, zarsite: 850 },
          { vetro: 4950, acciaio: 7850, titanio: 4950, circuiti: 4300, oro: 1900, celle: 740, zarsite: 1000 },
          { vetro: 5900, acciaio: 9500, titanio: 5900, circuiti: 5200, oro: 2300, celle: 870, zarsite: 1250 },
          { vetro: 7200, acciaio: 11500, titanio: 7200, circuiti: 6600, oro: 2850, celle: 1100, zarsite: 1550 },
          { vetro: 8900, acciaio: 14200, titanio: 8900, circuiti: 7950, oro: 3550, celle: 1300, zarsite: 1900 },
          { vetro: 10800, acciaio: 17400, titanio: 10800, circuiti: 9750, oro: 4300, celle: 1600, zarsite: 2250 }
        ],
        tempi: [60, 40, 50, 60, 70, 80, 90, 100, 110, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
        robot: [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32]       // quanti robot dà a ogni livello
      },
      trivella: {
        nome: 'Trivella', dove: 'filone',
        desc: 'Si monta su un filone ed estrae da sola. Ha bisogno di almeno un colono.',
        lavoratori: [1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5],
        costi: [
          { regolite: 10, ferro: 6 },
          { ferro: 12, rame: 4 },
          { rame: 12, componenti: 4 },
          { componenti: 12, vetro: 6 },
          { componenti: 70, acciaio: 35 },
          { acciaio: 110, vetro: 95, componenti: 95 },
          { acciaio: 210, titanio: 55, circuiti: 30 },
          { acciaio: 280, titanio: 160, circuiti: 90 },
          { titanio: 310, circuiti: 180, zarsite: 20 },
          { titanio: 570, circuiti: 340, zarsite: 50 },
          // --- secondo blocco: livelli 11-20 (serve l'oro, dal 15 anche le celle di energia) ---
          { vetro: 590, acciaio: 960, titanio: 590, circuiti: 260, oro: 240, zarsite: 110 },
          { vetro: 740, acciaio: 1200, titanio: 740, circuiti: 360, oro: 290, zarsite: 120 },
          { vetro: 900, acciaio: 1450, titanio: 900, circuiti: 410, oro: 360, zarsite: 160 },
          { vetro: 1100, acciaio: 1750, titanio: 1100, circuiti: 530, oro: 430, zarsite: 190 },
          { vetro: 1750, acciaio: 2800, titanio: 1750, circuiti: 810, oro: 680, celle: 260, zarsite: 290 },
          { vetro: 2050, acciaio: 3350, titanio: 2050, circuiti: 990, oro: 850, celle: 310, zarsite: 380 },
          { vetro: 2650, acciaio: 4100, titanio: 2650, circuiti: 1200, oro: 1000, celle: 380, zarsite: 430 },
          { vetro: 3150, acciaio: 5000, titanio: 3150, circuiti: 1550, oro: 1250, celle: 460, zarsite: 540 },
          { vetro: 3800, acciaio: 6050, titanio: 3800, circuiti: 1800, oro: 1550, celle: 570, zarsite: 650 },
          { vetro: 4650, acciaio: 7400, titanio: 4650, circuiti: 2150, oro: 1900, celle: 680, zarsite: 810 }
        ],
        tempi: [8, 20, 35, 50, 60, 70, 80, 90, 100, 110, 120, 120, 120, 120, 120, 120, 120, 120, 120, 120],
        ciclo: [3, 2.15, 1.65, 1.35, 1.15, 1, 0.88, 0.79, 0.71, 0.65, 0.6, 0.56, 0.52, 0.48, 0.45, 0.43, 0.41, 0.38, 0.37, 0.35]     // secondi per estrarre 1 pezzo, per ogni lavoratore (a parità di livello 2 trivelle danno quello che fonde 1 fonderia)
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
      zucca:    { nome: 'Zucche giganti',   tempo: 100, resa: 33, costo: { ghiaccio: 6 }, nucleo: 9, livello: 9, colore: 'arancio' },
      riso:     { nome: 'Riso di cometa',   tempo: 90,  resa: 34, costo: { ghiaccio: 8 },  nucleo: 12, livello: 12, colore: 'bianco' },
      mais:     { nome: 'Mais d\'oro',      tempo: 100, resa: 42, costo: { ghiaccio: 10 }, nucleo: 15, livello: 15, colore: 'giallo' },
      frutto:   { nome: 'Frutti di Zars',   tempo: 120, resa: 58, costo: { ghiaccio: 12 }, nucleo: 18, livello: 18, colore: 'viola' }
    },

    /* ---------------- RICETTE (cosa fanno le macchine) ----------------
       da = cosa consuma, a = cosa produce, nucleo = livello che la sblocca */
    ricette: {
      fonderia: [
        { id: 'ferro',   nome: 'Lingotto di ferro',   da: { ferroGrezzo: 2 },        a: { ferro: 1 },   tempo: 3 },
        { id: 'rame',    nome: 'Lingotto di rame',    da: { rameGrezzo: 2 },         a: { rame: 1 },    tempo: 3 },
        { id: 'vetro',   nome: 'Vetro',               da: { silicio: 2 },            a: { vetro: 1 },   tempo: 3 },
        { id: 'acciaio', nome: 'Acciaio',             da: { ferro: 1, regolite: 2 }, a: { acciaio: 1 }, tempo: 5, nucleo: 5 },
        { id: 'titanio', nome: 'Lingotto di titanio', da: { titanioGrezzo: 2 },      a: { titanio: 1 }, tempo: 6, nucleo: 6 },
        { id: 'oro',     nome: 'Lingotto d\'oro',     da: { aurite: 2, ghiaccio: 3 }, a: { oro: 1 },   tempo: 6, nucleo: 10 }
      ],
      officina: [
        { id: 'componenti', nome: 'Componenti', da: { ferro: 1, rame: 1 },  a: { componenti: 1 }, tempo: 8 },
        { id: 'circuiti',   nome: 'Circuiti',   da: { rame: 2, vetro: 1 },  a: { circuiti: 1 },   tempo: 12, nucleo: 6 },
        { id: 'celle',      nome: 'Celle di energia', da: { tizzonite: 1, acciaio: 2, zarsite: 1 }, a: { celle: 1 }, tempo: 12, nucleo: 12 }
      ]
    },

    /* Una ricetta che usa il ghiaccio (l'oro) non tocca mai quello che serve alle piante:
       le macchine lasciano in magazzino il ghiaccio per riseminare tutti gli orti. */

    /* Le macchine con un colono si fermano quando hai già abbastanza pezzi,
       così non consumano tutto il materiale. Questi sono i limiti tra cui
       scegliere col tasto − e + (0 = nessun limite, va avanti finché c'è spazio). */
    limitiProduzione: [5, 10, 20, 30, 50, 100, 200, 500, 1000, 0],

    /* ---------------- RICERCHE (si comprano nel Laboratorio) ----------------
       Ogni ricerca ha più livelli. "effetto" è quanto migliora OGNI livello
       (0.15 = +15%). Il livello più alto che puoi comprare dipende dal
       livello del Laboratorio: vedi "laboratorioPerLivello".                */
    laboratorioPerLivello: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19],      // il livello 1 delle ricerche vuole il Laboratorio a 1, il 2 a 3... il 10 a 19
    ricerche: {
      cantieri:  { nome: 'Cantieri rapidi',     effetto: 0.15, desc: 'Costruzioni e miglioramenti finiscono prima.',
                   costi: [{ dati: 40, acciaio: 40 }, { dati: 110, acciaio: 110 }, { dati: 290, titanio: 80 }, { dati: 650, titanio: 220 }, { dati: 1300, titanio: 480, zarsite: 60 },
                           { dati: 2850, oro: 150, zarsite: 160 }, { dati: 6300, oro: 290, zarsite: 260 }, { dati: 13800, oro: 540, celle: 90, zarsite: 410 }, { dati: 30500, oro: 1050, celle: 170, zarsite: 660 }, { dati: 67000, oro: 1950, celle: 320, zarsite: 1050 }] },
      semi:      { nome: 'Semi scelti',         effetto: 0.08, desc: 'Ogni raccolto dà più cibo.',
                   costi: [{ dati: 40, ghiaccio: 75 }, { dati: 110, ghiaccio: 220 }, { dati: 290, vetro: 190 }, { dati: 650, vetro: 500 }, { dati: 1300, circuiti: 320, zarsite: 40 }] },
      forni:     { nome: 'Forni efficienti',    effetto: 0.10, desc: 'Le Fonderie lavorano più in fretta.',
                   costi: [{ dati: 40, ferro: 150 }, { dati: 110, acciaio: 110 }, { dati: 290, acciaio: 290 }, { dati: 650, titanio: 220 }, { dati: 1300, titanio: 480, zarsite: 40 },
                           { dati: 2850, oro: 150, zarsite: 160 }, { dati: 6300, oro: 290, zarsite: 260 }, { dati: 13800, oro: 540, celle: 90, zarsite: 410 }, { dati: 30500, oro: 1050, celle: 170, zarsite: 660 }, { dati: 67000, oro: 1950, celle: 320, zarsite: 1050 }] },
      montaggio: { nome: 'Catena di montaggio', effetto: 0.10, desc: 'Le Officine lavorano più in fretta.',
                   costi: [{ dati: 40, componenti: 75 }, { dati: 110, componenti: 200 }, { dati: 290, circuiti: 80 }, { dati: 650, circuiti: 220 }, { dati: 1300, circuiti: 520, zarsite: 40 },
                           { dati: 2850, oro: 150, zarsite: 160 }, { dati: 6300, oro: 290, zarsite: 260 }, { dati: 13800, oro: 540, celle: 90, zarsite: 410 }, { dati: 30500, oro: 1050, celle: 170, zarsite: 660 }, { dati: 67000, oro: 1950, celle: 320, zarsite: 1050 }] },
      turbo:     { nome: 'Trivelle turbo',      effetto: 0.10, desc: 'Le Trivelle estraggono più in fretta.',
                   costi: [{ dati: 50, componenti: 75 }, { dati: 140, acciaio: 140 }, { dati: 350, titanio: 95 }, { dati: 790, titanio: 250, circuiti: 140 }, { dati: 1500, titanio: 560, zarsite: 60 },
                           { dati: 3300, oro: 150, zarsite: 160 }, { dati: 7250, oro: 290, zarsite: 260 }, { dati: 16000, oro: 540, celle: 90, zarsite: 410 }, { dati: 35100, oro: 1050, celle: 170, zarsite: 660 }, { dati: 77300, oro: 1950, celle: 320, zarsite: 1050 }] },
      scaffali:  { nome: 'Scaffali alti',       effetto: 0.10, desc: 'Più spazio per tutte le risorse.',
                   costi: [{ dati: 50, ferro: 200 }, { dati: 140, acciaio: 170 }, { dati: 350, acciaio: 420 }, { dati: 790, titanio: 290 }, { dati: 1500, titanio: 640, zarsite: 60 },
                           { dati: 3300, oro: 150, zarsite: 160 }, { dati: 7250, oro: 290, zarsite: 260 }, { dati: 16000, oro: 540, celle: 90, zarsite: 410 }, { dati: 35100, oro: 1050, celle: 170, zarsite: 660 }, { dati: 77300, oro: 1950, celle: 320, zarsite: 1050 }] },
      razioni:   { nome: 'Razioni furbe',       effetto: 0.08, desc: 'I coloni mangiano un po\' meno.',
                   costi: [{ dati: 40, cibo: 380 }, { dati: 110, cibo: 840 }, { dati: 290, cibo: 1900 }, { dati: 650, cibo: 4300 }, { dati: 1300, cibo: 9600 }] },
      punte:     { nome: 'Punte al diamante',   effetto: 0.15, desc: 'Briciola scava ed estrae più in fretta. Utile sulla roccia dura degli altri asteroidi.',
                   costi: [{ dati: 40, acciaio: 40 }, { dati: 110, acciaio: 110 }, { dati: 290, titanio: 80 }, { dati: 650, titanio: 220 }, { dati: 1300, titanio: 480, zarsite: 60 },
                           { dati: 2850, oro: 150, zarsite: 160 }, { dati: 6300, oro: 290, zarsite: 260 }, { dati: 13800, oro: 540, celle: 90, zarsite: 410 }, { dati: 30500, oro: 1050, celle: 170, zarsite: 660 }, { dati: 67000, oro: 1950, celle: 320, zarsite: 1050 }] },
      archivio:  { nome: 'Archivio ordinato',   effetto: 0.12, desc: 'Il Laboratorio produce più Dati.',
                   costi: [{ dati: 50, vetro: 75 }, { dati: 140, vetro: 200 }, { dati: 350, circuiti: 80 }, { dati: 790, circuiti: 220 }, { dati: 1500, circuiti: 520, zarsite: 40 },
                           { dati: 3300, oro: 150, zarsite: 160 }, { dati: 7250, oro: 290, zarsite: 260 }, { dati: 16000, oro: 540, celle: 90, zarsite: 410 }, { dati: 35100, oro: 1050, celle: 170, zarsite: 660 }, { dati: 77300, oro: 1950, celle: 320, zarsite: 1050 }] }
    },

    /* ---------------- IL FARO DI ZARS (l'ultimo progetto: si costruisce dal Nucleo) ----------------
       Cinque pezzi, uno alla volta. Quando si accende la partita è "finita": si vede il finale
       e poi si può continuare a giocare quanto si vuole.                                         */
    faro: {
      nucleo: 20,              // serve il Nucleo a questo livello
      tappe: [
        { nome: 'Il basamento', testo: 'Un anello di acciaio e titanio in cima al Nucleo: deve reggere tutto il resto.',
          costo: { regolite: 60000, acciaio: 9000, titanio: 6000 }, tempo: 60 },
        { nome: 'La torre', testo: 'A strisce bianche e rosse, come i fari di una volta.',
          costo: { acciaio: 9000, titanio: 8000, componenti: 6000, vetro: 5000 }, tempo: 90 },
        { nome: 'La lanterna', testo: 'Una stanza di vetro in cima alla torre, con il tetto d\'oro.',
          costo: { vetro: 12000, oro: 3000, circuiti: 5000 }, tempo: 90 },
        { nome: 'Il cuore', testo: 'Un cristallo di zarsite grande come una stanza, dentro la lanterna.',
          costo: { zarsite: 3500, celle: 1500, oro: 2500 }, tempo: 120 },
        { nome: 'L\'accensione', testo: 'Tutta la colonia in piazza, una festa come si deve, e poi... luce!',
          costo: { dati: 60000, celle: 1200, cibo: 60000 }, tempo: 120 }
      ]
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
       soloRobot = true se i coloni non ci possono stare: in trasferta ci vanno solo i robot
       resa     = quanto rendono i suoi filoni rispetto a quelli di Casa (0.5 = la metà); se manca vale 1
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
        resa: 0.67,                                // i filoni di questo sasso rendono un po' meno di quelli di Casa (1 = uguale)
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
            filoni: [{ ris: 'titanioGrezzo' }, { ris: 'aurite' }],
            tasche: [{ ris: 'zarsite', quante: 3 }, { ris: 'aurite', quante: 3 }] }
        ]
      },
      tizzone: {
        nome: 'Tizzone', desc: 'Un sasso nero e bollente, lontano. Rame in superficie, oro sotto, e in fondo qualcosa che brucia. Fa troppo caldo per i coloni: qui lavorano solo i robot.',
        distanza: 100, hangar: 3, mappa: { x: 0.84, y: 0.36 },
        soloRobot: true,                           // in trasferta qui possono venire solo i robot
        seme: 47,
        profilo: [5, 8, 10, 12, 12, 10, 8, 5],
        colonnaNave: 6,
        massimi: { molo: 1, trivella: 8 },
        strati: [
          { nome: 'Scoria', aspetto: 'brace', righe: [1, 4], durezza: 5, tempoScavo: 14, regolite: 2, resaTasca: 20,
            filoni: [{ ris: 'rameGrezzo', righe: [2, 3] }, { ris: 'rameGrezzo' }, { ris: 'regolite' }],
            tasche: [{ ris: 'rameGrezzo', quante: 6 }, { ris: 'ferroGrezzo', quante: 4 }, { ris: 'zarsite', quante: 2 }] },
          { nome: 'Roccia cotta', aspetto: 'profondo', righe: [5, 8], durezza: 6, tempoScavo: 20, regolite: 3, resaTasca: 26,
            filoni: [{ ris: 'aurite', righe: [5, 6] }, { ris: 'aurite' }, { ris: 'zarsite' }],
            tasche: [{ ris: 'aurite', quante: 5 }, { ris: 'titanioGrezzo', quante: 3 }] },
          { nome: 'Brace', aspetto: 'fuoco', righe: [9, 12], durezza: 7, tempoScavo: 28, regolite: 3, resaTasca: 30,
            filoni: [{ ris: 'tizzonite', righe: [9, 10] }, { ris: 'tizzonite' }, { ris: 'aurite' }],
            tasche: [{ ris: 'tizzonite', quante: 4 }] }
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
      { id: 'm38', titolo: 'Quota sette', testo: 'Porta il Nucleo al livello 7: arrivano i robot e un trapano che buca il Cuore.',
        tipo: 'nucleo', n: 7, premio: { titanio: 15 } },
      { id: 'm39', titolo: 'La punta definitiva', testo: 'Costruisci il Trapano Mk5: arriva fino al Cuore di Casa (e al cuore di Scheggia).',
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
      { id: 'm49', titolo: 'Il grande Nucleo', testo: 'Porta il Nucleo al livello 10. Da qui in su servono minerali che a Casa non ci sono.',
        tipo: 'nucleo', n: 10, premio: { zarsite: 50 } },
      { id: 'm50', titolo: 'Capolavoro', testo: 'Porta una Cupola al livello 10: dodici orti sotto un solo vetro.',
        tipo: 'edificio', edificio: 'cupola', livello: 10, n: 1, premio: { cibo: 2000 } },

      /* --- il secondo blocco: Nucleo dall'11 al 20 --- */
      { id: 'b1', titolo: 'Più duro del ghiaccio', testo: 'Tocca il Nucleo e costruisci il Trapano Mk6: buca il cuore gelato di Brina.',
        tipo: 'trapano', n: 6, premio: { regolite: 2000 } },
      { id: 'b2', titolo: 'Pepite', testo: 'Nel cuore di Brina c\'è l\'aurite (puntini dorati). Portane a casa un po\'.',
        tipo: 'totale', ris: 'aurite', n: 40, premio: { aurite: 30 } },
      { id: 'b3', titolo: 'Oro colato', testo: 'Nella Fonderia fondi l\'aurite: diventa oro. Serve anche ghiaccio, per lavarla.',
        tipo: 'totale', ris: 'oro', n: 20, premio: { oro: 20 } },
      { id: 'b4', titolo: 'Il secondo Nucleo', testo: 'Porta il Nucleo al livello 11. Tutti gli edifici possono salire oltre il 10.',
        tipo: 'nucleo', n: 11, premio: { oro: 40 } },
      { id: 'b5', titolo: 'Ali da lungo corso', testo: 'Porta l\'Hangar al livello 3: la navicella arriva fino a Tizzone.',
        tipo: 'edificio', edificio: 'hangar', livello: 3, n: 1, premio: { titanio: 200 } },
      { id: 'b6', titolo: 'Il sasso che scotta', testo: 'Dalla Mappa vola su Tizzone, il più lontano.',
        tipo: 'visitati', n: 3, premio: { rameGrezzo: 500 } },
      { id: 'b7', titolo: 'Dodici', testo: 'Porta il Nucleo al livello 12.',
        tipo: 'nucleo', n: 12, premio: { oro: 80 } },
      { id: 'b8', titolo: 'La punta delle punte', testo: 'Costruisci il Trapano Mk7: buca anche la Brace, in fondo a Tizzone.',
        tipo: 'trapano', n: 7, premio: { regolite: 5000 } },
      { id: 'b9', titolo: 'Brace viva', testo: 'In fondo a Tizzone c\'è la tizzonite (puntini rossi). Portane a casa un po\'.',
        tipo: 'totale', ris: 'tizzonite', n: 30, premio: { tizzonite: 30 } },
      { id: 'b10', titolo: 'Scintille in scatola', testo: 'Nell\'Officina monta le Celle di energia (tizzonite + acciaio + zarsite).',
        tipo: 'totale', ris: 'celle', n: 20, premio: { celle: 20 } },
      { id: 'b11', titolo: 'Tre rotte', testo: 'Collega tutti e tre gli asteroidi con un Molo: Scheggia, Brina e Tizzone.',
        tipo: 'edificio', dove: 'tizzone', edificio: 'molo', n: 1, premio: { circuiti: 300 } },
      { id: 'b12', titolo: 'Tredici', testo: 'Porta il Nucleo al livello 13.',
        tipo: 'nucleo', n: 13, premio: { celle: 30 } },
      { id: 'b13', titolo: 'Una folla', testo: 'Arriva a 150 coloni.',
        tipo: 'coloni', n: 150, premio: { cibo: 5000 } },
      { id: 'n14', titolo: 'Quattordici', testo: 'Porta il Nucleo al livello 14.',
        tipo: 'nucleo', n: 14, premio: { oro: 200 } },
      { id: 'c1', titolo: 'Orti di lusso', testo: 'Porta una Cupola al livello 12: ci cresce il riso di cometa.',
        tipo: 'edificio', edificio: 'cupola', livello: 12, n: 1, premio: { ghiaccio: 2000 } },
      { id: 'b14', titolo: 'Quindici', testo: 'Porta il Nucleo al livello 15.',
        tipo: 'nucleo', n: 15, premio: { oro: 300 } },
      { id: 'b15', titolo: 'Forni da record', testo: 'Porta una Fonderia al livello 15.',
        tipo: 'edificio', edificio: 'fonderia', livello: 15, n: 1, premio: { zarsite: 200 } },
      { id: 'c2', titolo: 'Scaffali fino al soffitto', testo: 'Porta un Magazzino al livello 14.',
        tipo: 'edificio', edificio: 'magazzino', livello: 14, n: 1, premio: { regolite: 20000 } },
      { id: 'n16', titolo: 'Sedici', testo: 'Porta il Nucleo al livello 16.',
        tipo: 'nucleo', n: 16, premio: { celle: 150 } },
      { id: 'c3', titolo: 'Mani di precisione', testo: 'Porta un\'Officina al livello 14.',
        tipo: 'edificio', edificio: 'officina', livello: 14, n: 1, premio: { circuiti: 500 } },
      { id: 'b16', titolo: 'Fiume di merci', testo: 'Fai arrivare a Casa mezzo milione di pezzi in tutto, con navicella e razzetti.',
        tipo: 'portati', n: 500000, premio: { celle: 100 } },
      { id: 'n17', titolo: 'Diciassette', testo: 'Porta il Nucleo al livello 17.',
        tipo: 'nucleo', n: 17, premio: { oro: 600 } },
      { id: 'c4', titolo: 'Cervelloni', testo: 'Porta un Laboratorio al livello 16.',
        tipo: 'edificio', edificio: 'laboratorio', livello: 16, n: 1, premio: { dati: 20000 } },
      { id: 'b17', titolo: 'Diciotto', testo: 'Porta il Nucleo al livello 18.',
        tipo: 'nucleo', n: 18, premio: { oro: 800 } },
      { id: 'c5', titolo: 'Fino al centro', testo: 'Porta una Trivella di Casa al livello 17.',
        tipo: 'edificio', edificio: 'trivella', livello: 17, n: 1, premio: { titanio: 1000 } },
      { id: 'n19', titolo: 'Diciannove', testo: 'Porta il Nucleo al livello 19: manca un passo.',
        tipo: 'nucleo', n: 19, premio: { celle: 400 } },
      { id: 'c6', titolo: 'Un letto per tutti', testo: 'Porta un Alloggio al livello 16.',
        tipo: 'edificio', edificio: 'alloggio', livello: 16, n: 1, premio: { cibo: 20000 } },
      { id: 'b18', titolo: 'Il Nucleo d\'oro', testo: 'Porta il Nucleo al livello 20: la cima del secondo blocco.',
        tipo: 'nucleo', n: 20, premio: { zarsite: 2000 } },

      /* --- il finale: il Faro di Zars --- */
      { id: 'f1', titolo: 'Una luce per la Cintura', testo: 'Tocca il Nucleo: c\'è un progetto nuovo, il Faro di Zars. Comincia dal basamento.',
        tipo: 'faro', n: 1, premio: { acciaio: 3000 } },
      { id: 'f2', titolo: 'Bianca e rossa', testo: 'Tira su la torre del Faro.',
        tipo: 'faro', n: 2, premio: { vetro: 4000 } },
      { id: 'f3', titolo: 'Una stanza di vetro', testo: 'Costruisci la lanterna in cima alla torre.',
        tipo: 'faro', n: 3, premio: { oro: 1000 } },
      { id: 'f4', titolo: 'Il cuore viola', testo: 'Metti nella lanterna il cristallo di zarsite.',
        tipo: 'faro', n: 4, premio: { cibo: 20000 } },
      { id: 'faro', titolo: 'Luce!', testo: 'Accendi il Faro di Zars. Da tutta la Cintura si vedrà che qui c\'è casa.',
        tipo: 'faro', n: 5, premio: { zarsite: 5000 } }
    ]
  };

})(window.ZARS = window.ZARS || {});
