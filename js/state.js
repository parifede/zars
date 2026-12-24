/* ZARS — lo stato della partita: crearla, salvarla, caricarla,
   esportarla e importarla come codice di testo.                    */
(function (Z) {
  'use strict';

  var S = Z.State = {};
  /* Se il gioco è aperto da una cartella "prova/" è una versione di prova: salva in un posto
     tutto suo, così la partita vera (stesso sito, altra cartella) non viene mai toccata. */
  var PROVA = typeof location !== 'undefined' && /\/prova\//.test(location.pathname || '');
  var CHIAVE_VERA = 'zars-salvataggio';
  var CHIAVE = CHIAVE_VERA + (PROVA ? '-prova' : '');
  S.prova = PROVA;
  var VERSIONE = 3;           // si alza quando cambia la forma del salvataggio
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
      visti: {},              // consigli già mostrati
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

  /* Porta un salvataggio vecchio alla forma attuale */
  function aggiorna(st) {
    if (!st || typeof st !== 'object') return null;
    if (!st.v) return null;
    if (!st.asteroidi || !st.asteroidi.casa || !st.asteroidi.casa.celle) return null;
    if (st.v < 2) daV1aV2(st);
    if (st.v < 3) daV2aV3(st);
    // (qui arriveranno i prossimi passaggi: v3 -> v4 ...)
    if (!st.scoperte) st.scoperte = {};
    if (!st.tot) st.tot = {};
    if (!st.stat) st.stat = { scavate: 0 };
    ['scavateFuori', 'viaggi', 'portati'].forEach(function (k) { if (!st.stat[k]) st.stat[k] = 0; });
    if (!st.visti) st.visti = {};
    if (!st.ricerche) st.ricerche = {};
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
    st.v = VERSIONE;
    return st;
  }

  function memoria() {
    try { return window.localStorage || null; } catch (e) { return null; }
  }

  S.salva = function () {
    if (S.bloccato || !Z.state) return false;
    var m = memoria();
    if (!m) return false;
    try { m.setItem(CHIAVE, JSON.stringify(Z.state)); return true; }
    catch (e) { return false; }
  };

  S.carica = function () {
    var m = memoria();
    if (!m) return null;
    var testo = null;
    try { testo = m.getItem(CHIAVE); } catch (e) { return null; }
    if (!testo) return null;
    try {
      var letto = JSON.parse(testo), prima = letto && letto.v;
      var st = aggiorna(letto);
      if (st) {
        // una partita di una versione più vecchia: ne tengo da parte una copia com'era, per sicurezza
        if (prima && prima < VERSIONE) { try { m.setItem(CHIAVE + '-v' + prima, testo); } catch (e0) { /* pazienza */ } }
        return st;
      }
    } catch (e) { /* salvataggio rovinato */ }
    try { m.setItem(CHIAVE + '-rovinato', testo); } catch (e2) { /* pazienza */ }
    return null;
  };

  /* (solo nella versione di prova) una copia della partita vera, portata alla forma nuova.
     La partita vera resta dov'è: qui si legge soltanto.                                    */
  S.copiaVera = function () {
    var m = memoria();
    if (!m || !PROVA) return null;
    try { return aggiorna(JSON.parse(m.getItem(CHIAVE_VERA))); } catch (e) { return null; }
  };

  /* (solo nel gioco vero) la partita giocata nella vecchia cartella di prova, se c'è ancora.
     Si legge soltanto: resta dov'è finché non la porti qui.                                */
  S.partitaProva = function () {
    var m = memoria();
    if (!m || PROVA) return null;
    try { return aggiorna(JSON.parse(m.getItem(CHIAVE_VERA + '-prova'))); } catch (e) { return null; }
  };

  /* La partita della prova prende il posto di questa. Quella di adesso resta da parte, per sicurezza. */
  S.portaProva = function () {
    var m = memoria(), p = S.partitaProva();
    if (!m || !p) return false;
    try {
      var ora = m.getItem(CHIAVE);
      if (ora) m.setItem(CHIAVE + '-prima-della-prova', ora);
      m.setItem(CHIAVE, JSON.stringify(p));
      m.removeItem(CHIAVE_VERA + '-prova');
    } catch (e) { return false; }
    S.bloccato = true;
    return true;
  };
  /* la domanda "con quale partita continui?" si fa una volta sola */
  S.provaChiesta = function (segna) {
    var m = memoria();
    if (!m) return true;
    try {
      if (segna) m.setItem(CHIAVE_VERA + '-prova-chiesto', '1');
      return !!m.getItem(CHIAVE_VERA + '-prova-chiesto');
    } catch (e) { return true; }
  };

  S.cancella = function () {
    S.bloccato = true;
    var m = memoria();
    try { if (m) m.removeItem(CHIAVE); } catch (e) { /* pazienza */ }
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
