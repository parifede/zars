/* ZARS — robot di prova (non fa parte del gioco).
   Gioca una partita intera da solo, senza grafica, per controllare che
   tutti gli obiettivi si possano finire e quanto tempo ci vuole.
   Uso:  node tools/bot.js                                              */
'use strict';
global.window = global;
['config', 'util', 'world', 'state', 'game'].forEach(function (f) { require('../js/' + f + '.js'); });

var Z = global.ZARS, G = Z.Game, W = Z.World, C = Z.CONFIG;
Z.state = Z.State.nuovo();

var GREZZE = { regolite: 1, ghiaccio: 1, ferroGrezzo: 1, rameGrezzo: 1, silicio: 1, zarsite: 1 };
var riserva = {};

function mmss(s) { var m = Math.floor(s / 60); s = Math.floor(s % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
function edifici(a, t) { return a.edifici.filter(function (b) { return b.t === t; }); }
function codaPiena(a) { return a.coda.length >= G.trapano().coda; }

function celle(a, filtro) {
  var l = [];
  for (var y = 1; y < a.h; y++) for (var x = 0; x < a.w; x++) {
    var c = W.cella(a, x, y);
    if (c && filtro(c, x, y)) l.push({ x: x, y: y, c: c });
  }
  return l;
}
function scavabile(a, c, x, y) {
  return c.st === W.VISIBILE && W.strato(a, y).durezza <= G.trapano().potenza && W.inCoda(a, x, y) < 0;
}

function ottieni(a, ris) {
  if (ris === 'cibo') { if (!edifici(a, 'cupola').length) vuoleEdificio(a, 'cupola'); return; }
  if (GREZZE[ris]) {
    if (codaPiena(a)) return;
    var tasche = celle(a, function (c, x, y) { return c.c === ris && scavabile(a, c, x, y); });
    if (tasche.length) { G.scava(tasche[0].x, tasche[0].y); return; }
    var filoni = celle(a, function (c, x, y) { return c.st === W.APERTA && c.v === ris && !W.edificioIn(a, x, y); });
    if (filoni.length && a.coda.filter(function (i) { return i.k === 'estrai'; }).length < 2) G.scava(filoni[0].x, filoni[0].y);
    return;
  }
  var tipo = ris === 'componenti' ? 'officina' : 'fonderia';
  var m = edifici(a, tipo).filter(function (b) { return b.lvl > 0; })[0];
  if (!m) { vuoleEdificio(a, tipo); return; }
  if (m.vuole && m.vuole !== ris && (a.ris[m.vuole] || 0) < (riserva[m.vuole] || 0)) return;   // sta già facendo altro
  m.vuole = ris;
  if (tipo === 'officina') m.lim = Math.max(10, (riserva[ris] || 0));
  G.scegliRicetta(m, ris);
  var r = G.ricetta(m);
  if (!G.ha(a, r.da)) { for (var k in r.da) if ((a.ris[k] || 0) < r.da[k]) ottieni(a, k); return; }
  if (!m.w && !m.on && !m.q && !m.cant) G.avvia(m);
}

function serve(a, costo) {
  riserva = costo;
  if (G.ha(a, costo)) return true;
  G.manca(a, costo).forEach(function (m) { ottieni(a, m.ris); });
  return false;
}

function posto(a, tipo) {
  var def = C.edifici[tipo];
  if (def.dove === 'superficie') {
    var ordine = [3, 5, 2, 6, 1, 7, 0, 8];
    for (var i = 0; i < ordine.length; i++) if (G.postoAdatto(a, tipo, ordine[i], 0)) return { x: ordine[i], y: 0 };
    return null;
  }
  var l = celle(a, function (c, x, y) { return G.postoAdatto(a, tipo, x, y); });
  return l[0] || null;
}

function vuoleEdificio(a, tipo) {
  if (G.conta(a, tipo) >= G.massimo(tipo)) return false;
  var p = posto(a, tipo);
  if (!p) return false;
  if (serve(a, C.edifici[tipo].costi[0])) return G.costruisci(tipo, p.x, p.y).ok;
  return false;
}
function vuoleMigliorare(a, b) {
  if (!b || b.cant) return false;
  var p = G.prossimoLivello(b);
  if (!p) return false;
  if (serve(a, p.costo)) return G.migliora(b).ok;
  return false;
}

/* compra una cosa "in più" solo se non tocca quello che serve all'obiettivo */
function avanza(a, costo) {
  for (var r in costo) if ((a.ris[r] || 0) - costo[r] < (riserva[r] || 0)) return false;
  return true;
}

function extra(a) {
  // trivelle su tutti i filoni scoperti
  celle(a, function (c, x, y) { return c.st === W.APERTA && c.v && !W.edificioIn(a, x, y); }).forEach(function (f) {
    if (G.conta(a, 'trivella') < G.massimo('trivella') && avanza(a, C.edifici.trivella.costi[0])) G.costruisci('trivella', f.x, f.y);
  });
  // più letti se mancano braccia
  var vogliono = a.edifici.filter(function (b) { return C.edifici[b.t].lavoratori && b.lvl > 0 && !b.w; }).length;
  if (vogliono > G.liberi(a) && a.pop >= G.letti(a)) {
    var p = posto(a, 'alloggio');
    if (G.conta(a, 'alloggio') < G.massimo('alloggio') && p && avanza(a, C.edifici.alloggio.costi[0])) G.costruisci('alloggio', p.x, p.y);
    else edifici(a, 'alloggio').forEach(function (b) {
      var pr = G.prossimoLivello(b);
      if (!b.cant && pr && b.lvl < G.livelloNucleo() && avanza(a, pr.costo)) G.migliora(b);
    });
  }
  // più cupole se il cibo scarseggia
  if ((a.ris.cibo || 0) < a.pop * 3) {
    var pc = posto(a, 'cupola');
    if (G.conta(a, 'cupola') < G.massimo('cupola') && pc && avanza(a, C.edifici.cupola.costi[0])) G.costruisci('cupola', pc.x, 0);
  }
  // magazzino appena si può
  var pm = posto(a, 'magazzino');
  if (G.conta(a, 'magazzino') < G.massimo('magazzino') && pm && avanza(a, C.edifici.magazzino.costi[0])) G.costruisci('magazzino', pm.x, pm.y);
  // patate quando c'è ghiaccio
  edifici(a, 'cupola').forEach(function (b) {
    if (b.lvl > 0) G.scegliColtura(b, (a.ris.ghiaccio || 0) > 6 && G.livelloNucleo() >= 2 ? 'patata' : 'alga');
  });
}

/* cose che un giocatore attento sistema prima di andare avanti.
   Ritorna true se sta lavorando a una di queste. */
function infrastruttura(a) {
  if (G.livelloNucleo() < 2) return false;
  var vogliono = a.edifici.filter(function (b) { return C.edifici[b.t].lavoratori && b.lvl > 0 && !b.w; }).length;
  if (vogliono > G.liberi(a) + (G.letti(a) - a.pop)) {
    if (G.conta(a, 'alloggio') < G.massimo('alloggio') && posto(a, 'alloggio')) { vuoleEdificio(a, 'alloggio'); return true; }
    var al = edifici(a, 'alloggio').filter(function (b) { return !b.cant && b.lvl < G.livelloNucleo() && G.prossimoLivello(b); })[0];
    if (al) { vuoleMigliorare(a, al); return true; }
  }
  if ((a.ris.cibo || 0) < a.pop * 2 && G.conta(a, 'cupola') < G.massimo('cupola')) { vuoleEdificio(a, 'cupola'); return true; }
  var f = celle(a, function (c, x, y) { return c.st === W.APERTA && c.v && !W.edificioIn(a, x, y); })[0];
  if (f && G.conta(a, 'trivella') < G.massimo('trivella')) {
    if (serve(a, C.edifici.trivella.costi[0])) G.costruisci('trivella', f.x, f.y);
    return true;
  }
  return false;
}

function riempiCoda(a) {
  var l = celle(a, function (c, x, y) { return scavabile(a, c, x, y); });
  l.sort(function (p, q) { return (p.c.c ? 0 : 1) - (q.c.c ? 0 : 1) || p.y - q.y; });
  for (var i = 0; i < l.length && a.coda.length < G.trapano().coda - 1; i++) G.scava(l[i].x, l[i].y);
}

function obiettivo(a, m) {
  var st = Z.state, b;
  switch (m.tipo) {
    case 'edificio':
      if (m.livello) {
        b = edifici(a, m.edificio).sort(function (p, q) { return q.lvl - p.lvl; })[0];
        if (!b) vuoleEdificio(a, m.edificio); else vuoleMigliorare(a, b);
      } else if (!edifici(a, m.edificio).length) vuoleEdificio(a, m.edificio);
      break;
    case 'totale': ottieni(a, m.ris); break;
    case 'coloni':
      if (G.letti(a) < m.n) {
        if (!vuoleEdificio(a, 'alloggio')) vuoleMigliorare(a, edifici(a, 'alloggio')[0]);
      }
      break;
    case 'trapano': if (serve(a, C.trapani[st.trapano + 1].costo)) G.miglioraTrapano(); break;
    case 'nucleo': vuoleMigliorare(a, G.trova(a, 'nucleo')); break;
    case 'nave':
      b = G.trova(a, 'hangar');
      if (b && !b.cant && !b.nv && serve(a, C.navicella.costo)) G.costruisciNave(b);
      break;
  }
}

function agisci() {
  var a = G.casa();
  var info = G.missione();
  if (info && info.fatto) {
    console.log(mmss(Z.state.tempo).padStart(6) + '  ✔ ' + (info.indice + 1) + '. ' + info.m.titolo +
      '   [coloni ' + a.pop + ', scavate ' + Z.state.stat.scavate + ']');
    G.ritira();
    info = G.missione();
  }
  if (!info) return false;
  edifici(a, 'cupola').forEach(function (b) { if (!b.cant && !b.w && G.ortiPronti(b)) G.raccogli(b); });
  ['cupola', 'trivella', 'fonderia', 'officina'].forEach(function (t) {
    edifici(a, t).forEach(function (b) { if (b.lvl > 0 && !b.w && G.liberi(a) > 0) G.assegna(b, true); });
  });
  riserva = {};
  if (!infrastruttura(a)) obiettivo(a, info.m);
  extra(a);
  riempiCoda(a);
  return true;
}

/* controllo: nessun costo deve superare lo spazio disponibile a quel livello */
(function controllaCapienze() {
  for (var l = 2; l < C.nucleo.length; l++) {
    var cap = C.nucleo[l - 1].capienza;
    for (var r in C.nucleo[l].costo) {
      if (C.nucleo[l].costo[r] > cap) console.log('ATTENZIONE: Nucleo ' + l + ' chiede ' + C.nucleo[l].costo[r] + ' ' + r + ' ma lo spazio è ' + cap);
    }
  }
})();

var passo = 0.1, limite = 4 * 3600, prossima = 0, vivo = true;
while (vivo && Z.state.tempo < limite) {
  G.tick(passo);
  if (Z.state.tempo >= prossima) { prossima = Z.state.tempo + 0.5; vivo = agisci(); }
}
var a = G.casa();
console.log(vivo ? '\nNON FINITA dopo ' + mmss(Z.state.tempo) + ' — ferma su: ' + G.missione().m.titolo
                 : '\nPartita finita in ' + mmss(Z.state.tempo) + ' (a velocità ×1, giocando senza pause)');
console.log('Risorse:', JSON.stringify(a.ris));
console.log('Edifici:', a.edifici.map(function (b) { return b.t + b.lvl; }).join(' '));
