/* ZARS — giocatore automatico (non fa parte del gioco).
   Gioca una partita intera da solo, senza grafica, per controllare che:
   - tutti gli obiettivi si possano finire,
   - quanto tempo ci vuole (a velocità ×1, senza mai fermarsi),
   - non ci siano attese lunghe tra un acquisto e l'altro.

   Uso:  node tools/bot.js            -> elenco degli obiettivi con i tempi
         node tools/bot.js --acquisti -> stampa anche ogni acquisto
         node tools/bot.js --breve --json -> solo il riassunto, più una riga "JSON {...}"
                                             comoda per confrontare una modifica con l'altra
   In fondo dice anche quanto tempo ogni risorsa è rimasta "ammucchiata"
   (magazzino pieno per più dell'80%): se un grezzo sta lì fermo, la catena è sbilanciata.
   Per i rapporti trivelle/fonderie c'è  node tools/rapporti.js
   ZARS_BOT_OGNI=0.3 (o 0.4, 0.7, 1.0) cambia ogni quanti secondi decide: serve a vedere se durata e attese
   reggono anche con un giocatore un po' diverso (la durata balla di 20-40 minuti).
   Dalla 0.13 gioca anche la Cintura: manda la navicella a scavare gli asteroidi vicini,
   costruisce i moli, manda i lavoratori in trasferta e mette le trivelle sui filoni lontani.
   Dalla 1.2 sa giocare in dieci stili (--stile=completista, corridore, ...): vedi STILI qui sotto e tools/stili.js.
   Un giocatore vero ci mette più o meno il doppio.                        */
'use strict';
global.window = global;
['config', 'util', 'world', 'state', 'game'].forEach(function (f) { require('../js/' + f + '.js'); });

var Z = global.ZARS, G = Z.Game, W = Z.World, C = Z.CONFIG;
Z.state = Z.State.nuovo();

var MOSTRA_ACQUISTI = process.argv.indexOf('--acquisti') >= 0;
var BREVE = process.argv.indexOf('--breve') >= 0;

/* GLI STILI DI GIOCO: lo stesso giocatore automatico, ma con abitudini diverse. Servono a vedere se il gioco
   regge con persone che giocano in modi diversi, e dove qualcosa è inutile o manca sempre.
   Uso: node tools/bot.js --stile=completista     (tutti insieme, in tabella: node tools/stili.js)        */
var STILI = {
  normale:        { desc: 'compra quello che serve e, quando avanza qualcosa, migliora un po\' tutto' },
  completista:    { desc: 'prima di ogni livello del Nucleo porta tutto al massimo', primaTutto: true },
  corridore:      { desc: 'corre agli obiettivi: compra altro solo quando resta fermo più di due minuti', senzaExtra: true },
  pochiColoni:    { desc: 'aggiunge letti solo quando un edificio resta senza nessuno', pochiColoni: true },
  tantiColoni:    { desc: 'vuole sempre più coloni: letti prima di tutto', tantiColoni: true },
  senzaRicerche:  { desc: 'fa ricerca solo quando un obiettivo lo chiede', senzaRicerche: true },
  ciboTrascurato: { desc: 'migliora cupole e serre solo quando i coloni hanno fame o manca il cibo per un acquisto', ciboPigro: true },
  soloTrivelle:   { desc: 'di suo migliora solo le Trivelle; il resto solo quando resta fermo più di due minuti', soloExtra: ['trivella'] },
  soloMacchine:   { desc: 'di suo migliora solo Fonderie e Officine; il resto solo quando resta fermo più di due minuti', soloExtra: ['fonderia', 'officina'] },
  lento:          { desc: 'decide una volta ogni 5 secondi (uno che gioca distratto)', ogni: 5 }
};
if (process.argv.indexOf('--stili') >= 0) { console.log(JSON.stringify(STILI)); process.exit(0); }
var nomeStile = (process.argv.filter(function (x) { return x.indexOf('--stile=') === 0; })[0] || '').slice(8) || process.env.ZARS_STILE || 'normale';
var STILE = STILI[nomeStile];
if (!STILE) { console.log('Stile sconosciuto: ' + nomeStile + '. Ci sono: ' + Object.keys(STILI).join(', ')); process.exit(2); }
/* a questo stile interessa comprare o migliorare, di sua iniziativa, un edificio di questo tipo? */
/* chi ha un'idea fissa, quando resta fermo più di due minuti senza comprare niente, guarda anche il resto (come farebbe una persona) */
function siArrende() { return Z.state.tempo - ultimoAcquisto > 120; }
function gliInteressa(t) {
  if (t === 'alloggio' && !STILE.tantiColoni) {      // chi ha già lavoratori fermi non fa altri letti
    var casa = G.casa();
    if (G.liberi(casa) > Math.max(2, G.braccia(casa) * 0.08)) return false;
  }
  if (STILE.soloExtra && !siArrende()) return STILE.soloExtra.indexOf(t) >= 0;
  if (STILE.pochiColoni && t === 'alloggio') return false;
  if (STILE.ciboPigro && (t === 'cupola' || t === 'serra')) return false;
  return true;
}

/* Per fare esperimenti senza toccare config.js:
   ZARS_SCALA="1,1,1,1,1.5,2,2.5,3,3.5,4" moltiplica costi e spazio di ogni livello. */
(function scala() {
  if (!process.env.ZARS_SCALA) return;
  var k = process.env.ZARS_SCALA.split(',').map(Number);
  function per(costo, f) { for (var r in costo) costo[r] = Math.round(costo[r] * f); }
  var kn = process.env.ZARS_SCALA_NUCLEO ? process.env.ZARS_SCALA_NUCLEO.split(',').map(Number) : k;
  for (var l = 2; l < C.nucleo.length; l++) { per(C.nucleo[l].costo, kn[l - 1]); C.nucleo[l].capienza = Math.round(C.nucleo[l].capienza * k[l - 1]); }
  for (var t in C.edifici) {
    var d = C.edifici[t];
    if (!d.costi) continue;
    var sb = Math.max(1, G.sbloccoA(t));
    d.costi.forEach(function (c, i) { per(c, k[Math.max(sb, i + 1) - 1]); });
    if (t === 'magazzino') d.capienza = d.capienza.map(function (v, i) { return Math.round(v * k[i]); });
  }
  if (!process.env.ZARS_SCALA_SENZA_RICERCHE) for (var id in C.ricerche) C.ricerche[id].costi.forEach(function (c, i) { per(c, k[C.laboratorioPerLivello[i] + 3] || k[9]); });
  C.trapani.forEach(function (tr) { if (tr && tr.nucleo) per(tr.costo, k[tr.nucleo - 1]); });
})();
var GREZZE = { regolite: 1, ghiaccio: 1, ferroGrezzo: 1, rameGrezzo: 1, silicio: 1, titanioGrezzo: 1, zarsite: 1, aurite: 1, tizzonite: 1 };
var MACCHINA = {};            // risorsa lavorata -> tipo di macchina che la fa
for (var tipoM in C.ricette) C.ricette[tipoM].forEach(function (r) { for (var k in r.a) MACCHINA[k] = tipoM; });

var riserva = {};             // quello che sto mettendo da parte per l'acquisto principale
var riservaPrima = {};        // la riserva del giro prima
var cosaAspetto = '';
var acquisti = [];            // { t, cosa }
var livelli = {};             // livello del Nucleo -> quando ci sono arrivato
var cibo = {};                // livello del Nucleo -> com'era messo il cibo in quel momento
var secondiFame = 0;          // quanto tempo i coloni sono rimasti senza cibo
var fameAl = {};              // lo stesso, diviso per livello del Nucleo
var pieno = {}, vista = {};   // per ogni risorsa: secondi passati al tetto del magazzino, e secondi da quando esiste
var pieno1 = {}, vista1 = {}; // lo stesso, ma solo nel primo blocco (fino al Nucleo 10)
var fermiSomma = 0, fermiN = 0;          // lavoratori senza lavoro a Casa: somma delle frazioni, e quante volte ho guardato
var ciboSomma = 0, ciboN = 0;            // quanto cibo si produce rispetto a quanto se ne mangia
var manca = {}, mancaN = 0;              // per ogni risorsa: quante volte era finita e una macchina la aspettava
var alNucleo = {};                       // com'era la colonia quando è arrivata a un certo Nucleo
var tappi = {}, tappiN = 0;              // la risorsa che fa aspettare di più l'acquisto in corso: quante volte è stata lei

/* quanto entra al secondo di ogni risorsa (media dell'ultimo minuto) */
var campioni = [], entrate = {};
function misuraEntrate() {
  var st = Z.state;
  campioni.push({ t: st.tempo, tot: JSON.parse(JSON.stringify(st.tot)) });
  while (campioni.length > 1 && st.tempo - campioni[0].t > 60) campioni.shift();
  var primo = campioni[0], dt = Math.max(1, st.tempo - primo.t);
  entrate = {};
  for (var r in st.tot) entrate[r] = (st.tot[r] - (primo.tot[r] || 0)) / dt;
}
/* tra quanti secondi avrò tutto quello che ho messo da parte? (il "tappo") */
function attesa(a) {
  var peggio = 0;
  for (var r in riserva) {
    var manca = riserva[r] - (a.ris[r] || 0);
    if (manca > 0) peggio = Math.max(peggio, manca / Math.max(entrate[r] || 0, 0.02));
  }
  return peggio;
}

function mmss(s) {
  var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); s = Math.floor(s % 60);
  return (h ? h + 'h' + (m < 10 ? '0' : '') : '') + m + ':' + (s < 10 ? '0' : '') + s;
}
function segna(cosa) {
  acquisti.push({ t: Z.state.tempo, cosa: cosa });
  if (MOSTRA_ACQUISTI) console.log(mmss(Z.state.tempo).padStart(8) + '      + ' + cosa);
}
function edifici(a, t) { return a.edifici.filter(function (b) { return b.t === t; }); }
function pronti(a, t) { return a.edifici.filter(function (b) { return b.t === t && b.lvl > 0; }); }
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
function filoniLiberi(a) {
  return celle(a, function (c, x, y) { return c.st === W.APERTA && c.v && !W.edificioIn(a, x, y); });
}
function haTrivellaSu(a, ris) {
  return a.edifici.some(function (b) { return b.t === 'trivella' && b.lvl > 0 && W.cella(a, b.x, b.y).v === ris; });
}

/* ---------- comprare ---------- */
function costruisci(a, tipo, p) {
  var r = G.costruisci(tipo, p.x, p.y);
  if (r.ok) segna('costruisco ' + C.edifici[tipo].nome);
  return r.ok;
}
function migliora(b) {
  var r = G.migliora(b);
  if (r.ok) {
    segna(C.edifici[b.t].nome + ' → livello ' + (b.lvl + 1));
    if (b.t === 'nucleo') {
      livelli[b.lvl + 1] = Z.state.tempo + b.cant.tot;
      var a0 = G.casa(), orti = 0;
      alNucleo[b.lvl + 1] = { coloni: a0.pop, letti: G.letti(a0), robot: G.robot(a0), fermi: G.liberi(a0), edifici: a0.edifici.length, ricerche: G.totaleRicerche() };
      a0.edifici.forEach(function (e) { if (e.orti) orti += e.orti.length; });
      cibo[b.lvl + 1] = { entra: raccolto(a0), mangiano: fame(a0), coloni: a0.pop, letti: G.letti(a0), orti: orti, scorta: Math.floor(a0.ris.cibo || 0) };
    }
  }
  return r.ok;
}

/* procurarsi una risorsa: fa partire quello che serve per averla */
function ottieni(a, ris, giro) {
  giro = giro || 0;
  if (giro > 4) return;
  if (ris === 'cibo') { if (!edifici(a, 'cupola').length) vuoleEdificio(a, 'cupola'); return; }
  if (ris === 'dati') { if (!edifici(a, 'laboratorio').length) vuoleEdificio(a, 'laboratorio'); return; }
  if (GREZZE[ris]) {
    if (codaPiena(a)) return;
    var tasche = celle(a, function (c, x, y) { return c.c === ris && scavabile(a, c, x, y); });
    if (tasche.length) { G.scava(tasche[0].x, tasche[0].y); return; }
    if (haTrivellaSu(a, ris)) return;
    var filoni = celle(a, function (c, x, y) { return c.st === W.APERTA && c.v === ris && !W.edificioIn(a, x, y); });
    if (filoni.length && a.coda.filter(function (i) { return i.k === 'estrai'; }).length < 2) G.scava(filoni[0].x, filoni[0].y);
    return;
  }
  var tipo = MACCHINA[ris];
  if (!tipo) return;
  if (!pronti(a, tipo).length) { if (!edifici(a, tipo).length) vuoleEdificio(a, tipo); return; }
  var ric = C.ricette[tipo].filter(function (r) { return r.a[ris]; })[0];
  for (var k in ric.da) if ((a.ris[k] || 0) < ric.da[k] * 2) ottieni(a, k, giro + 1);
}

/* questa risorsa si può già avere? (un minerale mai visto o una ricetta non ancora sbloccata: no) */
function ottenibile(ris, giro) {
  if (ris === 'cibo' || ris === 'dati') return true;
  if (GREZZE[ris]) return !!Z.state.scoperte[ris];
  var tipo = MACCHINA[ris];
  if (!tipo || (giro || 0) > 4) return !!Z.state.scoperte[ris];
  var ric = C.ricette[tipo].filter(function (r) { return r.a[ris]; })[0];
  if (!G.ricettaSbloccata(ric)) return false;
  for (var k in ric.da) if (!ottenibile(k, (giro || 0) + 1)) return false;
  return true;
}
function pagabile(costo) { for (var r in costo) if (!ottenibile(r)) return false; return true; }
/* fare spazio in magazzino: un Magazzino in più, o uno più alto, o la ricerca Scaffali. Ritorna true se ci sta lavorando */
var facendoSpazio = false;
function faiSpazio(a) {
  if (facendoSpazio) return false;
  facendoSpazio = true;
  var fatto = false, b;
  if (G.conta(a, 'magazzino') < G.massimo('magazzino') && posto(a, 'magazzino')) { vuoleEdificio(a, 'magazzino'); fatto = true; }
  else if ((b = migliorabili(a, 'magazzino')[0])) { vuoleMigliorare(a, b); fatto = true; }
  else if (G.ricerca('scaffali') < G.livelloRicercaMax() && G.costoRicerca('scaffali')) {
    if (serve(a, G.costoRicerca('scaffali'), 'ricerca Scaffali')) { if (G.compraRicerca('scaffali').ok) segna('ricerca Scaffali alti'); }
    fatto = true;
  } else if (edifici(a, 'magazzino').some(function (m) { return m.cant; })) fatto = true;      // sta già salendo
  facendoSpazio = false;
  return fatto;
}

/* metto da parte per un acquisto. Ritorna true se posso già pagarlo */
function serve(a, costo, cosa) {
  // non ci sta in magazzino: prima lo spazio (qualunque cosa sia: un edificio, una ricerca, un pezzo del Faro)
  if (!facendoSpazio && G.spazioManca(a, costo).length && faiSpazio(a)) return false;
  riserva = costo;
  cosaAspetto = cosa || cosaAspetto;
  // un acquisto che costa cibo non deve lasciare i coloni a pancia vuota: si aspetta di averne un po' in più
  if (G.ha(a, costo)) return !(costo.cibo && (a.ris.cibo || 0) - costo.cibo < a.pop * (G.livelloNucleo() >= 6 ? 6 : 3));       // dopo aver pagato deve restare mezzo minuto di cibo (un minuto dal Nucleo 6)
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
  if (serve(a, C.edifici[tipo].costi[0], 'costruire ' + C.edifici[tipo].nome)) return costruisci(a, tipo, p);
  return false;
}
function vuoleMigliorare(a, b) {
  if (!b || b.cant) return false;
  var p = G.prossimoLivello(b);
  if (!p) return false;
  if (b.t !== 'nucleo' && G.nucleoPer(b) > G.livelloNucleo()) return false;
  if (serve(a, p.costo, C.edifici[b.t].nome + ' al livello ' + (b.lvl + 1))) return migliora(b);
  return false;
}
function migliorabili(a, tipo) {
  return edifici(a, tipo).filter(function (b) { return !b.cant && b.lvl > 0 && G.nucleoPer(b) <= G.livelloNucleo() && G.prossimoLivello(b); })
    .sort(function (p, q) { return p.lvl - q.lvl; });
}

/* Compra una cosa "in più" solo se non rallenta l'acquisto principale:
   o non tocca quello che ho messo da parte, oppure tocca una risorsa che
   tanto si riforma prima che arrivi quella che manca di più.             */
function avanza(a, costo) {
  var tappo = -1;
  // niente acquisti "in più" che lasciano i coloni senza scorta di cibo (la ricerca Razioni furbe si paga in cibo)
  if (costo.cibo && (a.ris.cibo || 0) - costo.cibo < a.pop * (G.livelloNucleo() >= 6 ? 6 : 3)) return false;
  for (var r in costo) {
    var dopo = (a.ris[r] || 0) - costo[r];
    if (dopo < 0) return false;
    if (dopo >= (riserva[r] || 0)) continue;
    if (tappo < 0) tappo = attesa(a);
    if ((riserva[r] - dopo) / Math.max(entrate[r] || 0, 0.02) > tappo * 0.6) return false;
  }
  return true;
}

/* ---------- i lavoratori ----------
   Prima un colono per edificio, poi i posti in più: prima alle macchine
   (sono loro il collo di bottiglia), poi al resto. Una trivella che ha già
   il magazzino quasi pieno non ha bisogno di nessuno.                       */
function lavoratori(a) {
  var braccia = G.braccia(a), cap = G.capienza(a);
  var voluti = {};
  // chi parte per gli altri asteroidi (a Casa ne restano sempre almeno 6)
  var fuori = {};
  lontani().forEach(function (o) {
    var n = Math.min(squadraVoluta(o), Math.max(0, braccia - 6));
    fuori[o.id] = n; braccia -= n;
  });
  function serveDavvero(b) {
    if (b.t !== 'trivella') return true;
    var v = W.cella(a, b.x, b.y).v;
    return (a.ris[v] || 0) < Math.max(cap * 0.85, riserva[v] || 0);
  }
  var primi = [], altri = [];
  ['cupola', 'serra', 'trivella', 'fonderia', 'officina', 'laboratorio'].forEach(function (t) { pronti(a, t).forEach(function (b) { if (serveDavvero(b)) primi.push(b); }); });
  ['fonderia', 'officina', 'laboratorio', 'trivella'].forEach(function (t) { pronti(a, t).forEach(function (b) { if (serveDavvero(b)) altri.push(b); }); });
  a.edifici.forEach(function (b) { voluti[b.id] = 0; });
  primi.forEach(function (b) { if (braccia > 0 && G.postiLavoro(b) >= 1) { voluti[b.id] = 1; braccia--; } });
  for (var giro = 2; giro <= 12 && braccia > 0; giro++) {
    for (var i = 0; i < altri.length && braccia > 0; i++) {
      var e = altri[i];
      if (G.postiLavoro(e) < giro || voluti[e.id] !== giro - 1) continue;
      // una macchina ferma perché le manca il materiale ha già troppe mani: non gliene do altre, anzi ne perde una alla volta
      if (C.ricette[e.t] && e.stato === 'manca' && voluti[e.id] >= (e.w || 0) - 1) continue;
      voluti[e.id]++; braccia--;
    }
  }
  a.edifici.forEach(function (b) { while ((b.w || 0) > voluti[b.id]) G.assegna(b, false); });
  lontani().forEach(function (o) {
    while ((o.squadra || 0) > fuori[o.id]) G.trasferta(o, false);
    while ((o.squadra || 0) < fuori[o.id] && G.trasferta(o, true).ok) { /* avanti */ }
  });
  a.edifici.forEach(function (b) { while ((b.w || 0) < voluti[b.id] && G.assegna(b, true).ok) { /* avanti */ } });
  // sugli asteroidi lontani: chi è in trasferta va alle trivelle che servono
  lontani().forEach(function (o) {
    var liberi = o.squadra || 0, tv = pronti(o, 'trivella').filter(function (t) { return serveACasa(W.cella(o, t.x, t.y).v); }), vuole = {};
    pronti(o, 'trivella').forEach(function (t) { vuole[t.id] = 0; });
    for (var giro = 1; giro <= 3; giro++) tv.forEach(function (t) { if (liberi > 0 && G.postiLavoro(t) >= giro) { vuole[t.id]++; liberi--; } });
    pronti(o, 'trivella').forEach(function (t) { while ((t.w || 0) > vuole[t.id]) G.assegna(t, false); });
    pronti(o, 'trivella').forEach(function (t) { while ((t.w || 0) < vuole[t.id] && G.assegna(t, true).ok) { /* avanti */ } });
  });
}

/* ---------- la Cintura: navicella, asteroidi lontani, moli ---------- */
var squadraMinima = 0;            // quando un obiettivo chiede lavoratori in trasferta
function lontani() {
  var l = [];
  for (var id in Z.state.asteroidi) if (id !== 'casa') l.push(Z.state.asteroidi[id]);
  return l;
}
/* fa una cosa "guardando" un altro asteroide, poi torna a guardare dove guardava prima */
function su(a, fai) {
  var prima = Z.state.qui;
  Z.state.qui = a.id;
  var r = fai();
  Z.state.qui = prima;
  return r;
}
function daScavare(a) { return celle(a, function (c, x, y) { return scavabile(a, c, x, y); }); }
/* a Casa di questo minerale ce n'è ancora bisogno? (se il magazzino è quasi pieno, no) */
function serveACasa(ris) {
  var casa = G.casa();
  return (casa.ris[ris] || 0) < Math.max(G.capienza(casa) * 0.85, riserva[ris] || 0);
}
/* quanti lavoratori mandare su un asteroide lontano: uno per ogni posto delle trivelle che servono */
function squadraVoluta(o) {
  var max = G.squadraMax(o), n = 0;
  if (!max) return 0;
  pronti(o, 'trivella').forEach(function (t) { if (serveACasa(W.cella(o, t.x, t.y).v)) n += G.postiLavoro(t); });
  n = Math.min(max, Math.max(n, squadraMinima));
  if (G.soloRobot(o)) n = Math.min(n, Math.max(0, G.robot(G.casa()) - (G.robotFuori() - (o.squadra || 0))));      // lì vanno solo i robot
  return n;
}
/* da Casa, senza muovere la navicella: una Trivella su ogni filone aperto dove c'è già il Molo */
function gestisciLontani() {
  var casa = G.casa();
  lontani().forEach(function (o) {
    var m = G.trova(o, 'molo');
    if (!m || m.lvl < 1) return;
    filoniLiberi(o).forEach(function (f) {
      var c = C.edifici.trivella.costi[0];
      if (G.conta(o, 'trivella') < G.massimo('trivella', o) && G.ha(casa, c) && avanza(casa, c)) su(o, function () { costruisci(o, 'trivella', f); });
    });
  });
}
/* si può fare un Molo su quell'asteroide? (serve quello di Casa, e una rotta libera) */
function moloPossibile(id) {
  var casa = G.casa(), mc = G.trova(casa, 'molo'), o = Z.state.asteroidi[id];
  if (!mc || mc.lvl < 1 || !(C.asteroidi[id].massimi || {}).molo) return false;
  if (o && G.trova(o, 'molo')) return false;
  return G.rotteUsate() < C.edifici.molo.rotte[mc.lvl - 1];
}
/* la navicella è a Casa: conviene partire? Ritorna dove, oppure null */
function doveAndare(m) {
  var st = Z.state, casa = G.casa(), i, id;
  if (daScavare(casa).length || casa.coda.length) return null;                  // a Casa c'è da scavare: Briciola resta
  var raggi = Object.keys(C.asteroidi).filter(function (k) { return k !== 'casa' && G.raggiungibile(k).ok; });
  if (!raggi.length) return null;
  if (m.tipo === 'viaggi') return raggi[0];
  for (i = 0; i < raggi.length; i++) if (!st.asteroidi[raggi[i]]) return raggi[i];            // un asteroide mai visto
  var costoMolo = C.edifici.molo.costi[0];
  if (m.tipo === 'edificio' && m.dove && m.edificio === 'molo' && moloPossibile(m.dove) && G.ha(casa, costoMolo)) return m.dove;
  for (i = 0; i < raggi.length; i++) if (daScavare(st.asteroidi[raggi[i]]).length) return raggi[i];      // roccia che adesso il trapano buca
  for (i = 0; i < raggi.length; i++) if (moloPossibile(raggi[i]) && G.ha(casa, costoMolo) && avanza(casa, costoMolo)) return raggi[i];
  if (m.tipo === 'portati') {                                                    // riempire la stiva da un filone ancora senza trivella
    for (i = 0; i < raggi.length; i++) if (filoniLiberi(st.asteroidi[raggi[i]]).length) return raggi[i];
  }
  return null;
}
/* la navicella è su un asteroide lontano: scavo, costruisco il Molo se posso, riempio la stiva. Ritorna dove ripartire, o null */
function lavoraFuori(o, m) {
  var casa = G.casa(), i;
  if (moloPossibile(o.id) && G.ha(casa, C.edifici.molo.costi[0])) {
    var p = posto(o, 'molo');
    if (p) costruisci(o, 'molo', p);
  }
  var l = daScavare(o);
  l.sort(function (p1, q1) { return (p1.c.c ? 0 : 1) - (q1.c.c ? 0 : 1) || p1.y - q1.y; });
  for (i = 0; i < l.length && o.coda.length < G.trapano().coda; i++) G.scava(l[i].x, l[i].y);
  if (G.stivaPiena()) return 'casa';
  if (l.length || o.coda.some(function (it) { return it.k === 'scava'; })) return null;      // c'è ancora roccia
  var fil = filoniLiberi(o).filter(function (f) { return serveACasa(f.c.v); });
  if (fil.length && (m.tipo === 'portati' || !G.trova(o, 'molo'))) {            // niente più roccia: carico dal filone finché la stiva è piena
    if (o.coda.length < G.trapano().coda) G.scava(fil[0].x, fil[0].y);
    return null;
  }
  return o.coda.length ? null : 'casa';
}
function cintura(m) {
  var st = Z.state, v = st.volo;
  if (!st.nave || v.verso) return;
  if (v.dove !== 'casa') {
    var qui = st.asteroidi[v.dove];
    var torna = su(qui, function () { return lavoraFuori(qui, m); });
    if (torna) G.viaggia(torna);
    return;
  }
  var meta = doveAndare(m);
  if (meta) G.viaggia(meta);
}

/* ---------- le macchine: ognuna fa quello che manca di più ----------
   "pienezza" = quanto ne ho rispetto a quanto ne vorrei. Una macchina
   trasforma un lingotto in un pezzo più avanzato solo se di lingotti ne
   ho, in proporzione, più che di pezzi: così la catena resta in equilibrio. */
function macchine(a) {
  var cap = G.capienza(a);
  function voglio(r) { return Math.max(riserva[r] || 0, Math.min(cap * 0.5, 40 + cap * 0.2)); }
  function pienezza(r) { return (a.ris[r] || 0) / voglio(r); }
  ['fonderia', 'officina'].forEach(function (tipo) {
    var ricette = C.ricette[tipo].filter(G.ricettaSbloccata);
    var conto = {};                      // quante macchine ho già messo su ogni ricetta
    pronti(a, tipo).forEach(function (m) {
      if (m.cant) return;
      var migliore = null, voto = 1e9;
      ricette.forEach(function (r) {
        var esce = Object.keys(r.a)[0];
        var ho = a.ris[esce] || 0;
        if (ho >= cap) return;
        var urgente = ho < (riserva[esce] || 0);
        var v = pienezza(esce) + (conto[r.id] || 0) * 0.3 - (urgente ? 0.5 : 0);
        for (var k in r.da) {
          if ((a.ris[k] || 0) < r.da[k]) return;
          if (GREZZE[k] && k !== 'regolite') {
            // un grezzo che serve anche così com'è per l'acquisto che aspetto (la zarsite): la macchina non glielo porta via
            if ((riserva[k] || 0) > (a.ris[k] || 0) && !urgente) return;
            continue;
          }
          if (pienezza(k) <= pienezza(esce) && !(urgente && (a.ris[k] || 0) - r.da[k] >= (riserva[k] || 0))) return;
        }
        if (v < voto) { voto = v; migliore = r; }
      });
      if (!migliore) { m.lim = 1; return; }
      conto[migliore.id] = (conto[migliore.id] || 0) + 1;
      var esce = Object.keys(migliore.a)[0];
      G.scegliRicetta(m, migliore.id);
      m.lim = Math.ceil(voglio(esce));
      if (!m.w && !m.on && !m.q && (a.ris[esce] || 0) < m.lim) G.avvia(m);
    });
  });
}

/* ---------- le colture: la migliore che il ghiaccio permette ---------- */
function colture(a) {
  var ghiaccio = a.ris.ghiaccio || 0;
  a.edifici.forEach(function (b) {
    if (!G.haOrti(b) || b.lvl < 1) return;
    var lista = Object.keys(C.colture).filter(function (id) { return G.colturaPermessa(b, id); })
      .sort(function (p, q) { return C.colture[q].resa / C.colture[q].tempo - C.colture[p].resa / C.colture[p].tempo; });
    var scelta = 'alga';
    for (var i = 0; i < lista.length; i++) {
      var g = C.colture[lista[i]].costo.ghiaccio || 0;
      if (ghiaccio >= g * 12 + (riserva.ghiaccio || 0)) { scelta = lista[i]; break; }
    }
    G.scegliColtura(b, scelta);
  });
}
/* quanto cibo mangiano i coloni al secondo */
function fame(a) { return a.pop * Math.max(0.2, 1 - C.ricerche.razioni.effetto * G.ricerca('razioni')) / C.coloni.ciboOgni; }
/* quanto cibo al secondo possono dare cupole e serre con quello che stanno coltivando */
function raccolto(a) {
  var tot = 0;
  a.edifici.forEach(function (b) {
    if (!G.haOrti(b) || b.lvl < 1 || !b.orti) return;
    var id = b.coltura || 'alga';
    tot += b.orti.length * G.resa(id) / C.colture[id].tempo;
  });
  return tot;
}

/* ---------- cose che un giocatore attento sistema prima di andare avanti ---------- */
function infrastruttura(a, costoObiettivo) {
  var b, i;
  // 1. lo spazio: se l'obiettivo non ci sta in magazzino, prima i magazzini
  if (costoObiettivo && G.spazioManca(a, costoObiettivo).length && faiSpazio(a)) return true;
  if (G.livelloNucleo() < 2) return false;
  // (stile "tanti coloni") appena i letti sono pieni, altri letti
  if (STILE.tantiColoni && a.pop >= G.letti(a) - 1) {
    if (G.conta(a, 'alloggio') < G.massimo('alloggio') && posto(a, 'alloggio')) { vuoleEdificio(a, 'alloggio'); return true; }
    b = migliorabili(a, 'alloggio')[0];
    if (b && !G.spazioManca(a, G.prossimoLivello(b).costo).length) { vuoleMigliorare(a, b); return true; }
  }
  // 2. i letti: se ci sono edifici senza nessuno
  var vuoti = a.edifici.filter(function (e) { return G.postiLavoro(e) > 0 && !e.w && !e.cant; }).length;
  if (vuoti > G.liberi(a) + (G.letti(a) - a.pop)) {
    if (G.conta(a, 'alloggio') < G.massimo('alloggio') && posto(a, 'alloggio')) { vuoleEdificio(a, 'alloggio'); return true; }
    b = migliorabili(a, 'alloggio')[0];
    if (b) { vuoleMigliorare(a, b); return true; }
  }
  // 3. il cibo: deve entrarne più di quanto se ne mangia (un giocatore attento se ne accorge prima di restare senza)
  var scarso = STILE.ciboPigro ? (!!a.fame || ((riservaPrima.cibo || 0) > (a.ris.cibo || 0) && raccolto(a) < fame(a) * 1.3)) : ((a.ris.cibo || 0) < a.pop * 3 || (a.pop >= 4 && raccolto(a) < fame(a) * 1.2));
  if (scarso) {
    if (G.conta(a, 'cupola') < G.massimo('cupola') && posto(a, 'cupola')) { vuoleEdificio(a, 'cupola'); return true; }
    if (G.conta(a, 'serra') < G.massimo('serra') && posto(a, 'serra')) { vuoleEdificio(a, 'serra'); return true; }
    b = migliorabili(a, 'cupola').concat(migliorabili(a, 'serra')).sort(function (p, q) { return p.lvl - q.lvl; })[0];
    if (b) { vuoleMigliorare(a, b); return true; }
  }
  // 4. una trivella su ogni filone scoperto
  var f = filoniLiberi(a)[0];
  if (f && G.conta(a, 'trivella') < G.massimo('trivella')) {
    if (serve(a, C.edifici.trivella.costi[0], 'costruire Trivella')) costruisci(a, 'trivella', f);
    return true;
  }
  // 5. una fonderia ferma perché manca il grezzo: prima si potenziano le trivelle di quel minerale
  var affamato = null;
  pronti(a, 'fonderia').forEach(function (m) {
    if ((m.stato !== 'manca' && m.stato !== 'ghiaccio') || !(m.w > 0)) return;
    var ric = G.ricetta(m);
    if (m.stato === 'ghiaccio') { affamato = 'ghiaccio'; return; }
    if (ric) for (var k in ric.da) if (GREZZE[k] && k !== 'regolite' && (a.ris[k] || 0) < ric.da[k]) affamato = k;
  });
  if (affamato) {
    b = migliorabili(a, 'trivella').filter(function (t) { return W.cella(a, t.x, t.y).v === affamato; })[0];
    if (!b) lontani().forEach(function (o) { b = b || migliorabili(o, 'trivella').filter(function (t) { return W.cella(o, t.x, t.y).v === affamato; })[0]; });
    if (b) { vuoleMigliorare(a, b); return true; }
  }
  // 6. un deposito lontano che trabocca di roba che a Casa serve: il razzetto è troppo piccolo, si migliora quel Molo
  var stretto = null;
  lontani().forEach(function (o) {
    var m = G.trova(o, 'molo');
    if (!m || m.lvl < 1 || m.cant || G.nucleoPer(m) > G.livelloNucleo() || !G.prossimoLivello(m)) return;
    var dep = G.capienza(o);
    for (var r in o.ris) if (o.ris[r] >= dep * 0.9 && (a.ris[r] || 0) < G.capienza(a) * 0.5) stretto = m;
  });
  if (stretto) { vuoleMigliorare(a, stretto); return true; }
  // 7. un asteroide dove lavorano solo i robot e i robot non bastano per le sue trivelle: più Stazioni robot
  var servonoRobot = 0;
  lontani().forEach(function (o) {
    if (!G.soloRobot(o) || !G.squadraMax(o)) return;
    var vuole = 0;
    pronti(o, 'trivella').forEach(function (t) { if (serveACasa(W.cella(o, t.x, t.y).v)) vuole += G.postiLavoro(t); });
    servonoRobot += Math.min(G.squadraMax(o), vuole);
  });
  if (servonoRobot > G.robot(a)) {
    if (G.conta(a, 'robot') < G.massimo('robot', a) && posto(a, 'robot')) { vuoleEdificio(a, 'robot'); return true; }
    b = migliorabili(a, 'robot')[0];
    if (b) { vuoleMigliorare(a, b); return true; }
  }
  // 9. manca un lingotto (o un pezzo) per l'acquisto che sto aspettando, ma il suo grezzo trabocca:
  //    sono le macchine a non stare dietro. Chi gioca ne costruisce un'altra o migliora la più bassa.
  if (!process.env.ZARS_BOT_SENZA_9) {
    var capI = G.capienza(a), collo = null;
    var grezziDi = function (ris, giro) {            // i minerali grezzi da cui si arriva a una risorsa lavorata
      var tipoM = MACCHINA[ris], l = [];
      if (!tipoM || giro > 4) return l;
      var ric = C.ricette[tipoM].filter(function (r) { return r.a[ris]; })[0];
      for (var k in ric.da) { if (GREZZE[k]) { if (k !== 'regolite') l.push(k); } else l = l.concat(grezziDi(k, giro + 1)); }
      return l;
    };
    G.manca(a, riservaPrima).forEach(function (m) {
      var gz = grezziDi(m.ris, 0);
      if (gz.length && gz.every(function (g) { return (a.ris[g] || 0) >= capI * 0.5; })) collo = MACCHINA[m.ris];        // grezzo a metà magazzino o più = non è lui che manca
    });
    if (collo) {
      // un'Officina ferma perché mancano i lingotti vuol dire che il collo è la Fonderia
      if (collo === 'officina' && pronti(a, 'officina').some(function (o) { return o.stato === 'manca'; })) collo = 'fonderia';
      if (G.conta(a, collo) < G.massimo(collo, a) && posto(a, collo)) { vuoleEdificio(a, collo); return true; }
      b = migliorabili(a, collo)[0];
      if (b) { vuoleMigliorare(a, b); return true; }
    }
  }
  // 8. i Dati traboccano: chi gioca li spende in ricerche. Se il Laboratorio è troppo basso per la prossima, lo migliora
  if (!STILE.senzaRicerche && !process.env.ZARS_BOT_SENZA_8 && (a.ris.dati || 0) >= G.capienza(a) * 0.8) {
    var meglio = null;
    for (var idr in C.ricerche) {
      var cr = G.costoRicerca(idr);
      if (cr && G.ricerca(idr) < G.livelloRicercaMax() && pagabile(cr) && (!meglio || cr.dati < meglio.c.dati)) meglio = { id: idr, c: cr };
    }
    if (meglio) {
      if (serve(a, meglio.c, 'ricerca ' + C.ricerche[meglio.id].nome) && G.compraRicerca(meglio.id).ok) segna('ricerca ' + C.ricerche[meglio.id].nome + ' ' + G.ricerca(meglio.id));
      return true;
    }
    if (Object.keys(C.ricerche).some(function (k) { return G.costoRicerca(k); })) {        // c'è ancora da ricercare, ma serve un Laboratorio più alto
      b = migliorabili(a, 'laboratorio').sort(function (p1, q1) { return q1.lvl - p1.lvl; })[0];
      if (b) { vuoleMigliorare(a, b); return true; }
    }
  }
  return false;
}

/* ---------- tutto quello che si può comprare senza toccare la riserva ---------- */
function extra(a) {
  var i, b, p;
  if (STILE.senzaExtra && !siArrende()) return;
  for (var idr in C.ricerche) {                      // per prima la ricerca: è quella che rende di più
    if (STILE.senzaRicerche || (STILE.soloExtra && !siArrende())) break;
    var cr = G.costoRicerca(idr);
    if (cr && G.ricerca(idr) < G.livelloRicercaMax() && avanza(a, cr) && G.compraRicerca(idr).ok) segna('ricerca ' + C.ricerche[idr].nome + ' ' + G.ricerca(idr));
  }
  filoniLiberi(a).forEach(function (f) {
    if (G.conta(a, 'trivella') < G.massimo('trivella') && avanza(a, C.edifici.trivella.costi[0])) costruisci(a, 'trivella', f);
  });
  ['alloggio', 'cupola', 'magazzino', 'fonderia', 'officina', 'laboratorio', 'serra', 'robot', 'molo'].forEach(function (t) {
    if (G.conta(a, t) >= G.massimo(t) || !gliInteressa(t)) return;
    p = posto(a, t);
    if (p && avanza(a, C.edifici[t].costi[0])) costruisci(a, t, p);
  });
  var peso = { trivella: 0, fonderia: 1, officina: 1, laboratorio: 0, cupola: 2, serra: 2, alloggio: 2, magazzino: 3, robot: 3, molo: 3, hangar: 3 };
  var cap = G.capienza(a);
  function abbonda(e) {            // una trivella il cui minerale riempie già mezzo magazzino non ha bisogno di andare più forte
    if (e.t !== 'trivella') return false;
    var v = W.cella(G.dove(e), e.x, e.y).v;
    return (a.ris[v] || 0) >= cap * 0.5;
  }
  var tutti = a.edifici.slice();
  lontani().forEach(function (o) { tutti = tutti.concat(o.edifici); });
  var lista = tutti.filter(function (e) { return e.t !== 'nucleo' && gliInteressa(e.t) && !e.cant && e.lvl > 0 && G.nucleoPer(e) <= G.livelloNucleo() && G.prossimoLivello(e) && !abbonda(e); })
    .sort(function (x, y) { return (x.lvl + (peso[x.t] || 0) * 0.3) - (y.lvl + (peso[y.t] || 0) * 0.3); });
  for (i = 0; i < lista.length; i++) {
    p = G.prossimoLivello(lista[i]);
    if (avanza(a, p.costo)) migliora(lista[i]);
  }
  var pr = C.trapani[Z.state.trapano + 1];
  if (pr && (pr.nucleo || 1) <= G.livelloNucleo() && avanza(a, pr.costo) && G.miglioraTrapano().ok) segna(pr.nome);
  b = G.trova(a, 'hangar');
  if (b && b.lvl > 0 && !b.nv && avanza(a, C.navicella.costo) && G.costruisciNave(b).ok) segna('navicella');
}

/* (stile "completista") c'è ancora qualcosa da costruire, migliorare o ricercare? Se sì ci lavora e ritorna true */
function tuttoAlMassimo(a) {
  var tutti = a.edifici.slice(), i;
  lontani().forEach(function (o) { tutti = tutti.concat(o.edifici); });
  var tipi = ['alloggio', 'cupola', 'magazzino', 'fonderia', 'officina', 'laboratorio', 'serra', 'robot', 'molo'];
  for (i = 0; i < tipi.length; i++) {
    if (G.conta(a, tipi[i]) < G.massimo(tipi[i]) && posto(a, tipi[i]) && pagabile(C.edifici[tipi[i]].costi[0])) { vuoleEdificio(a, tipi[i]); return true; }
  }
  var lista = tutti.filter(function (e) { return e.t !== 'nucleo' && !e.cant && e.lvl > 0 && G.nucleoPer(e) <= G.livelloNucleo() && G.prossimoLivello(e) && pagabile(G.prossimoLivello(e).costo); })
    .sort(function (x, y) { return x.lvl - y.lvl; });
  if (lista.length) { vuoleMigliorare(a, lista[0]); return true; }
  var meglio = null;
  for (var idr in C.ricerche) {
    var cr = G.costoRicerca(idr);
    if (cr && G.ricerca(idr) < G.livelloRicercaMax() && pagabile(cr) && (!meglio || cr.dati < meglio.c.dati)) meglio = { id: idr, c: cr };
  }
  if (meglio) {
    if (serve(a, meglio.c, 'ricerca ' + C.ricerche[meglio.id].nome) && G.compraRicerca(meglio.id).ok) segna('ricerca ' + C.ricerche[meglio.id].nome + ' ' + G.ricerca(meglio.id));
    return true;
  }
  return tutti.some(function (e) { return e.cant && e.t !== 'nucleo'; });      // aspetto che finiscano i cantieri
}

function riempiCoda(a) {
  var l = celle(a, function (c, x, y) { return scavabile(a, c, x, y); });
  l.sort(function (p, q) { return (p.c.c ? 0 : 1) - (q.c.c ? 0 : 1) || p.y - q.y; });
  for (var i = 0; i < l.length && a.coda.length < G.trapano().coda - 1; i++) G.scava(l[i].x, l[i].y);
}

/* ---------- l'obiettivo del momento: cosa compro per farlo? ---------- */
function costoObiettivo(a, m) {
  var b;
  switch (m.tipo) {
    case 'nucleo': b = G.trova(a, 'nucleo'); return b.cant ? null : (G.prossimoLivello(b) || {}).costo;
    case 'trapano': return (C.trapani[Z.state.trapano + 1] || {}).costo;
    case 'nave': return C.navicella.costo;
    case 'faro': return G.faro().cant ? null : (G.faro().prossima || {}).costo;
  }
  return null;
}

function obiettivo(a, m) {
  var st = Z.state, b, id, migliore;
  switch (m.tipo) {
    case 'edificio':
      if (m.dove) {                // un edificio su un asteroide lontano: metto da parte, poi ci pensa la navicella
        if (!G.trova(a, 'molo')) vuoleEdificio(a, 'molo');
        else if (st.asteroidi[m.dove] && G.trova(st.asteroidi[m.dove], m.edificio)) { /* è già in costruzione */ }
        else if (m.edificio === 'molo' && !moloPossibile(m.dove)) vuoleMigliorare(a, G.trova(a, 'molo'));       // manca una rotta: prima il Molo di Casa
        else serve(a, C.edifici[m.edificio].costi[0], C.edifici[m.edificio].nome + ' su ' + m.dove);
        break;
      }
      if (m.livello) {
        // se ne servono tanti a quel livello: prima si costruiscono quelli che mancano, poi si alza il più alto tra quelli ancora sotto
        if (edifici(a, m.edificio).length < m.n && G.conta(a, m.edificio) < G.massimo(m.edificio) && posto(a, m.edificio)) { vuoleEdificio(a, m.edificio); break; }
        b = edifici(a, m.edificio).filter(function (e) { return !e.cant && e.lvl < m.livello; }).sort(function (p, q) { return q.lvl - p.lvl; })[0];
        if (b) vuoleMigliorare(a, b);
      } else if (!edifici(a, m.edificio).length) vuoleEdificio(a, m.edificio);
      break;
    case 'totale': ottieni(a, m.ris); break;
    case 'coloni':
      if (G.letti(a) < m.n) {
        if (!vuoleEdificio(a, 'alloggio')) vuoleMigliorare(a, migliorabili(a, 'alloggio')[0]);
      }
      break;
    case 'trapano':
      b = C.trapani[st.trapano + 1];
      if (b && (b.nucleo || 1) <= G.livelloNucleo() && serve(a, b.costo, b.nome) && G.miglioraTrapano().ok) segna(b.nome);
      break;
    case 'nucleo': vuoleMigliorare(a, G.trova(a, 'nucleo')); break;
    case 'visitati':             // se il prossimo asteroide è troppo lontano, serve un Hangar più grande
      if (!Object.keys(C.asteroidi).some(function (k) { return !st.asteroidi[k] && G.raggiungibile(k).ok; })) vuoleMigliorare(a, G.hangar());
      break;
    case 'nave':
      b = G.trova(a, 'hangar');
      if (b && !b.cant && !b.nv && serve(a, C.navicella.costo, 'navicella') && G.costruisciNave(b).ok) segna('navicella');
      break;
    case 'faro':                 // l'ultimo progetto: un pezzo alla volta
      var fp = G.faro();
      if (!fp.cant && fp.prossima && serve(a, fp.prossima.costo, 'Faro: ' + fp.prossima.nome) && G.costruisciFaro().ok) segna('Faro: ' + fp.prossima.nome);
      break;
    case 'ricerche':
      // la ricerca meno cara tra quelle che posso fare; se nessuna, alzo il Laboratorio
      for (id in C.ricerche) {
        var c = G.costoRicerca(id);
        if (c && G.ricerca(id) < G.livelloRicercaMax() && pagabile(c) && (!migliore || c.dati < migliore.c.dati)) migliore = { id: id, c: c };
      }
      if (migliore) {
        if (serve(a, migliore.c, 'ricerca ' + C.ricerche[migliore.id].nome) && G.compraRicerca(migliore.id).ok) segna('ricerca ' + C.ricerche[migliore.id].nome + ' ' + G.ricerca(migliore.id));
      } else if (!edifici(a, 'laboratorio').length) vuoleEdificio(a, 'laboratorio');
      else vuoleMigliorare(a, migliorabili(a, 'laboratorio')[0]);
      break;
  }
}

function agisci() {
  var a = G.casa();
  var info = G.missione();
  while (info && info.fatto) {
    if (!BREVE) console.log(mmss(Z.state.tempo).padStart(8) + '  ✔ ' + String(info.indice + 1).padStart(2) + '. ' + info.m.titolo.padEnd(28) +
      ' [Nucleo ' + G.livelloNucleo() + ', coloni ' + a.pop + (G.robot(a) ? '+' + G.robot(a) + ' robot' : '') + ', scavate ' + Z.state.stat.scavate + ', acquisti ' + acquisti.length + ']');
    G.ritira();
    info = G.missione();
  }
  if (!info) return false;
  Z.state.qui = 'casa';
  squadraMinima = info.m.tipo === 'squadra' ? info.m.n : 0;
  a.edifici.forEach(function (b) { if (G.haOrti(b) && !b.cant && !b.w && G.ortiPronti(b)) G.raccogli(b); });
  lavoratori(a);          // usa ancora la riserva del giro prima
  misuraEntrate();
  riservaPrima = riserva;        // quello che stavo aspettando al giro prima (serve a capire dov'è il collo di bottiglia)
  riserva = {}; cosaAspetto = '';
  if (!infrastruttura(a, costoObiettivo(a, info.m))) {
    if (!(STILE.primaTutto && info.m.tipo === 'nucleo' && tuttoAlMassimo(a))) obiettivo(a, info.m);
  }
  extra(a);
  macchine(a);
  colture(a);
  riempiCoda(a);
  gestisciLontani();
  cintura(info.m);
  Z.state.qui = 'casa';
  return true;
}

/* ---------- controlli sui numeri prima di partire ---------- */
(function controlli() {
  var l, r, t, k;
  // ogni costo deve poter stare in magazzino con i Magazzini al massimo di quel livello
  function spazio(liv) {
    var n = C.nucleo[liv];
    return n.capienza + ((n.massimi || {}).magazzino || 0) * C.edifici.magazzino.capienza[Math.min(liv, 10) - 1];
  }
  for (l = 2; l < C.nucleo.length; l++) {
    for (r in C.nucleo[l].costo) {
      if (C.nucleo[l].costo[r] > spazio(l - 1)) console.log('ATTENZIONE: il Nucleo ' + l + ' chiede ' + C.nucleo[l].costo[r] + ' ' + r + ' ma lo spazio massimo al livello ' + (l - 1) + ' è ' + spazio(l - 1));
    }
  }
  for (t in C.edifici) {
    var d = C.edifici[t];
    if (!d.costi) continue;
    var sblocco = G.sbloccoA(t);
    d.costi.forEach(function (c, i) {
      var liv = d.nucleo ? d.nucleo[i] : Math.max(sblocco, i + 1);       // l'Hangar dice lui quale Nucleo serve a ogni livello
      for (k in c) {
        if (!C.risorse[k]) console.log('ATTENZIONE: ' + t + ' usa una risorsa che non esiste: ' + k);
        if (c[k] > spazio(liv)) console.log('ATTENZIONE: ' + d.nome + ' livello ' + (i + 1) + ' chiede ' + c[k] + ' ' + k + ' ma lo spazio massimo è ' + spazio(liv));
      }
    });
    ['tempi', 'orti', 'letti', 'velocita', 'capienza', 'ciclo', 'robot', 'lavoratori', 'rotte', 'portata', 'deposito', 'squadra', 'stiva', 'motore', 'nucleo'].forEach(function (campo) {
      if (d[campo] && d[campo].length !== d.costi.length) console.log('ATTENZIONE: ' + t + '.' + campo + ' ha ' + d[campo].length + ' valori ma i livelli sono ' + d.costi.length);
    });
    (d.tempi || []).forEach(function (s) { if (s > 120) console.log('ATTENZIONE: ' + t + ' ha un tempo di costruzione più lungo di 2 minuti'); });
  }
  // il Faro: ogni pezzo deve stare nei magazzini dell'ultimo livello, e non durare più di 2 minuti
  C.faro.tappe.forEach(function (p) {
    for (k in p.costo) {
      if (!C.risorse[k]) console.log('ATTENZIONE: il Faro usa una risorsa che non esiste: ' + k);
      if (p.costo[k] > spazio(C.faro.nucleo)) console.log('ATTENZIONE: il Faro (' + p.nome + ') chiede ' + p.costo[k] + ' ' + k + ' ma lo spazio massimo è ' + spazio(C.faro.nucleo));
    }
    if (p.tempo > 120) console.log('ATTENZIONE: il Faro (' + p.nome + ') ha un tempo di costruzione più lungo di 2 minuti');
  });
})();

/* ---------- la partita ---------- */
var passo = 0.1, limite = (STILE.primaTutto ? 90 : 30) * 3600, prossima = 0, vivo = true;       // il completista ci mette molto di più
var ultimoAcquisto = 0, fermo = '';
while (vivo && Z.state.tempo < limite) {
  G.tick(passo);
  if (G.casa().fame) { secondiFame += passo; var nf = G.livelloNucleo(); fameAl[nf] = (fameAl[nf] || 0) + passo; }
  if (Math.floor(Z.state.tempo) !== Math.floor(Z.state.tempo - passo)) {       // una volta al secondo
    var a1 = G.casa(), tetto = G.capienza(a1);
    if (G.braccia(a1) >= 10) { fermiSomma += G.liberi(a1) / G.braccia(a1); fermiN++; }
    if (a1.pop >= 4 && fame(a1) > 0) { ciboSomma += raccolto(a1) / fame(a1); ciboN++; }
    if (Math.floor(Z.state.tempo) % 5 === 0) {                                 // ogni cinque secondi: cosa sto aspettando per comprare?
      var peggio = null, quanto = 0;
      for (var rt in riserva) {
        var mt = riserva[rt] - (a1.ris[rt] || 0);
        if (mt <= 0) continue;
        var tt = mt / Math.max(entrate[rt] || 0, 0.02);
        if (tt > quanto) { quanto = tt; peggio = rt; }
      }
      tappiN++;
      if (peggio) tappi[peggio] = (tappi[peggio] || 0) + 1;
    }
    if (Math.floor(Z.state.tempo) % 10 === 0) {                                // ogni dieci secondi: cosa è finito e fa aspettare una macchina
      var sr = G.statoRisorse(); mancaN++;
      for (var rm in sr) if (sr[rm] === 'vuoto') manca[rm] = (manca[rm] || 0) + 1;
    }
    for (var rr in C.risorse) {
      if (!Z.state.scoperte[rr]) continue;
      vista[rr] = (vista[rr] || 0) + 1;
      if ((a1.ris[rr] || 0) >= tetto * 0.8) pieno[rr] = (pieno[rr] || 0) + 1;
      if (G.livelloNucleo() < 10) {
        vista1[rr] = (vista1[rr] || 0) + 1;
        if ((a1.ris[rr] || 0) >= tetto * 0.8) pieno1[rr] = (pieno1[rr] || 0) + 1;
      }
    }
  }
  if (Z.state.tempo >= prossima) {
    prossima = Z.state.tempo + (STILE.ogni || parseFloat(process.env.ZARS_BOT_OGNI) || 0.5);       // ogni quanto il giocatore automatico decide (per provare giocatori un po' diversi)
    var prima = acquisti.length;
    vivo = agisci();
    if (acquisti.length > prima) ultimoAcquisto = Z.state.tempo;
    else if (Z.state.tempo - ultimoAcquisto > 1800) {       // mezz'ora senza comprare niente: qualcosa non va
      fermo = 'da 30 minuti non compro niente. Aspettavo: ' + cosaAspetto + ' — manca ' + JSON.stringify(G.manca(G.casa(), riserva));
      break;
    }
  }
}

var a = G.casa();
if (process.argv.indexOf('--json') >= 0) {
  var durate = {}, primaJ = 0;
  for (var lj = 2; lj < C.nucleo.length; lj++) { if (livelli[lj] != null) { durate[lj] = Math.round(livelli[lj] - primaJ); primaJ = livelli[lj]; } }
  var buchiJ = [];
  for (var ij = 1; ij < acquisti.length; ij++) buchiJ.push({ d: Math.round(acquisti[ij].t - acquisti[ij - 1].t), cosa: acquisti[ij].cosa });
  buchiJ.sort(function (p, q) { return q.d - p.d; });
  var pienoJ = {};
  for (var kj in vista) pienoJ[kj] = Math.round(100 * (pieno[kj] || 0) / vista[kj]);
  var pieno1J = {}, pieno2J = {};       // divisi per blocco: fino al Nucleo 10, e dopo
  for (var k1 in vista1) pieno1J[k1] = Math.round(100 * (pieno1[k1] || 0) / vista1[k1]);
  for (var k2 in vista) { var v2 = vista[k2] - (vista1[k2] || 0); if (v2 > 0) pieno2J[k2] = Math.round(100 * ((pieno[k2] || 0) - (pieno1[k2] || 0)) / v2); }
  var finaleJ = {};
  for (var fj in a.ris) finaleJ[fj] = Math.floor(a.ris[fj]);
  var mancaJ = {};
  for (var mj in manca) mancaJ[mj] = Math.round(100 * manca[mj] / Math.max(1, mancaN));
  var tappiJ = {};
  for (var tj in tappi) tappiJ[tj] = Math.round(100 * tappi[tj] / Math.max(1, tappiN));
  var ultimaM = G.missione();
  console.log('JSON ' + JSON.stringify({ stile: nomeStile, fermaSu: ultimaM ? ultimaM.m.titolo : null, fatti: Object.keys(Z.state.fatte).length,
    fameAl: (function () { var o = {}; for (var k in fameAl) o[k] = Math.round(fameAl[k]); return o; })(), tappi: tappiJ, fermi: Math.round(100 * fermiSomma / Math.max(1, fermiN)), cibo: +(ciboSomma / Math.max(1, ciboN)).toFixed(2), manca: mancaJ, alNucleo: alNucleo,
    coloni: a.pop, letti: G.letti(a), robot: G.robot(a), edifici: a.edifici.length, ricerche: G.totaleRicerche(),
    finita: !vivo && !fermo, fermo: fermo, totale: Math.round(Z.state.tempo), nucleo20: livelli[20] != null ? Math.round(livelli[20]) : null, faro: Z.state.fine != null ? Math.round(Z.state.fine) : null, durate: durate, attese: buchiJ.slice(0, 3), fame: Math.round(secondiFame),
    acquisti: acquisti.length, pieno: pienoJ, pieno1: pieno1J, pieno2: pieno2J, finale: finaleJ, spazio: G.capienza(a) }));
}
console.log('');
if (nomeStile !== 'normale') console.log('Stile "' + nomeStile + '": ' + STILE.desc + '.');
if (fermo) console.log('BLOCCATO a ' + mmss(Z.state.tempo) + ': ' + fermo);
else if (vivo) console.log('NON FINITA dopo ' + mmss(Z.state.tempo) + ' — ferma su: ' + G.missione().m.titolo);
else console.log('Partita finita in ' + mmss(Z.state.tempo) + ' (a velocità ×1, giocando senza pause)' +
  (livelli[20] != null ? ' — Nucleo 20 a ' + mmss(livelli[20]) : '') + (Z.state.fine != null ? ', Faro acceso a ' + mmss(Z.state.fine) : ''));

console.log('\nLivelli del Nucleo:');
var primaT = 0;
for (var liv = 2; liv < C.nucleo.length; liv++) {
  if (livelli[liv] == null) continue;
  var c = cibo[liv] || {};
  console.log('  Nucleo ' + String(liv).padStart(2) + ' a ' + mmss(livelli[liv]).padStart(8) + '   (+' + mmss(livelli[liv] - primaT).padStart(7) + ')' +
    '   cibo: le cupole danno ' + (c.entra || 0).toFixed(1) + '/s, ne mangiano ' + (c.mangiano || 0).toFixed(1) + '/s (×' + ((c.entra || 0) / Math.max(0.01, c.mangiano || 0)).toFixed(1) + '), coloni ' + c.coloni + '/' + c.letti + ', orti ' + c.orti + ', scorta ' + c.scorta);
  primaT = livelli[liv];
}
var buchi = [];
for (var i = 1; i < acquisti.length; i++) buchi.push({ d: acquisti[i].t - acquisti[i - 1].t, t: acquisti[i].t, cosa: acquisti[i].cosa });
buchi.sort(function (p, q) { return q.d - p.d; });
console.log('\nColoni rimasti senza cibo per ' + mmss(secondiFame) + ' in tutto.');
console.log('\nQuanto tempo ogni risorsa è rimasta ammucchiata (magazzino pieno per più dell\'80%), da quando l\'hai scoperta:');
console.log('  ' + Object.keys(C.risorse).filter(function (k) { return vista[k]; }).map(function (k) { return k + ' ' + Math.round(100 * (pieno[k] || 0) / vista[k]) + '%'; }).join(' · '));
console.log('\nAcquisti: ' + acquisti.length + ' in tutto, uno ogni ' + Math.round(Z.state.tempo / Math.max(1, acquisti.length)) + ' secondi in media.');
console.log('Le attese più lunghe tra un acquisto e l\'altro:');
buchi.slice(0, 6).forEach(function (b) { console.log('  ' + mmss(b.d).padStart(6) + '  prima di "' + b.cosa + '" (a ' + mmss(b.t) + ')'); });
var ris = {};
for (var r in a.ris) ris[r] = Math.floor(a.ris[r]);
console.log('\nRisorse: ' + JSON.stringify(ris));
console.log('Spazio: ' + G.capienza(a) + ' · coloni ' + a.pop + '/' + G.letti(a) + ' · robot ' + G.robot(a) + ' · ricerche ' + G.totaleRicerche());
var perTipo = {};
a.edifici.forEach(function (b) { (perTipo[b.t] = perTipo[b.t] || []).push(b.lvl); });
lontani().forEach(function (o) {
  var mo = G.trova(o, 'molo');
  console.log('Cintura — ' + C.asteroidi[o.id].nome + ': scavate ' + o.celle.filter(function (c, i) { return c && i >= o.w && c.st === W.APERTA; }).length + '/' + o.celle.filter(function (c, i) { return c && i >= o.w; }).length +
    ' · molo ' + (mo ? mo.lvl : 'no') + ' · trivelle ' + pronti(o, 'trivella').map(function (t) { return t.lvl; }).join(',') + ' · in trasferta ' + (o.squadra || 0));
});
console.log('Viaggi della navicella: ' + Z.state.stat.viaggi + ' · pezzi portati a Casa: ' + Z.state.stat.portati + ' · Hangar ' + (G.hangar() ? G.hangar().lvl : 0));
console.log('Edifici: ' + Object.keys(perTipo).map(function (t) { return t + ' ' + perTipo[t].sort(function (x, y) { return y - x; }).join(','); }).join(' · '));
