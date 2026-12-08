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
   ================================================================== */
(function (Z) {
  'use strict';

  Z.CONFIG = {

    versione: 'Fase 1',

    /* ---------------- TEMPO ---------------- */
    tempo: {
      velocita: [1, 2, 3],     // i tasti ×1 ×2 ×3
      autosalvataggio: 10      // ogni quanti secondi (veri) salva da solo
    },

    /* ---------------- RISORSE ----------------
       L'ordine qui è l'ordine nella barra in alto. */
    risorse: {
      regolite:    { nome: 'Regolite',          desc: 'Polvere e sassi. Serve per costruire quasi tutto.' },
      ghiaccio:    { nome: 'Ghiaccio',          desc: 'Acqua ghiacciata. Serve per le colture migliori.' },
      ferroGrezzo: { nome: 'Ferro grezzo',      desc: 'Va fuso nella Fonderia per farne lingotti.' },
      rameGrezzo:  { nome: 'Rame grezzo',       desc: 'Va fuso nella Fonderia per farne lingotti.' },
      silicio:     { nome: 'Silicio',           desc: 'Nella Fonderia diventa vetro.' },
      zarsite:     { nome: 'Zarsite',           desc: 'Cristallo raro che brilla. Si trova solo nel cuore degli asteroidi.' },
      ferro:       { nome: 'Lingotti di ferro', desc: 'Ferro pronto per costruire.' },
      rame:        { nome: 'Lingotti di rame',  desc: 'Rame pronto per costruire.' },
      vetro:       { nome: 'Vetro',             desc: 'Serve per cupole e oblò.' },
      componenti:  { nome: 'Componenti',        desc: 'Pezzi montati in Officina. Servono per le cose avanzate.' },
      cibo:        { nome: 'Cibo',              desc: 'I coloni mangiano. Senza cibo lavorano più piano.' }
    },

    /* ---------------- TRAPANO (lo strumento con cui scavi) ----------------
       potenza  = quali strati riesce a bucare (vedi "durezza" negli strati)
       velocita = quanto scava in fretta (2 = il doppio)
       coda     = quante rocce puoi mettere in fila                          */
    trapani: [
      null,
      { nome: 'Trapano Mk1', potenza: 1, velocita: 1.0, coda: 3 },
      { nome: 'Trapano Mk2', potenza: 2, velocita: 1.6, coda: 4, costo: { ferro: 6 } },
      { nome: 'Trapano Mk3', potenza: 3, velocita: 2.4, coda: 5, costo: { rame: 8, componenti: 6 } }
    ],

    /* ---------------- FILONI (i punti che non finiscono mai) ---------------- */
    filone: {
      resaScoperta: 3,     // quanto ti dà quando lo scopri scavando
      tempoManuale: 3,     // secondi per estrarre a mano (diviso la velocità del trapano)
      resaManuale: 1       // quanto ti dà ogni estrazione a mano
    },

    /* ---------------- COLONI ---------------- */
    coloni: {
      ciboOgni: 20,            // ogni quanti secondi un colono mangia 1 cibo
      arrivoOgni: 8,           // secondi tra un arrivo e l'altro (se c'è un letto libero)
      ciboMinimoArrivo: 4,     // serve almeno questo cibo perché arrivi qualcuno
      rallentamentoFame: 0.5   // se manca il cibo i coloni lavorano a questa velocità (0.5 = metà)
    },

    /* ---------------- NUCLEO (il "municipio") ----------------
       capienza = spazio per OGNI risorsa (i Magazzini ne aggiungono)
       bonus    = velocità di tutta la produzione (1.10 = +10%)
       massimi  = quanti edifici di ogni tipo puoi avere a quel livello
       Gli altri edifici non possono superare il livello del Nucleo.        */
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
        capienza: 320, bonus: 1.35,
        massimi: { cupola: 4, alloggio: 4, fonderia: 2, magazzino: 3, trivella: 9, officina: 2, hangar: 1 } }
    ],

    /* ---------------- EDIFICI ----------------
       dove: 'superficie' = sopra l'asteroide
             'grotta'     = in una stanza scavata
             'filone'     = solo sopra un filone
       lavoratori: quanti coloni ci possono lavorare                        */
    edifici: {
      nucleo: {
        nome: 'Nucleo', dove: 'superficie',
        desc: 'Il cuore dell\'avamposto. Più sale di livello, più cose puoi costruire.'
      },
      cupola: {
        nome: 'Cupola', dove: 'superficie', lavoratori: 1,
        desc: 'Una serra sotto vetro: qui cresce il cibo.',
        costi: [{ regolite: 10 }, { regolite: 25, ferro: 4 }, { regolite: 50, vetro: 6 }, { regolite: 90, vetro: 12, componenti: 6 }],
        tempi: [5, 15, 30, 45],
        orti: [2, 3, 4, 5]                 // quanti orti ha a ogni livello
      },
      hangar: {
        nome: 'Hangar', dove: 'superficie',
        desc: 'La pista dove si costruisce la navicella.',
        costi: [{ regolite: 120, ferro: 20, vetro: 8, componenti: 10 }],
        tempi: [40]
      },
      alloggio: {
        nome: 'Alloggio', dove: 'grotta',
        desc: 'Casa per i coloni. Arrivano da soli se c\'è un letto libero e un po\' di cibo.',
        costi: [{ regolite: 12 }, { regolite: 30, ferro: 5 }, { regolite: 60, ferro: 10, rame: 6 }, { regolite: 100, vetro: 6, componenti: 8 }],
        tempi: [6, 15, 30, 45],
        letti: [2, 4, 6, 8]
      },
      fonderia: {
        nome: 'Fonderia', dove: 'grotta', lavoratori: 1,
        desc: 'Fonde i minerali grezzi. Con un colono lavora da sola.',
        costi: [{ regolite: 20, ferroGrezzo: 4 }, { regolite: 40, ferro: 8 }, { regolite: 70, rame: 10 }, { regolite: 110, componenti: 10 }],
        tempi: [8, 20, 35, 50],
        velocita: [1, 1.4, 1.8, 2.3]
      },
      magazzino: {
        nome: 'Magazzino', dove: 'grotta',
        desc: 'Dà più spazio a tutte le risorse.',
        costi: [{ regolite: 25, ferro: 4 }, { regolite: 50, ferro: 10 }, { regolite: 90, rame: 10 }, { regolite: 140, componenti: 8 }],
        tempi: [8, 20, 35, 50],
        capienza: [60, 130, 210, 300]      // spazio in più per ogni risorsa
      },
      officina: {
        nome: 'Officina', dove: 'grotta', lavoratori: 1,
        desc: 'Monta i pezzi complessi. Con un colono lavora da sola.',
        costi: [{ regolite: 40, ferro: 10, rame: 6 }, { regolite: 60, ferro: 14, rame: 10 }, { regolite: 90, rame: 14, vetro: 8 }, { regolite: 130, vetro: 10, componenti: 14 }],
        tempi: [12, 20, 35, 50],
        velocita: [1, 1.4, 1.8, 2.3],
        limiteIniziale: 10                 // appena costruita si ferma a 10 pezzi (si cambia dal pannello)
      },
      trivella: {
        nome: 'Trivella', dove: 'filone', lavoratori: 1,
        desc: 'Si monta su un filone ed estrae da sola. Ha bisogno di un colono.',
        costi: [{ regolite: 10, ferro: 6 }, { ferro: 12, rame: 4 }, { rame: 12, componenti: 4 }, { componenti: 12, zarsite: 2 }],
        tempi: [8, 20, 35, 50],
        ciclo: [3, 2.2, 1.6, 1.2]          // secondi per estrarre 1 pezzo
      }
    },

    /* ---------------- COLTURE (cosa cresce nelle cupole) ----------------
       tempo = secondi per crescere, resa = cibo che dà,
       costo = cosa serve per seminare, nucleo = livello che la sblocca,
       colore = il colore del frutto (un nome preso da js/palette.js)       */
    colture: {
      alga:    { nome: 'Alghe',            tempo: 15, resa: 2,  costo: {},              nucleo: 1, colore: 'turchese' },
      patata:  { nome: 'Patate di roccia', tempo: 40, resa: 8,  costo: { ghiaccio: 1 }, nucleo: 2, colore: 'sabbia' },
      fagiolo: { nome: 'Fagioli lunari',   tempo: 60, resa: 16, costo: { ghiaccio: 2 }, nucleo: 3, colore: 'giallo' }
    },

    /* ---------------- RICETTE (cosa fanno le macchine) ----------------
       da = cosa consuma, a = cosa produce                                  */
    ricette: {
      fonderia: [
        { id: 'ferro', nome: 'Lingotto di ferro', da: { ferroGrezzo: 2 }, a: { ferro: 1 }, tempo: 6 },
        { id: 'rame',  nome: 'Lingotto di rame',  da: { rameGrezzo: 2 },  a: { rame: 1 },  tempo: 7 },
        { id: 'vetro', nome: 'Vetro',             da: { silicio: 2 },     a: { vetro: 1 }, tempo: 8 }
      ],
      officina: [
        { id: 'componenti', nome: 'Componenti', da: { ferro: 1, rame: 1 }, a: { componenti: 1 }, tempo: 8 }
      ]
    },

    /* Le macchine con un colono si fermano quando hai già abbastanza pezzi,
       così non consumano tutto il materiale. Questi sono i limiti tra cui
       scegliere col tasto − e + (0 = nessun limite, va avanti finché c'è spazio). */
    limitiProduzione: [5, 10, 20, 30, 50, 100, 0],

    /* ---------------- NAVICELLA (si costruisce nell'Hangar) ---------------- */
    navicella: {
      costo: { ferro: 30, rame: 20, vetro: 15, componenti: 20, zarsite: 8, cibo: 80 },
      tempo: 90
    },

    /* ---------------- ASTEROIDI ----------------
       profilo = quante celle di roccia ha ogni colonna (dall'alto in basso)
       strati  = le fasce di roccia, dall'alto verso il cuore:
         righe      = da quale a quale riga
         durezza    = potenza del trapano che serve
         tempoScavo = secondi per scavare una cella col Trapano Mk1
         regolite   = regolite che dà ogni cella scavata
         resaTasca  = quanto dà una cella con dentro un minerale
         filoni     = punti che non finiscono mai (uno per riga della lista)
         tasche     = celle con un po' di minerale dentro                   */
    asteroidi: {
      casa: {
        nome: 'Casa',
        seme: 7,                                   // cambia questo numero per avere un asteroide diverso (solo partite nuove)
        profilo: [4, 7, 9, 10, 11, 10, 9, 7, 4],
        colonnaNucleo: 4,
        strati: [
          { nome: 'Crosta', righe: [1, 3], durezza: 1, tempoScavo: 2, regolite: 2, resaTasca: 4,
            filoni: [{ ris: 'regolite', righe: [1, 1] }, { ris: 'ferroGrezzo', righe: [2, 3] }],
            tasche: [{ ris: 'ferroGrezzo', quante: 2, righe: [1, 1] }, { ris: 'ferroGrezzo', quante: 4 }, { ris: 'ghiaccio', quante: 3 }] },
          { nome: 'Mantello', righe: [4, 7], durezza: 2, tempoScavo: 4, regolite: 3, resaTasca: 5,
            filoni: [{ ris: 'rameGrezzo', righe: [4, 6] }, { ris: 'ghiaccio', righe: [4, 5] }, { ris: 'regolite' }, { ris: 'ferroGrezzo' }],
            tasche: [{ ris: 'rameGrezzo', quante: 6 }, { ris: 'ferroGrezzo', quante: 3 }, { ris: 'ghiaccio', quante: 4 }] },
          { nome: 'Cuore', aspetto: 'cuore', righe: [8, 11], durezza: 3, tempoScavo: 7, regolite: 4, resaTasca: 6,
            filoni: [{ ris: 'zarsite', righe: [11, 11] }, { ris: 'silicio', righe: [8, 9] }, { ris: 'rameGrezzo' }],
            tasche: [{ ris: 'silicio', quante: 4 }, { ris: 'zarsite', quante: 2 }] }
        ]
      }
    },

    /* ---------------- OBIETTIVI ----------------
       Si fanno uno dopo l'altro. "n" è il traguardo, "premio" il regalo.
       tipo: scavate | edificio | totale | coloni | lavoratori | trapano | nucleo | nave */
    missioni: [
      { titolo: 'Primi colpi di trapano', testo: 'Tocca le rocce più chiare sotto la superficie: il robot Briciola le scava per te.',
        tipo: 'scavate', n: 3, premio: { regolite: 6 } },
      { titolo: 'Una serra tra le stelle', testo: 'Tocca un punto libero in superficie (il segno +) e costruisci una Cupola.',
        tipo: 'edificio', edificio: 'cupola', n: 1, premio: { regolite: 8 } },
      { titolo: 'Il primo raccolto', testo: 'Quando le alghe sono pronte, tocca la Cupola per raccoglierle.',
        tipo: 'totale', ris: 'cibo', n: 6, premio: { regolite: 8 } },
      { titolo: 'Un tetto sopra la testa', testo: 'Tocca una stanza vuota (una roccia già scavata) e costruisci un Alloggio.',
        tipo: 'edificio', edificio: 'alloggio', n: 1, premio: { cibo: 6 } },
      { titolo: 'Benvenuti!', testo: 'Aspetta i primi 2 coloni. Arrivano da soli se c\'è un po\' di cibo.',
        tipo: 'coloni', n: 2, premio: { regolite: 10 } },
      { titolo: 'Al lavoro', testo: 'Tocca la Cupola e assegna un colono: raccoglie e semina da solo.',
        tipo: 'lavoratori', n: 1, premio: { regolite: 6 } },
      { titolo: 'Qualcosa luccica', testo: 'Scava le rocce con i puntini arancioni: è ferro grezzo.',
        tipo: 'totale', ris: 'ferroGrezzo', n: 6, premio: { ferroGrezzo: 4 } },
      { titolo: 'Fuoco!', testo: 'Costruisci una Fonderia in una stanza vuota.',
        tipo: 'edificio', edificio: 'fonderia', n: 1, premio: { ferroGrezzo: 4 } },
      { titolo: 'Lingotti', testo: 'Tocca la Fonderia e avvia la fusione, oppure assegnale un colono.',
        tipo: 'totale', ris: 'ferro', n: 4, premio: { ferro: 2 } },
      { titolo: 'Un trapano migliore', testo: 'Tocca il Nucleo e costruisci il Trapano Mk2: scava più in fretta e più in profondità.',
        tipo: 'trapano', n: 2, premio: { regolite: 15 } },
      { titolo: 'L\'avamposto cresce', testo: 'Tocca il Nucleo e portalo al livello 2. Sblocca edifici nuovi.',
        tipo: 'nucleo', n: 2, premio: { cibo: 10 } },
      { titolo: 'Lascia fare alla macchina', testo: 'Monta una Trivella su un filone (le stanze con i cristalli che brillano) e dalle un colono.',
        tipo: 'edificio', edificio: 'trivella', n: 1, premio: { ferro: 4 } },
      { titolo: 'Più braccia', testo: 'Arriva a 4 coloni: costruisci un altro Alloggio o migliora quello che hai.',
        tipo: 'coloni', n: 4, premio: { cibo: 15 } },
      { titolo: 'Fare spazio', testo: 'Costruisci un Magazzino: ogni risorsa avrà più spazio.',
        tipo: 'edificio', edificio: 'magazzino', n: 1, premio: { regolite: 20 } },
      { titolo: 'Verde rame', testo: 'Più in basso c\'è il rame grezzo (puntini verdi). Fondilo nella Fonderia.',
        tipo: 'totale', ris: 'rame', n: 4, premio: { rame: 3 } },
      { titolo: 'Un Nucleo più grande', testo: 'Porta il Nucleo al livello 3.',
        tipo: 'nucleo', n: 3, premio: { ghiaccio: 10 } },
      { titolo: 'Mani esperte', testo: 'Costruisci un\'Officina in una stanza vuota.',
        tipo: 'edificio', edificio: 'officina', n: 1, premio: { ferro: 4, rame: 4 } },
      { titolo: 'Pezzo per pezzo', testo: 'Nell\'Officina produci i Componenti (ferro + rame).',
        tipo: 'totale', ris: 'componenti', n: 4, premio: { componenti: 2 } },
      { titolo: 'Fino al cuore', testo: 'Tocca il Nucleo e costruisci il Trapano Mk3: buca anche il Cuore dell\'asteroide.',
        tipo: 'trapano', n: 3, premio: { regolite: 30 } },
      { titolo: 'Trasparente', testo: 'Nel Cuore c\'è il silicio. Nella Fonderia diventa vetro.',
        tipo: 'totale', ris: 'vetro', n: 4, premio: { vetro: 3 } },
      { titolo: 'Una serra come si deve', testo: 'Migliora una Cupola fino al livello 3.',
        tipo: 'edificio', edificio: 'cupola', livello: 3, n: 1, premio: { cibo: 30 } },
      { titolo: 'La luce viola', testo: 'In fondo all\'asteroide c\'è un cristallo raro: la Zarsite. Trovala.',
        tipo: 'totale', ris: 'zarsite', n: 1, premio: { zarsite: 1 } },
      { titolo: 'Una piccola città', testo: 'Porta il Nucleo al livello 4.',
        tipo: 'nucleo', n: 4, premio: { componenti: 5 } },
      { titolo: 'La pista', testo: 'Costruisci l\'Hangar in superficie.',
        tipo: 'edificio', edificio: 'hangar', n: 1, premio: { zarsite: 2 } },
      { titolo: 'Ali tue', testo: 'Tocca l\'Hangar e costruisci la navicella. Là fuori ci sono altri asteroidi...',
        tipo: 'nave', n: 1, premio: {} }
    ]
  };

})(window.ZARS = window.ZARS || {});
