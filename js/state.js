/* ZARS — lo stato della partita: crearla, salvarla, caricarla,
   esportarla e importarla come codice di testo.                    */
(function (Z) {
  'use strict';

  var S = Z.State = {};
  /* I MONDI: tre partite separate, ognuna col suo salvataggio. Il primo usa la chiave di sempre,
     così la partita che c'era prima dei mondi è il Mondo 1.                                      */
  var BASE = 'zars-salvataggio';
  var MONDI = 3;
  var mondo = 1;              // quello che si sta giocando (o l'ultimo giocato)
  function chiave(n) { return (n || mondo) > 1 ? BASE + '-' + (n || mondo) : BASE; }
  S.mondi = MONDI;
  var VERSIONE = 4;           // si alza quando cambia la forma del salvataggio (o le regole chiedono di adeguare le partite)
  var PREFISSO = 'ZARS1:';
  S.bloccato = false;         // true mentre si ricomincia da capo (non salvare!)

  /* Una partita nuova di zecca */
  S.nuovo = function () {
    var st = {
      v: VERSIONE,
      tempo: 0,               // secondi di gioco passati
      velocita: 1,
      pausa: false,
      qui: 'casa',            // l'asteroide che stai guardando
      trapano: 1,
      fatte: {},              // gli obiettivi già fatti (col loro nome interno)
      scoperte: {},           // risorse già viste
      tot: {},                // quanto hai raccolto in tutto, per risorsa
      stat: { scavate: 0, scavateFuori: 0, viaggi: 0, portati: 0 },
      nave: false,            // la navicella è stata costruita?
      volo: { dove: 'casa', da: null, verso: null, t: 0, tot: 0 },   // dove si trova (con Briciola) e, se è in volo, dove va
      stiva: {},              // quello che la navicella sta portando
      faro: { fatte: 0, cant: null },   // il Faro di Zars: quanti pezzi sono fatti, e quello in costruzione
      fine: null,             // a che punto della partita (secondi) si è acceso il Faro
      ricerche: {},           // livello di ogni ricerca comprata
      visti: { limiti: true }, // consigli già mostrati (limiti: i limiti delle macchine sono già "a parti di magazzino")
      prossimoId: 1,
      asteroidi: {}
    };
    var a = Z.World.genera('casa');
    a.edifici.push({
      id: st.prossimoId++, t: 'nucleo',
      x: Z.CONFIG.asteroidi.casa.colonnaNucleo, y: 0,
      lvl: 1, w: 0, cant: null, spesa: {}
    });
    st.asteroidi.casa = a;
    return st;
  };

  /* v1 -> v2: l'asteroide è diventato più profondo (5 strati).
     Tengo tutto quello che avevi scavato e costruito, e sotto aggiungo la roccia nuova. */
  function daV1aV2(st) {
    var W = Z.World;
    for (var id in st.asteroidi) {
      var vecchio = st.asteroidi[id];
      if (!Z.CONFIG.asteroidi[id]) continue;
      var nuovo = W.genera(id);
      if (nuovo.w !== vecchio.w) continue;           // forma troppo diversa: lascio com'è
      for (var i = 0; i < vecchio.celle.length && i < nuovo.celle.length; i++) {
        if (vecchio.celle[i]) nuovo.celle[i] = vecchio.celle[i];
      }
      vecchio.celle = nuovo.celle;
      vecchio.h = nuovo.h;
      // le rocce accanto a quelle già scavate diventano visibili
      for (var y = 1; y < vecchio.h; y++) for (var x = 0; x < vecchio.w; x++) {
        var c = W.cella(vecchio, x, y);
        if (c && c.st === W.APERTA) W.rivela(vecchio, x, y);
      }
    }
    st.ricerche = {};
    st.v = 2;
  }

  /* v2 -> v3: arriva la Cintura (altri asteroidi, navicella che viaggia, moli).
     Gli obiettivi non si contano più ("sei al numero 37") ma si ricordano per nome,
     così se ne possono aggiungere anche in mezzo: quelli che avevi fatto restano fatti. */
  function daV2aV3(st) {
    st.fatte = {};
    var n = st.missione || 0;
    for (var i = 0; i < n && i < 50; i++) st.fatte['m' + (i + 1)] = true;     // m1..m50 = l'ordine di prima
    delete st.missione;
    st.volo = { dove: 'casa', da: null, verso: null, t: 0, tot: 0 };
    st.stiva = {};
    st.v = 3;
  }

  /* v3 -> v4 (versione 1.2): meno edifici, più grandi. Quelli di troppo vengono smontati, e torna indietro
     tutto quello che erano costati; al primo avvio il gioco lo racconta (st.adeguata).                     */
  function daV3aV4(st) {
    st.v = 4;
    if (!Z.Game || !Z.Game.adegua) return;
    var prima = Z.state;
    Z.state = st;
    try { var e = Z.Game.adegua(); if (e.quanti) st.adeguata = e; } catch (err) { /* la partita si apre lo stesso */ }
    Z.state = prima;
  }

  /* Porta un salvataggio vecchio alla forma attuale */
  function aggiorna(st) {
    if (!st || typeof st !== 'object') return null;
    if (!st.v) return null;
    if (!st.asteroidi || !st.asteroidi.casa || !st.asteroidi.casa.celle) return null;
    if (st.v < 2) daV1aV2(st);
    if (st.v < 3) daV2aV3(st);
    var daAdeguare = st.v < 4;
    // (qui arriveranno i prossimi passaggi: v4 -> v5 ...)
    if (!st.scoperte) st.scoperte = {};
    if (!st.tot) st.tot = {};
    if (!st.stat) st.stat = { scavate: 0 };
    ['scavateFuori', 'viaggi', 'portati'].forEach(function (k) { if (!st.stat[k]) st.stat[k] = 0; });
    if (!st.visti) st.visti = {};
    if (!st.ricerche) st.ricerche = {};
    // la ricerca di Briciola ("Punte al diamante") non c'è più: i livelli comprati passano a "Carburante speciale"
    if (st.ricerche.punte) { st.ricerche.carburante = Math.max(st.ricerche.carburante || 0, st.ricerche.punte); delete st.ricerche.punte; }
    if (!st.fatte) st.fatte = {};
    if (!st.volo) st.volo = { dove: 'casa', da: null, verso: null, t: 0, tot: 0 };
    if (!st.stiva) st.stiva = {};
    if (!st.faro) st.faro = { fatte: 0, cant: null };
    if (st.fine === undefined) st.fine = null;
    if (!st.velocita) st.velocita = 1;
    for (var id in st.asteroidi) {
      if (!Z.CONFIG.asteroidi[id]) { delete st.asteroidi[id]; continue; }        // un asteroide che non esiste più
      if (st.asteroidi[id].squadra == null) st.asteroidi[id].squadra = 0;
    }
    if (!st.asteroidi[st.qui]) st.qui = 'casa';
    if (!st.asteroidi[st.volo.dove] && !st.volo.verso) st.volo.dove = 'casa';
    if (daAdeguare) daV3aV4(st);        // per ultimo: usa le regole del gioco, e la partita deve essere già in ordine
    if (Z.Game && Z.Game.limitiInParti) {        // i limiti delle macchine scritti in pezzi (prima della 1.2.1) diventano parti di magazzino
      var primaL = Z.state;
      Z.state = st;
      try { Z.Game.limitiInParti(); } catch (errL) { /* la partita si apre lo stesso */ }
      Z.state = primaL;
    }
    st.v = VERSIONE;
    return st;
  }

  function memoria() {
    try { return window.localStorage || null; } catch (e) { return null; }
  }

  try { mondo = Math.min(MONDI, Math.max(1, parseInt(memoria().getItem('zars-mondo'), 10) || 1)); } catch (e0) { mondo = 1; }
  S.mondo = function () { return mondo; };
  S.scegli = function (n) {
    mondo = Math.min(MONDI, Math.max(1, n | 0));
    try { memoria().setItem('zars-mondo', String(mondo)); } catch (e) { /* pazienza */ }
    S.bloccato = false;
  };

  S.salva = function () {
    if (S.bloccato || !Z.state || Z.inTitolo) return false;       // sulla schermata iniziale non si salva: quello dietro è solo uno sfondo
    var m = memoria();
    if (!m) return false;
    try { m.setItem(chiave(), JSON.stringify(Z.state)); return true; }
    catch (e) { return false; }
  };

  /* la partita di un mondo (quello di adesso, se non si dice quale), portata alla forma attuale; null se è vuoto */
  S.carica = function (n) {
    var m = memoria();
    if (!m) return null;
    var testo = null, k = chiave(n);
    try { testo = m.getItem(k); } catch (e) { return null; }
    if (!testo) return null;
    try {
      var letto = JSON.parse(testo), prima = letto && letto.v;
      var st = aggiorna(letto);
      if (st) {
        // una partita di una versione più vecchia: ne tengo da parte una copia com'era, per sicurezza
        if (prima && prima < VERSIONE) { try { m.setItem(k + '-v' + prima, testo); } catch (e0) { /* pazienza */ } }
        return st;
      }
    } catch (e) { /* salvataggio rovinato */ }
    try { m.setItem(k + '-rovinato', testo); } catch (e2) { /* pazienza */ }
    return null;
  };

  /* due numeri per dire com'è messa una partita, senza aprirla: { nucleo, fatte, tempo, fine } */
  function ritratto(testo) {
    try {
      var st = JSON.parse(testo), nucleo = 1, e = st.asteroidi.casa.edifici;
      for (var i = 0; i < e.length; i++) if (e[i].t === 'nucleo') nucleo = e[i].lvl;
      return { nucleo: nucleo, fatte: st.fatte ? Object.keys(st.fatte).length : (st.missione || 0), tempo: st.tempo || 0, fine: st.fine == null ? null : st.fine };
    } catch (e2) { return null; }
  }
  /* l'elenco dei mondi: [{ n, ritratto (null = vuoto) }] */
  S.elenco = function () {
    var m = memoria(), l = [];
    for (var n = 1; n <= MONDI; n++) {
      var t = null;
      try { t = m ? m.getItem(chiave(n)) : null; } catch (e) { t = null; }
      l.push({ n: n, ritratto: t ? ritratto(t) : null });
    }
    return l;
  };

  /* la partita giocata nella vecchia cartella di prova, se è rimasta in questo browser: com'è messa, oppure null */
  S.vecchiaProva = function () {
    var m = memoria();
    try { var t = m ? m.getItem(BASE + '-prova') : null; return t ? ritratto(t) : null; } catch (e) { return null; }
  };
  /* la mette in un mondo (vuoto) e la toglie da dov'era */
  S.portaProvaIn = function (n) {
    var m = memoria();
    try {
      var t = m.getItem(BASE + '-prova');
      if (!t || m.getItem(chiave(n))) return false;
      m.setItem(chiave(n), t);
      m.removeItem(BASE + '-prova');
      return true;
    } catch (e) { return false; }
  };

  /* svuota un mondo (quello di adesso, se non si dice quale) */
  S.cancella = function (n) {
    if (!n || n === mondo) S.bloccato = true;       // quello che si sta giocando: da qui non si salva più, finché non si ricarica
    var m = memoria();
    try { if (m) m.removeItem(chiave(n)); } catch (e) { /* pazienza */ }
  };

  /* --- codice di testo --- */
  function inBase64(testo) {
    var bytes = new TextEncoder().encode(testo);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }
  function daBase64(b64) {
    var bin = atob(b64);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  S.esporta = function () {
    return PREFISSO + inBase64(JSON.stringify(Z.state));
  };

  /* Ritorna la partita letta dal codice, oppure null se il codice non va */
  S.leggiCodice = function (codice) {
    if (!codice) return null;
    codice = String(codice).replace(/\s+/g, '');
    if (codice.indexOf(PREFISSO) !== 0) return null;
    try {
      return aggiorna(JSON.parse(daBase64(codice.slice(PREFISSO.length))));
    } catch (e) { return null; }
  };

})(window.ZARS = window.ZARS || {});
