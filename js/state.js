/* ZARS — lo stato della partita: crearla, salvarla, caricarla,
   esportarla e importarla come codice di testo.                    */
(function (Z) {
  'use strict';

  var S = Z.State = {};
  var CHIAVE = 'zars-salvataggio';
  var VERSIONE = 2;           // si alza quando cambia la forma del salvataggio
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
      missione: 0,
      scoperte: {},           // risorse già viste
      tot: {},                // quanto hai raccolto in tutto, per risorsa
      stat: { scavate: 0 },
      nave: false,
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

  /* Porta un salvataggio vecchio alla forma attuale */
  function aggiorna(st) {
    if (!st || typeof st !== 'object') return null;
    if (!st.v) return null;
    if (!st.asteroidi || !st.asteroidi.casa || !st.asteroidi.casa.celle) return null;
    if (st.v < 2) daV1aV2(st);
    // (qui arriveranno i prossimi passaggi: v2 -> v3 ...)
    if (!st.scoperte) st.scoperte = {};
    if (!st.tot) st.tot = {};
    if (!st.stat) st.stat = { scavate: 0 };
    if (!st.visti) st.visti = {};
    if (!st.ricerche) st.ricerche = {};
    if (st.ricerche.punte) {            // ricerca tolta (v0.11): i livelli comprati passano a "Cantieri rapidi"
      st.ricerche.cantieri = Math.max(st.ricerche.cantieri || 0, st.ricerche.punte);
      delete st.ricerche.punte;
    }
    if (!st.velocita) st.velocita = 1;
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
      var st = aggiorna(JSON.parse(testo));
      if (st) return st;
    } catch (e) { /* salvataggio rovinato */ }
    try { m.setItem(CHIAVE + '-rovinato', testo); } catch (e2) { /* pazienza */ }
    return null;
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
