/* ZARS — il disegno della scena, in PIXEL ART.
   Tutto viene disegnato su una tela piccola (1 cella = 16 pixel) e poi
   ingrandito di un numero intero di volte, senza sfocare.
   I colori arrivano solo da js/palette.js, i disegnini da js/sprites.js.
   Ordine: cielo -> asteroide -> celle -> edifici -> robot -> effetti.     */
(function (Z) {
  'use strict';

  var R = Z.Render = {};
  var W = Z.World, G = Z.Game, C = Z.CONFIG, S = Z.Sprites, P = Z.PAL;

  var T = 16;                 // pixel disegnati per ogni cella
  var SU = 14;                // a che altezza della riga 0 c'è il terreno
  var MX = 12, MY = 14;       // bordo di roccia intorno alle celle (lati, fondo)
  var CIELO = 1.6;            // celle di cielo tra la barra in alto e il terreno
  var ZOOM = [1, 2, 3];       // i tre passi dello zoom: tutto l'asteroide, il doppio, il triplo
  var fine = 1;               // quante volte è più fitto il disegno (= il passo di zoom): da vicino i pixel NON diventano più grossi

  var cv, ctx;                // la tela vera
  var buf, g;                 // la tela piccola e il suo pennello
  var vw = 1, vh = 1, dpr = 1;
  var k = 4;                  // pixel veri per ogni pixel disegnato
  var bw = 1, bh = 1;         // misure della tela piccola

  /* La "vista": dove si trova l'asteroide sullo schermo */
  var view = Z.view = {
    cs: 48,                 // lato di una cella in pixel dello schermo
    ox: 0, oy: 0,           // angolo della griglia, in pixel disegnati
    baseX: null, baseY: 0, camX: 0, camY: 0,
    top: 0, bottom: 0, right: 0,       // spazio coperto dall'interfaccia
    riservaLato: 0,         // larghezza del pannello laterale (schermo orizzontale)
    trascina: false, vaiY: null, minY: 0, maxY: 0,
    hover: null
  };

  var fx = { t: 0, briciole: [], numerini: [], scintille: [], sassi: [], luci: [], bot: null, botDove: null, voli: [], naveGiu: 0, razzoCasa: 0 };
  var sfondo = null, sfondoChiave = '';
  var corpo = null;           // la roccia intera dell'asteroide (si prepara una volta)
  var strato = null, stratoChiave = '';   // roccia + celle scavate (si rifà quando scavi)

  /* L'aspetto degli strati di roccia: tre colori della palette a testa */
  var ASPETTI = {
    crosta:   { base: 'sabbia',  ombra: 'terra', luce: 'bianco' },
    mantello: { base: 'terra',   ombra: 'bruno', luce: 'sabbia' },
    profondo: { base: 'bruno',   ombra: 'ombra', luce: 'terra' },
    abisso:   { base: 'ardesia', ombra: 'ombra', luce: 'grigio' },
    cuore:    { base: 'ardesia', ombra: 'ombra', luce: 'grigio', vena: 'viola' },
    brina:    { base: 'grigio',  ombra: 'ardesia', luce: 'bianco' },                  // neve sporca
    gelo:     { base: 'cielo',   ombra: 'blu',     luce: 'bianco' },                  // ghiaccio blu
    brace:    { base: 'bruno',   ombra: 'ombra',   luce: 'arancio', vena: 'rosso' },  // roccia bruciata
    fuoco:    { base: 'bruno',   ombra: 'notte',   luce: 'rosso',   vena: 'giallo' }  // la Brace, in fondo a Tizzone
  };
  var ORDINE = ['crosta', 'mantello', 'profondo', 'abisso', 'cuore'];
  function aspetto(a, i) {
    var st = C.asteroidi[a.id].strati;
    i = Z.clamp(i, 0, st.length - 1);
    return ASPETTI[st[i].aspetto] || ASPETTI[ORDINE[Math.min(i, ORDINE.length - 1)]];
  }

  /* ------------------------------------------------------------
     ATTREZZI DI DISEGNO (sempre a pixel interi)
     ------------------------------------------------------------ */
  function q(c, x, y, w, h, nome) { c.fillStyle = P[nome] || nome; c.fillRect(x, y, w, h); }
  function r(x, y, w, h, nome) { g.fillStyle = P[nome] || nome; g.fillRect(x, y, w, h); }
  /* Ingrandisce un disegno di 2 o 3 volte "rifinendolo": gli scalini delle linee oblique e delle curve
     diventano più fitti. Non sfoca e non inventa colori: ogni puntino nuovo prende il colore di un vicino
     (è il metodo Scale2x / Scale3x dei vecchi emulatori).                                              */
  function rifinisci(src, f) {
    var w = src.width, h = src.height, W2 = w * f;
    var a = new Uint32Array(src.getContext('2d').getImageData(0, 0, w, h).data.buffer);
    var out = document.createElement('canvas');
    out.width = W2; out.height = h * f;
    var oc = out.getContext('2d'), od = oc.createImageData(W2, h * f), o = new Uint32Array(od.data.buffer);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        var i = y * w + x, E = a[i];
        var B = y > 0 ? a[i - w] : E, H = y < h - 1 ? a[i + w] : E, D = x > 0 ? a[i - 1] : E, F = x < w - 1 ? a[i + 1] : E;
        var j = y * f * W2 + x * f, diverso = B !== H && D !== F;
        if (f === 2) {
          o[j] = diverso && D === B ? D : E;
          o[j + 1] = diverso && B === F ? F : E;
          o[j + W2] = diverso && D === H ? D : E;
          o[j + W2 + 1] = diverso && H === F ? F : E;
        } else {
          var A = x > 0 && y > 0 ? a[i - w - 1] : E, Cc = x < w - 1 && y > 0 ? a[i - w + 1] : E;
          var Gg = x > 0 && y < h - 1 ? a[i + w - 1] : E, I = x < w - 1 && y < h - 1 ? a[i + w + 1] : E;
          o[j] = diverso && D === B ? D : E;
          o[j + 1] = diverso && ((D === B && E !== Cc) || (B === F && E !== A)) ? B : E;
          o[j + 2] = diverso && B === F ? F : E;
          o[j + W2] = diverso && ((D === B && E !== Gg) || (D === H && E !== A)) ? D : E;
          o[j + W2 + 1] = E;
          o[j + W2 + 2] = diverso && ((B === F && E !== I) || (H === F && E !== Cc)) ? F : E;
          o[j + 2 * W2] = diverso && D === H ? D : E;
          o[j + 2 * W2 + 1] = diverso && ((D === H && E !== I) || (H === F && E !== Gg)) ? H : E;
          o[j + 2 * W2 + 2] = diverso && H === F ? F : E;
        }
      }
    }
    oc.putImageData(od, 0, 0);
    return out;
  }
  R.rifinisci = rifinisci;       // per le prove
  R.fine = function () { return fine; };
  /* la versione "fine" di una tela (uno sprite, lo sfondo, la roccia), tenuta da parte finché la tela non cambia.
     Una tela che viene ridisegnata deve alzare il suo _v.                                                       */
  function fino(tela) {
    if (fine === 1) return tela;
    var c = tela._fini || (tela._fini = {}), e = c[fine], v = tela._v || 0;
    if (!e || e.v !== v) e = c[fine] = { v: v, t: rifinisci(tela, fine) };
    return e.t;
  }
  /* disegna una tela nel punto (x, y), in pixel di disegno: da vicino usa la sua versione fine */
  function im(tela, x, y) { g.drawImage(fino(tela), x, y, tela.width, tela.height); }
  function sp(nome, x, y) { var s = S.get(nome); if (s) im(s, x, y); return s; }
  function lampo(t, ogni, fase) { return Math.floor(t * ogni + (fase || 0)) % 2 === 0; }
  function barra(x, y, w, quanto, nome) {
    r(x - 1, y - 1, w + 2, 4, 'notte');
    r(x, y, w, 2, 'ombra');
    var n = Math.round(w * Z.clamp(quanto, 0, 1));
    if (n > 0) r(x, y, n, 2, nome);
  }
  /* quattro angolini intorno a un rettangolo (il "cursore") */
  function angoli(x, y, w, h, nome, lungo) {
    var n = lungo || 4;
    r(x, y, n, 1, nome); r(x, y, 1, n, nome);
    r(x + w - n, y, n, 1, nome); r(x + w - 1, y, 1, n, nome);
    r(x, y + h - 1, n, 1, nome); r(x, y + h - n, 1, n, nome);
    r(x + w - n, y + h - 1, n, 1, nome); r(x + w - 1, y + h - n, 1, n, nome);
  }
  /* un bordo tratteggiato che "cammina" */
  function tratteggio(x, y, w, h, nome, passo) {
    g.fillStyle = P[nome];
    var i, n = 0;
    for (i = 0; i < w - 1; i++, n++) if ((n + passo) % 4 < 2) g.fillRect(x + i, y, 1, 1);
    for (i = 0; i < h - 1; i++, n++) if ((n + passo) % 4 < 2) g.fillRect(x + w - 1, y + i, 1, 1);
    for (i = 0; i < w - 1; i++, n++) if ((n + passo) % 4 < 2) g.fillRect(x + w - 1 - i, y + h - 1, 1, 1);
    for (i = 0; i < h - 1; i++, n++) if ((n + passo) % 4 < 2) g.fillRect(x, y + h - 1 - i, 1, 1);
  }
  /* rumore morbido tra 0 e 1 (per i bordi irregolari) */
  function liscio(x, y, s) {
    var x0 = Math.floor(x), y0 = Math.floor(y), u = x - x0, v = y - y0;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    var a = Z.hash(x0, y0, s), b = Z.hash(x0 + 1, y0, s), c = Z.hash(x0, y0 + 1, s), d = Z.hash(x0 + 1, y0 + 1, s);
    return (a + (b - a) * u) * (1 - v) + (c + (d - c) * u) * v;
  }

  /* ------------------------------------------------------------
     AVVIO, MISURE, CAMERA
     ------------------------------------------------------------ */
  R.init = function (canvas) {
    cv = canvas;
    ctx = cv.getContext('2d');
    buf = document.createElement('canvas');
    g = buf.getContext('2d');
    var n = C.asteroidi.casa.colonnaNucleo;
    fx.bot = { x: (n + 1) * T + 3, y: SU - 16 };
    var rnd = Z.rng(4242);
    for (var i = 0; i < 7; i++) {
      fx.sassi.push({ x: rnd(), y: 0.08 + rnd() * 0.9, v: 0.003 + rnd() * 0.006, tipo: 1 + (i % 3) });
    }
    Z.on('scavata', function (d) {
      if (d.ast && d.ast !== G.A().id) return;
      var A = aspetto(G.A(), d.strato);
      for (var j = 0; j < 14; j++) {
        fx.briciole.push({
          x: d.x * T + 4 + Math.random() * 8, y: d.y * T + 4 + Math.random() * 8,
          vx: (Math.random() - 0.5) * 50, vy: -Math.random() * 45 - 5,
          vita: 0.45 + Math.random() * 0.35, col: j % 3 === 0 ? A.ombra : (j % 3 === 1 ? A.base : A.luce), s: j % 4 === 0 ? 2 : 1
        });
      }
    });
    Z.on('numerino', function (d) {
      if (d.ast && d.ast !== G.A().id) return;
      var gia = 0;
      for (var j = 0; j < fx.numerini.length; j++) {
        var n2 = fx.numerini[j];
        if (n2.cx === d.x && n2.cy === d.y && n2.vita > 0.75) gia++;
      }
      if (fx.numerini.length > 40) fx.numerini.shift();
      fx.numerini.push({ cx: d.x, cy: d.y, x: d.x * T + 1, y: d.y * T + 2 - gia * 9, ris: d.ris, n: d.n, vita: 1.3 });
    });
    // un razzetto che parte da qui, o che arriva a Casa
    Z.on('razzo', function (d) {
      var a = G.A(), m;
      if (d.fase === 'parte' && d.ast === a.id) {
        m = G.trova(a, 'molo');
        if (m) fx.voli.push({ sp: 'razzetto', fiamma: 'razzetto-fiamma', x: m.x * T + 8, y: SU - 11, vy: -70, vita: 1.6 });
      } else if (d.fase === 'arriva' && a.id === 'casa') {
        m = G.trova(a, 'molo');
        if (m) { fx.voli.push({ sp: 'razzetto', fiamma: 'razzetto-fiamma', x: m.x * T + 8, y: SU - 11 - 84, vy: 70, vita: 1.2 }); fx.razzoCasa = 4.2; }
      }
    });
    Z.on('partenza', function (d) {
      var a = G.A();
      if (d.da !== a.id) return;
      var col = a.id === 'casa' ? (G.hangar() || { x: 0 }).x : C.asteroidi[a.id].colonnaNave;
      fx.voli.push({ sp: 'navicella', fiamma: 'nave-fiamma', x: col * T + (a.id === 'casa' ? 6 : 4), y: SU - 2 - 13 - (a.id === 'casa' ? 0 : 2), vy: -60, vita: 2.2 });
    });
    Z.on('arrivo', function (d) {
      R.vista();
      var a = G.A();
      if (d.dove !== a.id) return;
      var col = a.id === 'casa' ? (G.hangar() || { x: 0 }).x : C.asteroidi[a.id].colonnaNave;
      fx.naveGiu = 1.3;
      fx.voli.push({ sp: 'navicella', fiamma: 'nave-fiamma', x: col * T + (a.id === 'casa' ? 6 : 4), y: SU - 2 - 13 - (a.id === 'casa' ? 0 : 2) - 78, vy: 60, vita: 1.3 });
    });
    Z.on('vista', function () { R.vista(); });
    R.resize();
  };

  /* si è cambiato asteroide: la vista riparte da capo */
  R.vista = function () {
    view.camX = 0; view.camY = 0; view.vaiY = null; view.vaiX = null; view.hover = null;
    fx.briciole = []; fx.numerini = []; fx.scintille = []; fx.voli = []; fx.naveGiu = 0;
    R.layout();
  };

  R.resize = function () {
    var rc = cv.getBoundingClientRect();
    vw = Math.max(1, Math.round(rc.width));
    vh = Math.max(1, Math.round(rc.height));
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    cv.width = Math.round(vw * dpr);
    cv.height = Math.round(vh * dpr);
    R.layout();
  };

  /* Sceglie quanto ingrandire i pixel in base allo schermo */
  R.layout = function () {
    if (!cv) return;
    var a = G.A();
    var dispW = vw - view.riservaLato;
    var voluta = Z.clamp(Math.min(dispW / (a.w + 1.4), vh / 7.4), 30, 76);   // lato di una cella, in pixel dello schermo
    /* Lo zoom non ingrossa i pixel: il disegno diventa 2 o 3 volte più fitto ("fine") e ogni puntino resta
       grande come nella vista larga. bw e bh restano in pixel "di disegno" (16 per cella).               */
    fine = ZOOM[R.zoom()];
    k = Math.max(2, Math.floor(voluta * dpr / T)) * fine;
    view.cs = T * k / dpr;
    bw = Math.ceil(cv.width / k);
    bh = Math.ceil(cv.height / k);
    if (buf.width !== bw * fine || buf.height !== bh * fine) { buf.width = bw * fine; buf.height = bh * fine; }
    view.baseX = null;
  };

  /* --- lo zoom: 0 = si vede tutto l'asteroide in larghezza, 1 e 2 = più vicino ---
     I pixel restano sempre ingranditi di un numero intero (niente sfocature). */
  R.zoomMax = ZOOM.length - 1;
  R.zoom = function () { return Z.clamp((Z.state && Z.state.zoom) || 0, 0, ZOOM.length - 1); };
  /* sx, sy: il punto dello schermo che deve restare fermo (se mancano: il centro della scena) */
  R.cambiaZoom = function (z, sx, sy) {
    z = Z.clamp(Math.round(z), 0, ZOOM.length - 1);
    if (z === R.zoom() || !cv) return false;
    var a = G.A(), cs0 = view.cs, dispW = vw - view.right;
    if (sx == null) { sx = dispW / 2; sy = view.top + (vh - view.bottom - view.top) / 2; }
    var bx0 = view.baseX == null ? (dispW - a.w * cs0) / 2 : view.baseX;
    var wx = (sx - bx0 - view.camX) / cs0, wy = (sy - view.baseY - view.camY) / cs0;      // la cella (con la virgola) sotto quel punto
    Z.state.zoom = z;
    R.layout();
    var cs = view.cs;
    view.baseX = (dispW - a.w * cs) / 2;
    view.baseY = view.top + cs * (CIELO + cieloInPiu(a));
    var l = limiti(a);
    view.camX = Z.clamp(sx - view.baseX - wx * cs, -l.x, l.x);
    view.camY = Z.clamp(sy - view.baseY - wy * cs, l.minY, l.maxY);
    view.vaiY = null; view.vaiX = null;
    return true;
  };

  function limiti(a) {
    var cs = view.cs;
    var dispW = vw - view.right;
    var lasco = Math.max(0, (a.w * cs + cs * 1.5 - dispW) / 2) + cs * 0.3;
    var fondo = view.baseY + a.h * cs + cs * 1.1;
    return { x: lasco, minY: Math.min(0, (vh - view.bottom) - fondo), maxY: cs * 1.0 };
  }

  function camera(a, dt) {
    var cs = view.cs;
    var dispW = vw - view.right;
    var bx = (dispW - a.w * cs) / 2;
    view.baseX = view.baseX == null ? bx : view.baseX + (bx - view.baseX) * Math.min(1, dt * 10);
    view.baseY = view.top + cs * (CIELO + cieloInPiu(a));
    var l = limiti(a);
    view.minY = l.minY; view.maxY = l.maxY; view.maxX = l.x;
    if (view.vaiY != null && !view.trascina) {
      view.camY += (view.vaiY - view.camY) * Math.min(1, dt * 10);
      if (Math.abs(view.vaiY - view.camY) < 0.6) { view.camY = view.vaiY; view.vaiY = null; }
    }
    if (view.vaiX != null && !view.trascina) {
      view.camX += (view.vaiX - view.camX) * Math.min(1, dt * 10);
      if (Math.abs(view.vaiX - view.camX) < 0.6) { view.camX = view.vaiX; view.vaiX = null; }
    }
    if (view.trascina) {
      view.vaiY = null; view.vaiX = null;
      view.camX = Z.clamp(view.camX, -l.x - cs * 0.6, l.x + cs * 0.6);
      view.camY = Z.clamp(view.camY, l.minY - cs * 0.6, l.maxY + cs * 0.6);
    } else {
      var kk = Math.min(1, dt * 12);
      view.camX += (Z.clamp(view.camX, -l.x, l.x) - view.camX) * kk;
      view.camY += (Z.clamp(view.camY, l.minY, l.maxY) - view.camY) * kk;
    }
    var u = dpr / k;                       // pixel disegnati per ogni pixel dello schermo
    view.ox = Math.round((view.baseX + view.camX) * u);
    view.oy = Math.round((view.baseY + view.camY) * u);
  }

  /* Sposta la vista (in verticale) finché la cella si vede */
  R.mostra = function (x, y) {
    var a = G.A(), cs = view.cs;
    var py = view.baseY + view.camY + y * cs;
    var alto = view.top + cs * (y === 0 ? 1.2 : 0.25);
    var basso = vh - view.bottom - cs * 0.25;
    var d = 0;
    if (py + cs > basso) d = basso - (py + cs);
    else if (py < alto) d = alto - py;
    var l = limiti(a);
    if (d) view.vaiY = Z.clamp(view.camY + d, l.minY, l.maxY);
    // di lato: serve solo quando l'asteroide è più largo dello schermo (con lo zoom)
    if (view.baseX == null) return;
    var px = view.baseX + view.camX + x * cs, sin = cs * 0.2, des = (vw - view.right) - cs * 0.2, dx = 0;
    if (px + cs > des) dx = des - (px + cs);
    else if (px < sin) dx = sin - px;
    if (dx) view.vaiX = Z.clamp(view.camX + dx, -l.x, l.x);
  };

  /* Quale cella c'è sotto un punto dello schermo */
  R.cellaDaPunto = function (px, py) {
    var u = dpr / k;
    return { x: Math.floor((px * u - view.ox) / T), y: Math.floor((py * u - view.oy) / T) };
  };

  /* ------------------------------------------------------------
     SFONDO: spazio pieno, stelle a puntini, un pianeta, il sole Zars
     ------------------------------------------------------------ */
  function faiSfondo(chiave) {
    sfondo = document.createElement('canvas');
    sfondo.width = bw; sfondo.height = bh;
    var c = sfondo.getContext('2d');
    q(c, 0, 0, bw, bh, 'notte');
    var rnd = Z.rng(99), i, x, y;
    var alto = Math.round(view.top * dpr / k);
    var largo = Math.round((vw - view.riservaLato) * dpr / k);

    // stelle: puntini di tre luminosità
    var n = Math.round(bw * bh / 230);
    fx.luci = [];
    for (i = 0; i < n; i++) {
      x = Math.floor(rnd() * bw); y = Math.floor(rnd() * bh);
      var v = rnd();
      q(c, x, y, 1, 1, v < 0.55 ? 'ardesia' : (v < 0.88 ? 'grigio' : 'bianco'));
      if (v > 0.93 && fx.luci.length < 26) fx.luci.push({ x: x, y: y, f: rnd() * 9, v: 0.5 + rnd() * 1.2 });
    }
    // la Cintura: una scia di sassolini lontani, in diagonale
    for (i = 0; i < Math.round(bw * 0.55); i++) {
      var u = rnd();
      x = Math.floor(u * bw);
      y = Math.floor(bh * (0.80 - u * 0.42) + (rnd() - 0.5) * bh * 0.13);
      var gr = rnd();
      q(c, x, y, gr < 0.25 ? 2 : 1, 1, gr < 0.6 ? 'ombra' : 'ardesia');
      if (gr < 0.12) q(c, x, y + 1, 2, 1, 'ombra');
    }

    // un pianeta lontano, con l'anello
    var pr = Z.clamp(Math.round(largo * 0.085), 9, 30);
    var pcx = Math.round(largo * 0.17), pcy = alto + pr + 4;
    anello(c, pcx, pcy, pr, true);
    for (y = -pr; y <= pr; y++) {
      for (x = -pr; x <= pr; x++) {
        if (x * x + y * y > pr * pr + pr * 0.6) continue;
        var onda = Math.round(Math.sin((x + pr) * 0.35) * 0.8);
        var fascia = Math.floor((y + pr + onda) / Math.max(2, pr * 0.28));
        var col = fascia % 3 === 1 ? 'turchese' : (fascia % 3 === 2 && (y + onda) % 2 === 0 ? 'cielo' : 'blu');
        // il lato in ombra (in basso a sinistra): netto, con un filo di retino
        var lx = x - pr * 0.42, ly = y + pr * 0.42;
        var dd = lx * lx + ly * ly;
        if (dd > pr * pr * 1.02) col = 'ombra';
        else if (dd > pr * pr * 0.80 && ((x + y) & 1)) col = 'ombra';
        q(c, pcx + x, pcy + y, 1, 1, col);
      }
    }
    anello(c, pcx, pcy, pr, false);

    // il sole Zars: un dischetto e basta
    var sole = S.get('sole');
    c.drawImage(sole, Math.round(bw * 0.84), alto + 5);
    sfondo._v = (sfondo._v || 0) + 1;       // ridisegnato: la sua versione fine va rifatta
    sfondoChiave = chiave;
  }
  function anello(c, cx, cy, pr, dietro) {
    var rx = pr * 1.75, ry = pr * 0.42, passi = Math.round(rx * 8);
    for (var i = 0; i < passi; i++) {
      var ang = i / passi * Math.PI * 2;
      var davanti = Math.sin(ang) > 0;
      if (davanti === dietro) continue;
      var x0 = Math.cos(ang) * rx, y0 = Math.sin(ang) * ry;
      // un po' inclinato
      var x = Math.round(cx + x0 * 0.96 - y0 * 0.28), y = Math.round(cy + x0 * 0.28 + y0 * 0.96);
      q(c, x, y, 1, 1, 'sabbia');
      var x2 = Math.round(cx + x0 * 0.86 - y0 * 0.25), y2 = Math.round(cy + x0 * 0.25 + y0 * 0.86);
      q(c, x2, y2, 1, 1, 'terra');
    }
  }

  function cielo(dt) {
    var i, s;
    im(sfondo, 0, 0);
    // qualche stella brilla: diventa una crocetta e torna puntino
    for (i = 0; i < fx.luci.length; i++) {
      s = fx.luci[i];
      if (Math.sin(fx.t * s.v + s.f) > 0.55) sp('stella', s.x - 1, s.y - 1);
    }
    // dagli altri asteroidi il Faro di Casa si vede: una stella gialla che lampeggia col suo giro
    if (Z.state.fine != null && G.A().id !== 'casa') {
      var gf = Math.floor(fx.t / 0.8) % 4, fxx = Math.round(bw * 0.6), fyy = Math.round(view.top * dpr / k) + 8;       // in alto, tra il pianeta e il sole
      if (gf === 1) { r(fxx - 2, fyy, 5, 1, 'giallo'); r(fxx, fyy - 2, 1, 5, 'giallo'); r(fxx, fyy, 1, 1, 'bianco'); }
      else if (gf !== 3) r(fxx, fyy, 1, 1, 'giallo');
    }
    // sassi lontani che passano piano
    for (i = 0; i < fx.sassi.length; i++) {
      s = fx.sassi[i];
      s.x += s.v * dt;
      if (s.x > 1.06) s.x = -0.06;
      sp('sasso' + s.tipo, Math.round(s.x * bw), Math.round(s.y * bh));
    }
  }

  /* ------------------------------------------------------------
     LA ROCCIA DELL'ASTEROIDE (preparata una volta sola)
     ------------------------------------------------------------ */
  function confine(a, i, lx) {          // a che riga di pixel finisce lo strato i (ondulato)
    var st = C.asteroidi[a.id].strati[i];
    return (st.righe[1] + 1) * T + Math.round(2.4 * Math.sin(lx * 0.11 + i * 2.1) + 1.1 * Math.sin(lx * 0.23 + i * 5.3));
  }

  /* Di che colore è un pixel di roccia in (lx, ly) */
  function pixelRoccia(a, lx, ly) {
    var st = C.asteroidi[a.id].strati, n = st.length, i = n - 1, j;
    for (j = 0; j < n - 1; j++) if (ly < confine(a, j, lx)) { i = j; break; }
    var A = aspetto(a, i);
    if (i < n - 1) {
      var d = confine(a, i, lx) - ly;                       // quanto manca allo strato sotto
      if (d === 1) return ((lx + ly) & 1) ? aspetto(a, i + 1).base : A.base;      // il confine è a scacchi
      // le righe sottili dentro lo strato, che seguono l'onda
      if (d % 13 === 7 && Z.hash(lx >> 1, d, 17 + i) < 0.55) return A.ombra;
    } else if (ly % 13 === 5 && Z.hash(lx >> 1, ly, 17) < 0.5) return A.ombra;
    // ciottoli incastrati: chiari sopra, scuri sotto
    var gx = Math.floor(lx / 12), gy = Math.floor(ly / 10);
    if (Z.hash(gx, gy, 31) < 0.5) {
      var sx = gx * 12 + 1 + Math.floor(Z.hash(gx, gy, 32) * 7), sy = gy * 10 + 1 + Math.floor(Z.hash(gx, gy, 33) * 6);
      var ex = lx - sx, ey = ly - sy;
      if (ey === 0 && (ex === 1 || ex === 2)) return A.luce;
      if (ey === 1 && ex === 0) return A.luce;
      if (ey === 1 && ex === 3) return A.ombra;
      if (ey === 2 && (ex === 1 || ex === 2)) return A.ombra;
    }
    if (A.vena && Z.hash(lx >> 1, ly >> 1, 41) < 0.06) return ((lx + ly) & 1) ? A.vena : A.luce;
    // puntini
    var h = Z.hash(lx, ly, 5);
    if (h < 0.028) return A.ombra;
    if (h > 0.99) return A.luce;
    return A.base;
  }

  function faiCorpo(a) {
    var cfg = C.asteroidi[a.id];
    var cw = a.w * T + MX * 2, ch = a.h * T + MY;
    var m = new Uint8Array(cw * ch);
    var lontano = new Float32Array(cw * ch);        // distanza di ogni pixel dalla cella più vicina
    var rnd = Z.rng(cfg.seme * 13 + 5);
    var x, y, i, col;
    function dentro(xx, yy) { return xx >= 0 && yy >= 0 && xx < cw && yy < ch && m[yy * cw + xx] === 1; }

    // le gobbe: riempiono gli "scalini" tra una colonna e l'altra, così non sembra una scala
    var gobbe = [];
    for (col = 0; col < a.w - 1; col++) {
      var p0 = cfg.profilo[col], p1 = cfg.profilo[col + 1];
      if (p0 === p1) continue;
      var corta = Math.min(p0, p1), lunga = Math.max(p0, p1);
      gobbe.push([
        (p0 < p1 ? col : col + 1) * T + T / 2 + (rnd() - 0.5) * 8,
        (corta + 1) * T + 1 + rnd() * (lunga - corta) * T * 0.45,
        8 + rnd() * 6
      ]);
    }

    // 1. la sagoma: le celle "gonfiate" con un bordo irregolare, più le gobbe
    for (y = SU; y < ch; y++) {
      for (x = 0; x < cw; x++) {
        var lx = x - MX, ly = y;
        var best = 1e9;
        for (col = 0; col < a.w; col++) {
          var x0 = col * T, x1 = x0 + T - 1, y1 = (cfg.profilo[col] + 1) * T - 1;
          var dx = Math.max(x0 - lx, 0, lx - x1), dy = Math.max(SU - ly, 0, ly - y1);
          var dd = Math.sqrt(dx * dx + dy * dy);
          if (dd < best) best = dd;
        }
        lontano[y * cw + x] = best;
        var ruga = liscio(lx / 10, ly / 10, cfg.seme), ruga2 = liscio(lx / 3.5, ly / 3.5, cfg.seme + 1);
        var bordo = 4 + 6.5 * ruga + 1.6 * ruga2 - 0.8;
        // gli angoli in alto si arrotondano: fuori dalle colonne il terreno scende
        var fuori = lx < 0 ? -lx : (lx >= a.w * T ? lx - a.w * T + 1 : 0);
        if (fuori > 0 && ly < SU + Math.floor(fuori * fuori * 0.11) + 1) continue;
        var ok = best <= bordo;
        for (i = 0; i < gobbe.length && !ok; i++) {
          var gdx = lx - gobbe[i][0], gdy = ly - gobbe[i][1];
          if (Math.sqrt(gdx * gdx + gdy * gdy) <= gobbe[i][2] * (0.75 + 0.5 * ruga) + ruga2 * 1.5) ok = true;
        }
        if (ok) m[y * cw + x] = 1;
      }
    }

    // 2. i crateri sul bordo: morsi tondi, solo dove la roccia è spessa (mai dentro le celle)
    var orlo = [];
    for (y = SU + 12; y < ch; y++) for (x = 0; x < cw; x++) {
      if (m[y * cw + x] && lontano[y * cw + x] >= 6 && (!dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y + 1))) orlo.push([x, y]);
    }
    var morsi = [], tentativi = 0, p, vicino;
    while (morsi.length < 6 && tentativi++ < 400 && orlo.length) {
      p = orlo[Math.floor(rnd() * orlo.length)];
      vicino = false;
      for (i = 0; i < morsi.length; i++) if (Math.abs(morsi[i][0] - p[0]) + Math.abs(morsi[i][1] - p[1]) < 26) vicino = true;
      if (!vicino) morsi.push([p[0], p[1], Z.clamp(Math.floor(lontano[p[1] * cw + p[0]] - 1.5), 4, 8)]);
    }
    morsi.forEach(function (mo) {
      var rr = mo[2];
      for (var yy = -rr; yy <= rr; yy++) for (var xx = -rr; xx <= rr; xx++) {
        if (xx * xx + yy * yy <= rr * rr + 1 && dentro(mo[0] + xx, mo[1] + yy)) m[(mo[1] + yy) * cw + mo[0] + xx] = 0;
      }
    });
    // le celle restano sempre piene, qualunque cosa succeda ai bordi
    for (col = 0; col < a.w; col++) {
      for (y = SU; y < (cfg.profilo[col] + 1) * T; y++) for (x = 0; x < T; x++) m[y * cw + MX + col * T + x] = 1;
    }
    // via i pixel rimasti soli
    for (var giro = 0; giro < 2; giro++) for (y = 0; y < ch; y++) for (x = 0; x < cw; x++) {
      if (m[y * cw + x] && ((!dentro(x - 1, y) && !dentro(x + 1, y)) || (!dentro(x, y - 1) && !dentro(x, y + 1)))) m[y * cw + x] = 0;
    }

    // 3. il colore: strati, luce dal sole (in alto a destra), ombra dall'altra parte
    var tela = document.createElement('canvas');
    tela.width = cw; tela.height = ch;
    var c = tela.getContext('2d');
    var crosta = aspetto(a, 0);
    function scurissimo(A) { return A.ombra === 'ombra' ? 'notte' : (A.ombra === 'terra' ? 'bruno' : 'ombra'); }
    for (y = 0; y < ch; y++) {
      for (x = 0; x < cw; x++) {
        if (!m[y * cw + x]) continue;
        var px = x - MX;
        var nome = pixelRoccia(a, px, y);
        var sopra = !dentro(x, y - 1);
        if (sopra && y <= SU + 14) nome = crosta.luce;                                  // la polvere in superficie
        else if (!dentro(x, y - 2) && y <= SU + 14) nome = Z.hash(px, y, 2) < 0.75 ? crosta.base : crosta.ombra;
        else {
          var A = aspetto(a, stratoDi(a, px, y));
          var buio = !dentro(x - 1, y) || !dentro(x, y + 1) || !dentro(x - 1, y + 1);
          var buio2 = !dentro(x - 2, y) || !dentro(x, y + 2) || !dentro(x - 2, y + 2) || !dentro(x - 1, y + 2) || !dentro(x - 2, y + 1);
          var buio3 = !dentro(x - 3, y) || !dentro(x, y + 3) || !dentro(x - 2, y + 3) || !dentro(x - 3, y + 2);
          var chiaro = sopra || !dentro(x + 1, y) || !dentro(x + 1, y - 1);
          if (buio) nome = scurissimo(A);
          else if (chiaro) nome = A.luce;
          else if (buio2) nome = A.ombra;
          else if (buio3 && ((x + y) & 1)) nome = A.ombra;
        }
        q(c, x, y, 1, 1, nome);
      }
    }

    // 4. le fossette: piccoli crateri visti di fronte, dove la roccia è spessa
    var fosse = [];
    tentativi = 0;
    while (fosse.length < 6 && tentativi++ < 900) {
      var fx0 = Math.floor(rnd() * cw), fy0 = SU + 14 + Math.floor(rnd() * (ch - SU - 20));
      var fw = 3 + Math.floor(rnd() * 2), fh = 2;               // mezzi assi
      if (lontano[fy0 * cw + fx0] < fw + 3) continue;
      var libero = true;
      for (var ang = 0; ang < 8 && libero; ang++) {
        if (!dentro(Math.round(fx0 + Math.cos(ang * 0.785) * (fw + 3)), Math.round(fy0 + Math.sin(ang * 0.785) * (fh + 3)))) libero = false;
      }
      for (i = 0; i < fosse.length; i++) if (Math.abs(fosse[i][0] - fx0) + Math.abs(fosse[i][1] - fy0) < 16) libero = false;
      if (!libero) continue;
      fosse.push([fx0, fy0]);
      var F = aspetto(a, stratoDi(a, fx0 - MX, fy0));
      for (var yy = -fh - 1; yy <= fh + 1; yy++) for (var xx = -fw - 1; xx <= fw + 1; xx++) {
        var e = (xx * xx) / ((fw + 0.5) * (fw + 0.5)) + (yy * yy) / ((fh + 0.5) * (fh + 0.5));
        if (e > 1.55) continue;
        if (e > 1) {                         // l'orlo: scuro in alto a destra, chiaro in basso a sinistra
          if (yy > 0 || (yy === 0 && xx < 0)) q(c, fx0 + xx, fy0 + yy, 1, 1, F.luce);
          else q(c, fx0 + xx, fy0 + yy, 1, 1, scurissimo(F));
        } else q(c, fx0 + xx, fy0 + yy, 1, 1, yy <= 0 ? F.ombra : F.base);
      }
    }
    return { id: a.id, tela: tela, w: cw, h: ch };
  }
  function stratoDi(a, lx, ly) {
    var n = C.asteroidi[a.id].strati.length;
    for (var j = 0; j < n - 1; j++) if (ly < confine(a, j, lx)) return j;
    return n - 1;
  }

  /* ------------------------------------------------------------
     LE CELLE: blocchi da scavare e grotte (si rifanno quando cambiano)
     ------------------------------------------------------------ */
  function blocco(c, a, x, y, cella, duro) {
    var A = aspetto(a, W.indiceStrato(a, y));
    var px = MX + x * T, py = y * T, i;
    var faccia = duro ? A.ombra : A.base, luce = duro ? A.base : A.luce;
    var scuro = duro ? (A.ombra === 'ombra' ? 'notte' : 'ombra') : A.ombra;
    q(c, px, py, T, T, faccia);
    q(c, px, py, T - 1, 1, luce); q(c, px, py, 1, T - 1, luce);                 // luce in alto e a sinistra
    q(c, px + 1, py + T - 1, T - 1, 1, scuro); q(c, px + T - 1, py + 1, 1, T - 1, scuro);   // ombra in basso e a destra
    q(c, px + 2, py + T - 2, T - 3, 1, scuro);
    for (i = 0; i < 4; i++) {
      var hx = 2 + Math.floor(Z.hash(x, y, 90 + i) * 11), hy = 2 + Math.floor(Z.hash(x, y, 95 + i) * 10);
      q(c, px + hx, py + hy, i === 0 ? 2 : 1, 1, i === 3 ? luce : scuro);
    }
    if (A.vena && !duro) q(c, px + 3 + Math.floor(Z.hash(x, y, 71) * 9), py + 3 + Math.floor(Z.hash(x, y, 72) * 8), 1, 1, A.vena);
    if (cella.c) {
      var m = S.MINERALE[cella.c] || ['3', '4'];
      var n = cella.v ? 5 : 3;
      for (i = 0; i < n; i++) {
        var mx = px + 2 + Math.floor(Z.hash(x, y, 20 + i) * 10), my = py + 3 + Math.floor(Z.hash(x, y, 40 + i) * 9);
        q(c, mx + 1, my + 1, 2, 2, scuro);
        q(c, mx, my, 2, 2, Z.PAL_CODICE[m[0]]);
        q(c, mx, my, 1, 1, Z.PAL_CODICE[m[1]]);
      }
    }
    if (duro) c.drawImage(S.get('lucchetto'), px + 5, py + 4);
  }

  function grotta(c, a, x, y) {
    var px = MX + x * T, py = y * T, i;
    function pieno(xx, yy) {
      if (yy <= 0) return true;
      var ce = W.cella(a, xx, yy);
      return !ce || ce.st !== W.APERTA;
    }
    q(c, px, py, T, T, 'ombra');
    for (i = 0; i < 5; i++) {
      q(c, px + 1 + Math.floor(Z.hash(x, y, 60 + i) * 13), py + 2 + Math.floor(Z.hash(x, y, 65 + i) * 11), i < 2 ? 2 : 1, 1, 'notte');
    }
    var su = pieno(x, y - 1), giu = pieno(x, y + 1), sx = pieno(x - 1, y), dx = pieno(x + 1, y);
    if (su) q(c, px, py, T, 2, 'notte');
    if (sx) q(c, px, py, 1, T, 'notte');
    if (dx) q(c, px + T - 1, py, 1, T, 'notte');
    if (giu) { q(c, px, py + T - 2, T, 1, 'ardesia'); q(c, px, py + T - 1, T, 1, 'notte'); }
    // angoli smussati
    if (su && sx) q(c, px + 1, py + 2, 1, 1, 'notte');
    if (su && dx) q(c, px + T - 2, py + 2, 1, 1, 'notte');
    if (giu && sx) q(c, px + 1, py + T - 2, 1, 1, 'notte');
    if (giu && dx) q(c, px + T - 2, py + T - 2, 1, 1, 'notte');
  }

  function faiStrato(a, chiave) {
    if (!corpo || corpo.id !== a.id) corpo = faiCorpo(a);
    if (!strato || strato.width !== corpo.w || strato.height !== corpo.h) {
      strato = document.createElement('canvas');
      strato.width = corpo.w; strato.height = corpo.h;
    }
    var c = strato.getContext('2d');
    c.clearRect(0, 0, corpo.w, corpo.h);
    c.drawImage(corpo.tela, 0, 0);
    var pot = G.trapano().potenza;
    for (var y = 1; y < a.h; y++) {
      var duro = W.strato(a, y).durezza > pot;
      for (var x = 0; x < a.w; x++) {
        var ce = a.celle[y * a.w + x];
        if (!ce || ce.st === W.NASCOSTA) continue;
        if (ce.st === W.VISIBILE) blocco(c, a, x, y, ce, duro);
        else grotta(c, a, x, y);
      }
    }
    strato._v = (strato._v || 0) + 1;       // ridisegnato: la sua versione fine va rifatta
    stratoChiave = chiave;
  }

  function asteroide(a, t) {
    var chiave = a.id + ':' + G.trapano().potenza + ':';
    for (var i = a.w; i < a.celle.length; i++) chiave += a.celle[i] ? a.celle[i].st : '-';
    if (chiave !== stratoChiave) faiStrato(a, chiave);
    im(strato, view.ox - MX, view.oy);

    var sel = Z.UI && Z.UI.selezione ? Z.UI.selezione() : null;
    for (var y = 1; y < a.h; y++) {
      var py = view.oy + y * T;
      if (py > bh || py + T < 0) continue;
      for (var x = 0; x < a.w; x++) {
        var c = a.celle[y * a.w + x];
        if (!c || !c.v || c.st === W.NASCOSTA) continue;
        var px = view.ox + x * T;
        if (c.st === W.APERTA) sp('filone-' + c.v, px, py) || sp('filone-silicio', px, py);
        // un luccichio: qui c'è un filone che non finisce mai
        var f = Math.floor(t * 3 + x * 1.7 + y * 2.3) % 6;
        if (f === 0) sp('stella', px + 11, py + (c.st === W.APERTA ? 4 : 2));
        else if (f === 1) r(px + 12, py + (c.st === W.APERTA ? 5 : 3), 1, 1, 'bianco');
      }
    }
    // i "+" sui posti liberi in superficie
    var acceso = lampo(t, 1.2);
    var liberoMolo = a.id === 'casa' || G.conta(a, 'molo') < G.massimo('molo', a);
    for (var sx = 0; sx < a.w; sx++) {
      if (W.edificioIn(a, sx, 0)) continue;
      if (sel && sel.x === sx && sel.y === 0) continue;
      if (a.id !== 'casa' && (!liberoMolo || sx === C.asteroidi[a.id].colonnaNave)) continue;
      var cx = view.ox + sx * T + 5, cy = view.oy + SU - 9;
      r(cx + 2, cy, 1, 5, acceso ? 'grigio' : 'ardesia');
      r(cx, cy + 2, 5, 1, acceso ? 'grigio' : 'ardesia');
    }
  }

  /* ------------------------------------------------------------
     EDIFICI
     ------------------------------------------------------------ */
  /* Il Faro di Zars sta in cima al Nucleo al posto dell'antenna.
     FARO_ALTO: quanti pixel è alto dopo ogni pezzo (basamento 3, torre 7, lanterna 8). */
  var FARO_ALTO = [0, 3, 10, 18, 18, 18];
  function faroFatte() { return (Z.state.faro || {}).fatte || 0; }
  function faroInCorso() { return !!(Z.state.faro || {}).cant; }
  /* quanto cielo in più serve a Casa perché il Faro non finisca sotto la barra in alto (in celle) */
  function cieloInPiu(a) {
    if (a.id !== 'casa') return 0;
    var f = faroFatte();
    return f || faroInCorso() ? (FARO_ALTO[f] + 3) / T : 0;
  }
  function anelliNucleo(lvl) { return Math.min(5, 1 + Math.floor(lvl / 2)); }
  function altezzaNucleo(lvl) { var f = faroFatte(); return 10 + anelliNucleo(lvl) * 4 + (f ? 4 + FARO_ALTO[f] : 7); }

  /* il fascio di luce: puntini gialli sempre più radi (niente trasparenze) */
  function fascio(x0, cy, verso) {
    for (var d = 1; d <= 58; d++) {
      var mezzo = Math.floor(d / 9), rado = d < 16 ? 2 : (d < 38 ? 3 : 4);
      for (var dy = -mezzo; dy <= mezzo; dy++) {
        if ((d + dy * 2 + 400) % rado) continue;
        r(x0 + verso * d, cy + dy, 1, 1, 'giallo');
      }
    }
  }
  /* la lanterna accesa: la luce gira (sinistra, davanti, destra, dietro) */
  function luceFaro(px, vy, t) {
    var fase = Math.floor(t / 0.8) % 4, vx = px + 6, cy = vy + 1;
    if (fase === 3) { r(vx, vy, 4, 3, 'blu'); r(vx + 1, vy + 1, 2, 1, 'viola'); return; }
    r(vx, vy, 4, 3, 'cielo');
    if (fase === 0) { r(vx, vy, 2, 3, 'giallo'); r(vx, cy, 1, 1, 'bianco'); fascio(vx - 1, cy, -1); }
    else if (fase === 2) { r(vx + 2, vy, 2, 3, 'giallo'); r(vx + 3, cy, 1, 1, 'bianco'); fascio(vx + 4, cy, 1); }
    else {                                            // davanti: la luce guarda te
      r(vx, vy, 4, 3, 'giallo'); r(vx + 1, vy, 2, 3, 'bianco');
      r(vx - 4, cy, 3, 1, 'giallo'); r(vx + 5, cy, 3, 1, 'giallo');
      r(vx - 3, vy - 1, 1, 1, 'giallo'); r(vx + 6, vy - 1, 1, 1, 'giallo');
      r(vx - 3, vy + 3, 1, 1, 'giallo'); r(vx + 6, vy + 3, 1, 1, 'giallo');
    }
  }
  /* y = la riga in cima al cupolino; f = quanti pezzi del Faro sono fatti */
  function dFaro(px, y, t, f) {
    var alto = 0;
    if (f >= 1) { y -= 3; sp('faro-base', px, y); }
    if (f >= 2) { y -= 7; sp('faro-torre', px, y); }
    if (f >= 3) {
      y -= 8; sp('faro-lanterna', px, y);
      var vy = y + 4;                                  // il vetro: 4 pixel per 3
      if (f === 4) { r(px + 7, vy, 2, 3, 'viola'); if (lampo(t, 1.4)) r(px + 7, vy, 1, 1, 'bianco'); }
      if (f >= 5) luceFaro(px, vy, t);
      alto = 8;
    }
    var cant = Z.state.faro.cant;
    if (cant) {                                        // il pezzo in costruzione: cornice che cammina e barretta
      var nh = FARO_ALTO[f + 1] - FARO_ALTO[f];
      if (nh > 0) { tratteggio(px + 3, y - nh, 10, nh, 'giallo', Math.floor(t * 6)); y -= nh; }
      else tratteggio(px + 3, y, 10, alto || 4, 'giallo', Math.floor(t * 6));
      barra(px + 2, y - 5, T - 4, cant.t / cant.tot, 'giallo');
    }
  }

  function dNucleo(b, px, gy, t) {
    var lvl = Math.max(1, b.lvl), n = anelliNucleo(lvl);
    var y = gy - 10, i;
    sp('nucleo-base', px, y);
    for (i = 0; i < n; i++) { y -= 4; sp(i % 2 ? 'nucleo-anello2' : 'nucleo-anello', px, y); }
    if (lvl >= 3) {                 // le ali di pannelli solari
      sp('pannello-sole', px - 4, y); sp('pannello-sole', px + 13, y);
    }
    if (lvl >= 6) {                 // un secondo paio, più in basso
      sp('pannello-sole', px - 4, y + 8); sp('pannello-sole', px + 13, y + 8);
    }
    var faro = faroFatte();
    if (faro) { y -= 4; sp('nucleo-cupolino', px, y); }            // col Faro l'antenna non c'è più
    else {
      y -= 7;
      sp('nucleo-cima', px, y);
      r(px + 7, y, 1, 1, lampo(t, 1.6) ? 'rosso' : 'bruno');      // la lucina in cima all'antenna
    }
    if (lvl >= 2) sp('parabola', px + 12, gy - 16);
    if (lvl >= 13) { sp('pannello-sole', px - 4, gy - 14); sp('pannello-sole', px + 13, gy - 14); }      // secondo blocco: terzo paio di pannelli
    if (lvl >= 17) sp('parabola-sx', px - 1, gy - 22);                                                      // e una seconda parabola
    if (lvl >= 8) {                 // le luci di posizione ai lati della base
      var acc = lampo(t, 2.2);
      r(px, gy - 3, 1, 1, acc ? 'giallo' : 'bruno'); r(px + 15, gy - 3, 1, 1, acc ? 'bruno' : 'giallo');
    }
    if (lvl >= 10 && !faro) {       // la bandierina del Nucleo al massimo
      var onda = lampo(t, 3) ? 0 : 1;
      r(px + 8, y, 3, 1, 'giallo'); r(px + 8, y + 1, 3 - onda, 1, 'arancio');
    }
    if (lvl >= 11) {                // il secondo blocco: una fascia d'oro alla base, che si allarga salendo
      var larga = Math.min(12, 4 + Math.floor((lvl - 11) * 0.9));
      r(px + 8 - Math.floor(larga / 2), gy - 6, larga, 1, 'giallo');
      if (lvl >= 15) r(px + 8 - Math.floor(larga / 2), gy - 8, larga, 1, lampo(t, 1.1) ? 'giallo' : 'arancio');
      if (lvl >= 20 && !faro && !faroInCorso()) sp('stella', px + 6, y - 4);
    }
    if (faro || faroInCorso()) dFaro(px, y, t, faro);
  }

  function pianta(x, y, cresc, colore) {
    if (cresc < 0.12) { r(x, y, 1, 1, 'verde'); return; }
    var h = 1 + Math.floor(cresc * 4);               // da 1 a 5 pixel
    r(x, y - h + 1, 1, h, 'verde');
    if (h >= 2) r(x + 1, y - h + 2, 1, 1, 'verde');
    if (h >= 4) r(x - 1, y - h + 3, 1, 1, 'verde');
    if (cresc >= 1) { r(x, y - h, 1, 1, colore); r(x - 1, y - h + 1, 1, 1, colore); }
  }

  function dCupola(b, px, gy) {
    sp('cupola', px, gy - 16);
    var orti = b.orti || [], n = orti.length;
    for (var i = 0; i < n; i++) {
      var o = orti[i];
      if (!o.c) continue;
      var cr = C.colture[o.c];
      var x = n === 1 ? px + 7 : px + 4 + Math.round(i * 7 / (n - 1));
      pianta(x, gy - 5, Math.min(1, o.t / cr.tempo), cr.colore);
    }
  }

  function dHangar(b, px, gy, t) {
    sp(lampo(t, 1.2) ? 'hangar' : 'hangar-b', px, gy - 16);
    if (!b.nv) return;
    if (b.nv === 2 && (!G.briciolaQui(G.casa()) || fx.naveGiu > 0)) return;      // è in giro per la Cintura (o sta atterrando)
    var nave = S.get('navicella');
    var quanta = b.nv === 2 ? 1 : Z.clamp(b.np / C.navicella.tempo, 0.08, 1);
    var righe = Math.max(1, Math.round(nave.height * quanta));
    var nx = px + 6, ny = gy - 2 - nave.height;
    g.drawImage(fino(nave), 0, (nave.height - righe) * fine, nave.width * fine, righe * fine, nx, ny + nave.height - righe, nave.width, righe);
    if (b.nv === 1) {            // si costruisce dal basso: una scintilla dove si salda
      if (lampo(t, 9)) r(nx + 1 + Math.floor(Z.hash(Math.floor(t * 9), 1, 3) * 6), ny + nave.height - righe, 1, 1, 'giallo');
      tratteggio(nx - 1, ny - 1, nave.width + 2, nave.height + 1, 'ardesia', 0);
    }
  }

  /* il molo: a Casa il razzetto si vede quando è appena arrivato, altrove quando sta caricando */
  function dMolo(a, b, px, gy, t, attivo) {
    sp(lampo(t, 1.4) ? 'molo' : 'molo-b', px, gy - 16);
    if (!attivo) return;
    var fermo = a.id === 'casa' ? fx.razzoCasa > 0 && fx.razzoCasa < 3 : (b.rz && b.rz.f === 'carica' && b.rz.t > 0.6);
    if (fermo) sp('razzetto', px + 8, gy - 11);
  }
  /* la navicella posata su un asteroide lontano */
  function navePosata(a, t) {
    if (a.id === 'casa') return;
    var px = view.ox + C.asteroidi[a.id].colonnaNave * T, gy = view.oy + SU;
    sp('piazzola', px, gy - 3);
    if (G.briciolaQui(a) && fx.naveGiu <= 0) sp('navicella', px + 4, gy - 4 - 13);
  }

  /* una piantina piccola, per le vasche della serra */
  function piantina(x, y, cresc, colore) {
    var h = cresc < 0.2 ? 0 : 1 + Math.floor(cresc * 2);     // da 0 a 3 pixel
    if (h > 0) r(x, y - h + 1, 1, h, 'verde');
    if (h >= 2) r(x + 1, y - h + 2, 1, 1, 'verde');
    if (cresc >= 1) r(x, y - h, 1, 1, colore);
  }

  function dSotto(b, px, py, tg, attiva) {
    var nome = b.t, f = Math.floor(tg * 6) % 2;
    if (b.t === 'fonderia') nome = attiva && b.on ? (f ? 'fonderia-a' : 'fonderia-b') : 'fonderia';
    else if (b.t === 'officina') nome = attiva && b.on && f ? 'officina-b' : 'officina';
    else if (b.t === 'trivella') nome = attiva && b.w > 0 && b.stato === 'ok' && f ? 'trivella-b' : 'trivella';
    else if (b.t === 'laboratorio') nome = attiva && b.w > 0 && b.stato === 'ok' && Math.floor(tg * 2) % 2 ? 'laboratorio-b' : 'laboratorio';
    else if (b.t === 'robot') nome = attiva && Math.floor(tg * 1.5) % 2 ? 'robot-b' : 'robot';
    if (b.t === 'serra' && b.orti && sp('serra', px, py)) {
      for (var i = 0; i < b.orti.length; i++) {
        var o = b.orti[i];
        if (!o.c) continue;
        var cr = C.colture[o.c];
        piantina(px + 3 + Math.floor(i / 2) * 3, py + (i % 2 ? 12 : 7), Math.min(1, o.t / cr.tempo), cr.colore);
      }
      return;
    }
    if (!sp(nome, px, py)) {                 // un edificio che non ha ancora il suo disegno
      r(px + 2, py + 4, 12, 10, 'notte'); r(px + 3, py + 5, 10, 8, 'bianco'); r(px + 3, py + 8, 10, 1, 'arancio');
    }
    if (b.t === 'trivella' && nome === 'trivella-b' && lampo(tg, 12)) r(px + 5 + Math.floor(Z.hash(Math.floor(tg * 12), 2, 5) * 6), py + 12, 1, 1, 'bianco');
  }

  /* le tacche del livello: una lunga vale 5, una corta vale 1 */
  /* La targhetta col livello, nell'angolo in basso a sinistra dell'edificio (x = bordo sinistro, y = riga sotto).
     Blu con le cifre bianche = si può ancora migliorare.
     Verde con le cifre scure = è al livello più alto che il Nucleo permette adesso.
     Ritorna quanto è larga.                                                          */
  function targa(x, y, lvl, alMassimo) {
    var t = String(lvl), w;
    if (fine === 1) {
      w = t.length * 4 + 1;
      r(x, y - 8, w + 1, 8, 'notte');                     // un filo scuro sopra e a destra, per staccarla dal disegno
      r(x, y - 7, w, 7, alMassimo ? 'verde' : 'blu');
      S.scrivi(g, t, x + 1, y - 6, alMassimo ? P.notte : P.bianco, true);
      return w + 1;
    }
    /* Da vicino la targhetta cresce un po' meno del resto (circa il 70%), così non copre mezzo edificio. */
    var m = misuraFini(t), p = m.p, h = m.h + 2 * p, X = x * fine, Y = y * fine;       // un puntino di margine tutto intorno
    w = m.w + 2 * p;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = P.notte; g.fillRect(X, Y - h - p, w + p, h + p);
    g.fillStyle = alMassimo ? P.verde : P.blu; g.fillRect(X, Y - h, w, h);
    cifreFini(t, X + p, Y - h + p, alMassimo ? P.notte : P.bianco, false);
    g.restore();
    return Math.ceil((w + p) / fine);
  }
  /* Le cifre "fini", per quando si guarda da vicino: si scrivono direttamente nei puntini fitti della tela,
     cifre 5x7 al doppio zoom e cifre 3x5 raddoppiate al triplo. Così un numero cresce meno del disegno.
     misuraFini dice quanto è grande la scritta: p = il lato di un puntino della cifra, w e h in puntini della tela. */
  function misuraFini(testo) {
    var grandi = fine === 2, p = grandi ? 1 : 2, lc = grandi ? 5 : 3, ac = grandi ? 7 : 5;
    return { grandi: grandi, p: p, lc: lc, ac: ac, w: (testo.length * (lc + 1) - 1) * p, h: ac * p };
  }
  /* X, Y in puntini della tela (la trasformazione deve essere quella "nuda"); bordo = col bordino scuro */
  function cifreFini(testo, X, Y, colore, bordo) {
    var m = misuraFini(testo), p = m.p, giro, i, gl, ry, rx;
    for (giro = bordo ? 0 : 1; giro < 2; giro++) {
      g.fillStyle = giro ? colore : P.notte;
      for (i = 0; i < testo.length; i++) {
        gl = S.cifra(testo.charAt(i), m.grandi);
        for (ry = 0; gl && ry < m.ac; ry++) for (rx = 0; rx < m.lc; rx++) {
          if (gl[ry].charAt(rx) === '.') continue;
          if (giro) g.fillRect(X + (i * (m.lc + 1) + rx) * p, Y + ry * p, p, p);
          else g.fillRect(X + (i * (m.lc + 1) + rx) * p - p, Y + ry * p - p, 3 * p, 3 * p);
        }
      }
    }
  }

  function edifici(a, t, tg) {
    var liberi = G.liberi(a);
    var gy = view.oy + SU, nuc = G.livelloNucleo();
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i];
      var px = view.ox + b.x * T, py = view.oy + b.y * T;
      if (py > bh + T || py + T < -T * 3) continue;
      var def = C.edifici[b.t];
      var cant = b.cant, nuovo = cant && b.lvl === 0;
      var superficie = b.y === 0;
      var alto = superficie ? (b.t === 'nucleo' ? altezzaNucleo(Math.max(1, b.lvl)) : 16) : 16;
      var y0 = superficie ? gy - alto : py;

      if (nuovo) {                 // spunta dal basso mentre si costruisce
        var quanta = Z.clamp(cant.t / cant.tot, 0, 1);
        var taglio = Math.round(alto * (1 - quanta));
        g.save(); g.beginPath(); g.rect(px - 4, y0 + taglio, T + 8, alto - taglio + 2); g.clip();
      }
      if (superficie) {
        if (b.t === 'nucleo') dNucleo(b, px, gy, t);
        else if (b.t === 'cupola') dCupola(b, px, gy);
        else if (b.t === 'hangar') dHangar(b, px, gy, t);
        else if (b.t === 'molo') dMolo(a, b, px, gy, t, !cant);
        else dSotto(b, px, gy - 16, tg, !cant);
      } else dSotto(b, px, py, tg, !cant);
      if (nuovo) g.restore();

      if (cant) {                  // impalcatura e barra di avanzamento
        tratteggio(px, y0, T, alto, 'giallo', Math.floor(t * 6));
        barra(px + 2, (superficie ? gy : py + T) - 5, T - 4, cant.t / cant.tot, 'giallo');
        continue;
      }
      var largaTarga = b.t !== 'nucleo' ? targa(px, superficie ? gy : py + T, b.lvl, b.lvl >= def.costi.length || G.nucleoPer(b) > nuc) : 0;

      // caschetti: i coloni al lavoro qui (quello giallo che lampeggia = manca qualcuno)
      if (def.lavoratori) {
        var hx = px + 1, hy = y0 + (superficie ? 0 : 1);
        for (var w = 0; w < (b.w || 0); w++) { sp('omino', hx, hy); hx += 4; }
        if (!b.w && liberi > 0 && lampo(t, 2.5)) sp('omino-vuoto', hx, hy);
      }
      // avanzamento delle macchine
      if ((b.t === 'fonderia' || b.t === 'officina') && b.on) {
        var rc = C.ricette[b.t].filter(function (x) { return x.id === b.rid; })[0] || C.ricette[b.t][0];
        var lungaB = 14 - largaTarga - 1, n = Math.round(lungaB * Z.clamp(b.p / rc.tempo, 0, 1));      // la barretta parte dopo la targhetta
        r(px + largaTarga + 1, py + T - 2, lungaB, 1, 'notte');
        if (n > 0) r(px + largaTarga + 1, py + T - 2, n, 1, 'arancio');
      }
      // segnali
      if (b.orti && !b.w && G.ortiPronti(b) > 0) {
        var salto = [0, 1, 2, 1][Math.floor(t * 5) % 4];
        im(S.contorno('i-cibo'), px + 3, (superficie ? y0 - 9 : y0 - 4) - salto);
      }
      if (b.t === 'hangar' && b.nv === 1) barra(px + 2, gy + 3, T - 4, b.np / C.navicella.tempo, 'cielo');
      if ((b.stato === 'manca' || b.stato === 'piena' || b.stato === 'ghiaccio') && b.w > 0 && lampo(t, 2)) sp('avviso', px + 10, y0 + 1);
    }
  }

  /* ------------------------------------------------------------
     CODA DI SCAVO + ROBOT BRICIOLA
     ------------------------------------------------------------ */
  function coda(a, t) {
    var visti = {};
    for (var i = 0; i < a.coda.length; i++) {
      var it = a.coda[i];
      var px = view.ox + it.x * T, py = view.oy + it.y * T;
      var chiave = it.x + ',' + it.y;
      if (it.k === 'scava') tratteggio(px, py, T, T, 'giallo', Math.floor(t * 8));
      if (i === 0) {
        var quanto = Math.min(1, it.p / G.tempoLavoro(a, it));
        if (it.k === 'scava' && quanto > 0.08) sp(quanto < 0.4 ? 'crepa-1' : (quanto < 0.72 ? 'crepa-2' : 'crepa-3'), px, py);
        barra(px + 2, py + T - 5, T - 4, quanto, 'giallo');
      } else if (!visti[chiave]) {
        S.scrivi(g, String(i + 1), px + T - 5, py + 2, P.giallo);
      }
      visti[chiave] = true;
    }
  }

  function robot(a, dt, t) {
    var bot = fx.bot;
    if (!G.briciolaQui(a) || fx.naveGiu > 0) { fx.botDove = null; return; }      // è su un altro asteroide, o in volo
    var cfg = C.asteroidi[a.id];
    var n = cfg.colonnaNucleo != null ? cfg.colonnaNucleo : cfg.colonnaNave;
    var lavora = a.coda.length > 0 && !(a.id !== 'casa' && G.stivaPiena());
    var tx, ty;
    if (lavora) { tx = a.coda[0].x * T - 3; ty = a.coda[0].y * T - 6; }
    else { tx = (n + 1) * T + 3; ty = SU - 17 + Math.round(Math.sin(t * 1.8)); }
    if (fx.botDove !== a.id) { fx.botDove = a.id; bot.x = (n + 1) * T + 3; bot.y = SU - 17; }      // appena arrivata: parte da accanto alla navicella
    var kk = Math.min(1, dt * 9);
    bot.x += (tx - bot.x) * kk; bot.y += (ty - bot.y) * kk;
    var arrivato = Math.abs(tx - bot.x) + Math.abs(ty - bot.y) < 2;
    var attivo = lavora && arrivato && !Z.state.pausa;
    var x = view.ox + Math.round(bot.x) + (attivo && lampo(t, 18) ? 1 : 0);
    var y = view.oy + Math.round(bot.y);
    sp(lampo(t, 10) ? 'briciola-fiamma-a' : 'briciola-fiamma-b', x + 1, y + 10);
    sp(attivo && lampo(t, 14) ? 'briciola-punta-b' : 'briciola-punta-a', x + 8, y + 8);
    sp('briciola', x, y);
    // gli occhi: ogni tanto li strizza
    var chiusi = Math.sin(t * 0.9) > 0.985;
    r(x + 3, y + (chiusi ? 6 : 5), 1, chiusi ? 1 : 2, 'cielo');
    r(x + 6, y + (chiusi ? 6 : 5), 1, chiusi ? 1 : 2, 'cielo');
    if (attivo && Math.random() < dt * 26) {
      fx.scintille.push({ x: bot.x + 11, y: bot.y + 11, vx: (Math.random() - 0.3) * 40, vy: (Math.random() - 0.7) * 40, vita: 0.2 + Math.random() * 0.2 });
    }
  }

  function selezione(a, t) {
    var sel = Z.UI && Z.UI.selezione ? Z.UI.selezione() : null;
    if (view.hover && !view.trascina) {
      var hc = W.cella(a, view.hover.x, view.hover.y);
      if (hc && hc.st !== W.NASCOSTA && !(sel && sel.x === view.hover.x && sel.y === view.hover.y)) {
        angoli(view.ox + view.hover.x * T, view.oy + view.hover.y * T, T, T, 'bianco', 3);
      }
    }
    if (!sel) return;
    var px = view.ox + sel.x * T, py = view.oy + sel.y * T, h = T;
    var b = W.edificioIn(a, sel.x, sel.y);
    if (b && b.t === 'nucleo') { h = altezzaNucleo(Math.max(1, b.lvl)) + 2; py = view.oy + SU - h + 1; }
    var fuori = lampo(t, 3) ? 1 : 0;
    angoli(px - 1 - fuori, py - 1 - fuori, T + 2 + fuori * 2, h + 2 + fuori * 2, 'giallo', 5);
  }

  function effetti(dt) {
    var i, p;
    for (i = fx.briciole.length - 1; i >= 0; i--) {
      p = fx.briciole[i];
      p.vita -= dt; if (p.vita <= 0) { fx.briciole.splice(i, 1); continue; }
      p.vy += 130 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      r(view.ox + Math.round(p.x), view.oy + Math.round(p.y), p.s, p.s, p.col);
    }
    for (i = fx.scintille.length - 1; i >= 0; i--) {
      p = fx.scintille[i];
      p.vita -= dt; if (p.vita <= 0) { fx.scintille.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      r(view.ox + Math.round(p.x), view.oy + Math.round(p.y), 1, 1, p.vita > 0.15 ? 'bianco' : 'giallo');
    }
    if (fx.naveGiu > 0) fx.naveGiu -= dt;
    if (fx.razzoCasa > 0) fx.razzoCasa -= dt;
    for (i = fx.voli.length - 1; i >= 0; i--) {
      p = fx.voli[i];
      p.vita -= dt; if (p.vita <= 0) { fx.voli.splice(i, 1); continue; }
      p.y += p.vy * dt;
      var vx = view.ox + Math.round(p.x), vy = view.oy + Math.round(p.y), sv = S.get(p.sp);
      sp(p.sp, vx, vy);
      sp(p.fiamma + (lampo(fx.t, 12) ? '-a' : '-b'), vx + (sv.width > 6 ? 1 : 1), vy + sv.height);
    }
    for (i = fx.numerini.length - 1; i >= 0; i--) {
      p = fx.numerini[i];
      p.vita -= dt; if (p.vita <= 0) { fx.numerini.splice(i, 1); continue; }
      p.y -= dt * 7;
      if (p.vita < 0.25 && lampo(p.vita, 16)) continue;        // prima di sparire lampeggia
      var x = view.ox + Math.round(p.x), y = view.oy + Math.round(p.y);
      var ic = S.contorno('i-' + p.ris);
      if (ic) im(ic, x - 1, y - 1);
      var quanti = '+' + Math.max(1, Math.round(p.n));                                 // mai numeri con la virgola
      if (fine === 1) S.scrivi(g, quanti, x + 10, y + 2, P.bianco);
      else {                                                                           // da vicino: cifre fini, a metà altezza dell'icona
        var mf = misuraFini(quanti);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        cifreFini(quanti, (x + 10) * fine, y * fine + Math.round((8 * fine - mf.h) / 2), P.bianco, true);
        g.restore();
      }
    }
  }

  /* ------------------------------------------------------------
     LA MAPPA DELLA CINTURA (si disegna dentro la finestra della Mappa)
     ------------------------------------------------------------ */
  var MW = 132, MH = 64;           // misure della mappa, in pixel disegnati
  var fondoMappa = null;
  function puntoMappa(id) {
    var m = C.asteroidi[id].mappa || { x: 0.5, y: 0.5 };
    return { x: Math.round(m.x * MW), y: Math.round(m.y * MH) };
  }
  R.mappa = function (tela) {
    if (!tela) return;
    if (tela.width !== MW || tela.height !== MH) { tela.width = MW; tela.height = MH; }
    var c = tela.getContext('2d'), st = Z.state, i, x, y, id;
    c.imageSmoothingEnabled = false;
    if (!fondoMappa) {                     // il cielo, il sole Zars e la scia della Cintura: una volta sola
      fondoMappa = document.createElement('canvas');
      fondoMappa.width = MW; fondoMappa.height = MH;
      var f = fondoMappa.getContext('2d'), rnd = Z.rng(515);
      q(f, 0, 0, MW, MH, 'notte');
      for (i = 0; i < 70; i++) q(f, Math.floor(rnd() * MW), Math.floor(rnd() * MH), 1, 1, rnd() < 0.7 ? 'ardesia' : 'grigio');
      // il sole, mezzo fuori a sinistra
      var sr = 15;
      for (y = -sr; y <= sr; y++) for (x = -sr; x <= sr; x++) {
        var dd = x * x + y * y;
        if (dd > sr * sr) continue;
        q(f, x - 4, MH / 2 + y, 1, 1, dd > (sr - 2) * (sr - 2) ? 'arancio' : (dd > (sr - 5) * (sr - 5) ? 'giallo' : 'bianco'));
      }
      // la Cintura: un arco di sassolini
      for (i = 0; i < 260; i++) {
        var u = rnd(), sp2 = (rnd() - 0.5) * 20;
        x = Math.round(22 + u * (MW - 24));
        y = Math.round(MH * 0.52 + Math.sin(u * 3.1 + 0.4) * -7 + sp2 * (0.5 + rnd() * 0.5));
        q(f, x, y, rnd() < 0.2 ? 2 : 1, 1, rnd() < 0.6 ? 'ombra' : 'ardesia');
      }
    }
    c.drawImage(fondoMappa, 0, 0);
    var casa = puntoMappa('casa');
    // le rotte dei razzetti: una riga a puntini e un puntino che viaggia
    for (id in st.asteroidi) {
      var m = id !== 'casa' ? G.trova(st.asteroidi[id], 'molo') : null;
      if (!m || m.lvl < 1) continue;
      var pa = puntoMappa(id);
      for (i = 0; i <= 12; i++) if (i % 2 === 0) q(c, Math.round(casa.x + (pa.x - casa.x) * i / 12), Math.round(casa.y + (pa.y - casa.y) * i / 12), 1, 1, 'ardesia');
      if (m.rz && m.rz.f !== 'carica') {
        var av = Z.clamp(m.rz.t / G.tempoRazzo(st.asteroidi[id]), 0, 1);
        if (m.rz.f === 'andata') av = 1 - av;
        q(c, Math.round(casa.x + (pa.x - casa.x) * av), Math.round(casa.y + (pa.y - casa.y) * av) - 1, 2, 2, 'bianco');
      }
    }
    // gli asteroidi
    for (id in C.asteroidi) {
      var p = puntoMappa(id);
      var noto = !!st.asteroidi[id] || G.raggiungibile(id).ok;
      var s = S.get(noto ? 'm-' + id : 'm-ignoto') || S.get('m-ignoto');
      c.drawImage(s, p.x - Math.floor(s.width / 2), p.y - Math.floor(s.height / 2));
      if (id === 'casa' && st.fine != null) {          // il Faro acceso: una lucina che gira sopra Casa
        var gf = Math.floor(fx.t / 0.8) % 4;
        q(c, p.x, p.y - 6, 1, 2, gf === 3 ? 'ardesia' : 'giallo');
        if (gf === 0) q(c, p.x - 4, p.y - 6, 3, 1, 'giallo');
        else if (gf === 2) q(c, p.x + 2, p.y - 6, 3, 1, 'giallo');
        else if (gf === 1) { q(c, p.x - 1, p.y - 6, 3, 1, 'bianco'); q(c, p.x, p.y - 7, 1, 1, 'bianco'); }
      }
      if (id === st.qui) {                 // quello che stai guardando: quattro angolini gialli
        var w2 = s.width + 4, h2 = s.height + 4, x0 = p.x - Math.floor(w2 / 2), y0 = p.y - Math.floor(h2 / 2);
        [[0, 0], [w2 - 2, 0], [0, h2 - 1], [w2 - 2, h2 - 1]].forEach(function (k2) { q(c, x0 + k2[0], y0 + k2[1], 2, 1, 'giallo'); });
        [[0, 0], [w2 - 1, 0], [0, h2 - 2], [w2 - 1, h2 - 2]].forEach(function (k2) { q(c, x0 + k2[0], y0 + k2[1], 1, 2, 'giallo'); });
      }
    }
    // la navicella: accanto all'asteroide dove sta, o lungo la strada se è in volo
    if (st.nave) {
      var v = st.volo, nv = S.get('m-nave'), nx, ny;
      if (v.verso) {
        var da = puntoMappa(v.da || 'casa'), al = puntoMappa(v.verso), tt = Z.clamp(v.t / Math.max(0.1, v.tot), 0, 1);
        for (i = 0; i <= 10; i++) q(c, Math.round(da.x + (al.x - da.x) * i / 10), Math.round(da.y + (al.y - da.y) * i / 10), 1, 1, 'giallo');
        nx = da.x + (al.x - da.x) * tt; ny = da.y + (al.y - da.y) * tt - 3;
        if (lampo(fx.t, 8)) q(c, Math.round(nx), Math.round(ny) + 3, 1, 1, 'arancio');
      } else {
        var qui = puntoMappa(v.dove);
        nx = qui.x + 7; ny = qui.y - 6;
      }
      c.drawImage(nv, Math.round(nx) - 2, Math.round(ny) - 2);
    }
  };
  R.MAPPA = { w: MW, h: MH };

  /* ------------------------------------------------------------
     UN FOTOGRAMMA
     ------------------------------------------------------------ */
  /* Lo sfocato della schermata iniziale, fatto dentro al disegno: la scena viene rimpicciolita e poi
     ringrandita ammorbidendo. Niente filtri del browser: su iPad, insieme ad altri filtri, lasciavano vedere
     le giunture dei riquadri in cui Safari spezza lo schermo.                                              */
  var molle = null;
  function sfocato() {
    // una tela grande quanto il disegno "normale" (un puntino per ogni pixel del disegno): rimpicciolire e
    // ringrandire ammorbidendo sfuma di circa un puntino, come il vecchio filtro
    var w = Math.max(2, bw), h = Math.max(2, bh);
    if (!molle) molle = document.createElement('canvas');
    if (molle.width !== w || molle.height !== h) { molle.width = w; molle.height = h; }
    var m = molle.getContext('2d');
    m.imageSmoothingEnabled = true; m.imageSmoothingQuality = 'high';
    m.drawImage(buf, 0, 0, buf.width, buf.height, 0, 0, w, h);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(molle, 0, 0, w, h, 0, 0, bw * k, bh * k);
  }

  R.draw = function (dt) {
    if (!ctx) return;
    fx.t += dt;
    var a = G.A();
    camera(a, dt);
    var chiave = bw + 'x' + bh + ':' + Math.round(view.top) + ':' + view.riservaLato;
    if (chiave !== sfondoChiave) faiSfondo(chiave);
    g.setTransform(fine, 0, 0, fine, 0, 0);       // tutto si disegna in pixel "di disegno"; da vicino la tela è più fitta
    g.imageSmoothingEnabled = false;
    cielo(dt);
    var tg = Z.state.tempo;       // il tempo di gioco: le macchine si fermano in pausa
    asteroide(a, fx.t);
    navePosata(a, fx.t);
    edifici(a, fx.t, tg);
    coda(a, fx.t);
    selezione(a, fx.t);
    robot(a, dt, fx.t);
    effetti(dt);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (Z.inTitolo) { sfocato(); return; }           // dietro alla schermata iniziale la scena è sfocata apposta
    // ingrandisce la tela piccola su quella vera, senza sfocare
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(buf, 0, 0, bw * k, bh * k);       // k / fine è un numero intero: niente sfocature
  };

})(window.ZARS = window.ZARS || {});
