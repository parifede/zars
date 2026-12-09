/* ZARS — il mondo: come è fatto un asteroide (griglia di celle)
   Riga 0 = superficie. Dalla riga 1 in giù = roccia.
   Ogni cella di roccia ha:
     st = 0 nascosta, 1 visibile (si può scavare), 2 scavata (stanza)
     c  = minerale dentro (tasca), oppure null
     v  = filone che non finisce mai, oppure null                      */
(function (Z) {
  'use strict';

  var W = Z.World = {};
  W.NASCOSTA = 0;
  W.VISIBILE = 1;
  W.APERTA = 2;

  /* Crea un asteroide nuovo leggendo la configurazione */
  W.genera = function (id) {
    var cfg = Z.CONFIG.asteroidi[id];
    var w = cfg.profilo.length;
    var h = Math.max.apply(null, cfg.profilo) + 1;
    var celle = [];
    var x, y, i;
    for (i = 0; i < w * h; i++) celle.push(null);
    for (x = 0; x < w; x++) {
      celle[x] = { st: W.APERTA, c: null, v: null };
      for (y = 1; y <= cfg.profilo[x]; y++) celle[y * w + x] = { st: W.NASCOSTA, c: null, v: null };
    }

    var rnd = Z.rng(cfg.seme);
    var usata = {};
    function scegli(r0, r1, colonna) {
      var cand = [];
      for (var yy = r0; yy <= r1; yy++) {
        for (var xx = 0; xx < w; xx++) {
          if (colonna != null && xx !== colonna) continue;
          var k = yy * w + xx;
          if (celle[k] && !usata[k]) cand.push(k);
        }
      }
      if (!cand.length) return -1;
      var scelta = cand[Math.floor(rnd() * cand.length)];
      usata[scelta] = true;
      return scelta;
    }

    cfg.strati.forEach(function (s) {
      (s.filoni || []).forEach(function (f) {
        var r = f.righe || s.righe;
        var k = scegli(r[0], r[1], f.colonna);
        if (k < 0) k = scegli(s.righe[0], s.righe[1]);
        if (k >= 0) { celle[k].v = f.ris; celle[k].c = f.ris; }
      });
      (s.tasche || []).forEach(function (t) {
        var r = t.righe || s.righe;
        for (var n = 0; n < t.quante; n++) {
          var k = scegli(r[0], r[1]);
          if (k < 0) k = scegli(s.righe[0], s.righe[1]);
          if (k >= 0) celle[k].c = t.ris;
        }
      });
    });

    // la prima riga di roccia si vede subito
    for (x = 0; x < w; x++) if (celle[w + x]) celle[w + x].st = W.VISIBILE;

    return {
      id: id, w: w, h: h, celle: celle,
      ris: {},          // risorse in magazzino su questo asteroide
      edifici: [],
      coda: [],         // rocce in fila per essere scavate
      pop: 0,           // coloni che vivono qui
      squadra: 0,       // lavoratori arrivati da Casa in trasferta (solo sugli altri asteroidi)
      arrivo: 0, pasto: 0, fame: false
    };
  };

  W.cella = function (a, x, y) {
    if (x < 0 || y < 0 || x >= a.w || y >= a.h) return null;
    return a.celle[y * a.w + x];
  };

  /* Lo strato (Crosta, Mantello, Cuore...) di una riga */
  W.strato = function (a, y) {
    var strati = Z.CONFIG.asteroidi[a.id].strati;
    for (var i = 0; i < strati.length; i++) {
      if (y >= strati[i].righe[0] && y <= strati[i].righe[1]) return strati[i];
    }
    return strati[strati.length - 1];
  };
  W.indiceStrato = function (a, y) {
    var strati = Z.CONFIG.asteroidi[a.id].strati;
    for (var i = 0; i < strati.length; i++) {
      if (y >= strati[i].righe[0] && y <= strati[i].righe[1]) return i;
    }
    return strati.length - 1;
  };

  var VICINI = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  /* Dopo aver scavato una cella, quelle accanto diventano visibili */
  W.rivela = function (a, x, y) {
    for (var i = 0; i < 4; i++) {
      var c = W.cella(a, x + VICINI[i][0], y + VICINI[i][1]);
      if (c && c.st === W.NASCOSTA) c.st = W.VISIBILE;
    }
  };

  W.edificioIn = function (a, x, y) {
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i];
      if (b.x === x && b.y === y) return b;
    }
    return null;
  };

  W.inCoda = function (a, x, y) {
    for (var i = 0; i < a.coda.length; i++) if (a.coda[i].x === x && a.coda[i].y === y) return i;
    return -1;
  };

})(window.ZARS = window.ZARS || {});
