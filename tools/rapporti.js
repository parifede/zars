/* ZARS — tabella dei rapporti nelle catene (non fa parte del gioco).
   Per ogni livello mette a confronto, con tutti i posti di lavoro occupati:
   - quanto grezzo tira fuori UNA trivella,
   - quanto grezzo mangia UNA fonderia che fa solo quella ricetta,
   - quanti lingotti escono e quanti ne mangiano le macchine dopo.
   Il bonus del Nucleo vale uguale per tutte le macchine, quindi non cambia i rapporti.

   Uso:  node tools/rapporti.js                                          */
'use strict';
global.window = global;
require('../js/config.js');
var C = global.ZARS.CONFIG;

// di solito i livelli 1-10; con "node tools/rapporti.js 2" quelli del secondo blocco (11-20)
var LIVELLI = process.argv[2] === '2' ? [11, 12, 13, 14, 15, 16, 17, 18, 19, 20] : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
function posti(def, L) { var l = def.lavoratori; return typeof l === 'number' ? l : l[Math.min(L, l.length) - 1]; }
function lento(ris) { return (C.filone.lentezza || {})[ris] || 1; }
/* pezzi al secondo di una trivella di livello L su quel minerale */
function trivella(ris, L) { var d = C.edifici.trivella; return posti(d, L) / (d.ciclo[L - 1] * lento(ris)); }
/* giri al secondo di una macchina di livello L su una ricetta */
function giri(tipo, ric, L) { var d = C.edifici[tipo]; return d.velocita[L - 1] * posti(d, L) / ric.tempo; }
function ricetta(id) {
  for (var t in C.ricette) for (var i = 0; i < C.ricette[t].length; i++) if (C.ricette[t][i].id === id) return { tipo: t, r: C.ricette[t][i] };
  return null;
}
function filoni(ris) {
  var n = 0;
  C.asteroidi.casa.strati.forEach(function (s) { (s.filoni || []).forEach(function (f) { if (f.ris === ris) n++; }); });
  return n;
}
function n2(x) { return (Math.round(x * 100) / 100).toFixed(2); }
function riga(celle, larghezze) { return celle.map(function (c, i) { return String(c).padEnd(larghezze[i]); }).join(' '); }

console.log('1) DAL FILONE ALLA FONDERIA  (pezzi al secondo, a parità di livello, tutti i posti occupati)\n');
var L1 = [14, 7, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4];
[['ferroGrezzo', 'ferro'], ['rameGrezzo', 'rame'], ['silicio', 'vetro'], ['titanioGrezzo', 'titanio']].forEach(function (c) {
  var ris = c[0], x = ricetta(c[1]), quanti = filoni(ris);
  console.log(C.risorse[ris].nome + ' → ' + C.risorse[c[1]].nome + '   (ricetta: ' + x.r.da[ris] + ' grezzi → 1 in ' + x.r.tempo + 's;  filoni sull\'asteroide: ' + quanti +
    (lento(ris) !== 1 ? ';  filone lento ×' + lento(ris) : '') + ')');
  console.log('  ' + riga(['livello'].concat(LIVELLI), [32, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]));
  console.log('  ' + riga(['una trivella dà'].concat(LIVELLI.map(function (L) { return n2(trivella(ris, L)); })), [32, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]));
  console.log('  ' + riga(['una fonderia mangia'].concat(LIVELLI.map(function (L) { return n2(giri('fonderia', x.r, L) * x.r.da[ris]); })), [32, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]));
  console.log('  ' + riga(['trivelle per 1 fonderia'].concat(LIVELLI.map(function (L) { return n2(giri('fonderia', x.r, L) * x.r.da[ris] / trivella(ris, L)); })), [32, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]));
  console.log('  ' + riga(['con ' + quanti + ' trivelle: grezzo/consumo'].concat(LIVELLI.map(function (L) { return n2(quanti * trivella(ris, L) / (giri('fonderia', x.r, L) * x.r.da[ris])); })), [32, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]));
  console.log('');
});
console.log('   Una Fonderia ha il doppio dei posti di una Trivella: piena, fonde quello che danno 4 trivelle normali (le 2 di Casa e quelle di un altro asteroide).\n   Ultima riga: con le sole 2 trivelle di Casa alla Fonderia basta metà dei lavoratori (0.50).\n');

console.log('2) DAI LINGOTTI AI PEZZI  (a parità di livello; una macchina per ricetta)\n');
function esce(id, L) { var x = ricetta(id); return giri(x.tipo, x.r, L) * x.r.a[id]; }
function mangia(id, cosa, L) { var x = ricetta(id); return giri(x.tipo, x.r, L) * (x.r.da[cosa] || 0); }
[['ferro', ['acciaio', 'componenti']], ['rame', ['componenti', 'circuiti']], ['vetro', ['circuiti']]].forEach(function (c) {
  var lingotto = c[0], usi = c[1];
  var testo = usi.map(function (u) { var x = ricetta(u); return C.risorse[u].nome + ' (' + x.r.da[lingotto] + ' in ' + x.r.tempo + 's)'; }).join(' + ');
  var L = LIVELLI[4];
  var fatto = esce(lingotto, L), usato = usi.reduce(function (s, u) { return s + mangia(u, lingotto, L); }, 0);
  console.log('  1 fonderia di ' + C.risorse[lingotto].nome + ' ne fa ' + n2(fatto / esce(lingotto, L) * 1) + ' → chi lo usa: ' + testo + ' ne mangia ' + n2(usato / fatto) +
    '   (' + (usato / fatto > 1.05 ? 'NON BASTA: i pezzi dopo restano senza' : usato / fatto < 0.6 ? 'ne avanza tanto' : 'ci sta') + ')');
});
console.log('\n   Numero sotto 1.00 = una fonderia sola tiene in piedi tutte le macchine che vengono dopo.');

/* ------------------------------------------------------------------
   3) A OGNI ASTEROIDE: i rapporti rifatti contando anche i filoni lontani.
   "Trivelle normali" = quanto vale un filone rispetto a uno normale di Casa
   (un filone lento ×2 vale mezza trivella, la regolite ×0,5 ne vale due).
   ------------------------------------------------------------------ */
console.log('\n3) A OGNI ASTEROIDE  (a parità di livello, tutti i posti occupati)\n');
function filoniDi(id) {
  var m = {};
  C.asteroidi[id].strati.forEach(function (st) { (st.filoni || []).forEach(function (f) { m[f.ris] = (m[f.ris] || 0) + 1; }); });
  return m;
}
function normali(id) {            // i filoni di un asteroide, in "trivelle normali" per minerale
  var f = filoniDi(id), u = {}, resa = C.asteroidi[id].resa || 1;
  for (var k in f) u[k] = f[k] * resa / lento(k);
  return u;
}
var CATENE = [['ferroGrezzo', 'ferro'], ['rameGrezzo', 'rame'], ['silicio', 'vetro'], ['titanioGrezzo', 'titanio'], ['aurite', 'oro']];
/* quante trivelle normali mangia una fonderia su quella ricetta (alla velocità 1) */
function mangiaFonderia(idRic) { var x = ricetta(idRic); if (!x) return 0; var grezzo = Object.keys(x.r.da)[0]; return (x.r.da[grezzo] / x.r.tempo) / (1 / 3); }
var TAPPE = [
  { nome: 'Solo Casa', nucleo: 5, ast: ['casa'] },
  { nome: '+ Scheggia', nucleo: 6, ast: ['casa', 'scheggia'] },
  { nome: '+ Brina', nucleo: 8, ast: ['casa', 'scheggia', 'brina'] },
  { nome: '+ Tizzone', nucleo: 11, ast: ['casa', 'scheggia', 'brina', 'tizzone'] }
].filter(function (t) { return t.ast.every(function (id) { return C.asteroidi[id]; }); });
TAPPE.forEach(function (t) {
  var u = {};
  t.ast.forEach(function (id) { var n = normali(id); for (var k in n) u[k] = (u[k] || 0) + n[k]; });
  var L = t.nucleo, postiF = C.edifici.fonderia.lavoratori[L - 1], postiT = C.edifici.trivella.lavoratori[L - 1];
  var righe = [], peggio = 0;
  /* quanti lavoratori servono alla Fonderia di una ricetta per fondere tutto quello che danno i filoni collegati */
  function servono(grezzo, idRic) { return u[grezzo] / mangiaFonderia(idRic) * postiT; }
  CATENE.forEach(function (c) {
    var x = ricetta(c[1]);
    if (!x || (x.r.nucleo || 1) > t.nucleo || !u[c[0]]) return;
    var w = servono(c[0], c[1]);
    peggio = Math.max(peggio, w / postiF);
    righe.push(C.risorse[c[1]].nome.toLowerCase() + ' ' + n2(w));
  });
  // l'acciaio: tanti lavoratori quanti ne ha la Fonderia del ferro (vedi la tabella 2)
  var acc = ricetta('acciaio');
  if (acc && (acc.r.nucleo || 1) <= t.nucleo && u.ferroGrezzo) { var wa = servono('ferroGrezzo', 'ferro'); peggio = Math.max(peggio, wa / postiF); righe.push('acciaio ' + n2(wa)); }
  var puoi = (C.nucleo[t.nucleo].massimi || {}).fonderia || 0;
  console.log(t.nome.padEnd(12) + ' (Nucleo ' + t.nucleo + '): filoni in trivelle normali: ' + Object.keys(u).map(function (k) { return k + ' ' + n2(u[k]); }).join(', '));
  console.log('             Una Fonderia al livello ' + L + ' ha ' + postiF + ' posti. Lavoratori che servono, ricetta per ricetta: ' + righe.join(', ') +
    '   | ricette da fondere ' + righe.length + ', Fonderie permesse ' + puoi + '  ->  la più carica è a ' + n2(peggio) +
    (peggio <= 1.2 && puoi >= righe.length ? '  (bene)' : '  (FUORI: quella Fonderia non ce la fa, o manca una Fonderia per una ricetta)'));
});
console.log('\n   Ultimo numero: 1.00 = la Fonderia di quella ricetta, con tutti i posti pieni, fonde giusto quello che danno i filoni collegati.\n   Sotto 1.00 = le bastano meno lavoratori. Ci deve essere una Fonderia per ogni ricetta.\n');

console.log('   Il razzetto di ogni asteroide contro le sue trivelle (al livello indicato, per il Molo e per le Trivelle):');
Object.keys(C.asteroidi).forEach(function (id) {
  if (id === 'casa') return;
  var n = normali(id), tot = 0, k;
  for (k in n) tot += n[k];
  var d = C.edifici.molo, riga = [];
  [1, 5, 10, 15, 20].forEach(function (L) {
    if (L > d.costi.length) return;
    var trivelle = tot * trivella('ferroGrezzo', L) * 60;                  // pezzi al minuto (senza il bonus del Nucleo, che vale per tutti e due)
    var razzo;
    if (d.portata) razzo = d.portata[L - 1];
    else razzo = d.carico[L - 1] / (2 * Math.max(5, C.asteroidi[id].distanza / C.razzetti.velocita) + C.razzetti.sosta) * 60;
    riga.push('liv. ' + L + ': ' + Math.round(trivelle) + ' / ' + Math.round(razzo) + ' = ' + n2(trivelle / razzo));
  });
  console.log('   ' + C.asteroidi[id].nome.padEnd(9) + ' (' + n2(tot) + ' trivelle normali)  trivelle/razzetto al minuto  ' + riga.join('  ·  '));
});
console.log('\n   1.00 = il razzetto porta via giusto quello che estraggono le trivelle di quell\'asteroide.');

/* ------------------------------------------------------------------
   4) POSTI DI LAVORO E LETTI: a ogni livello del Nucleo, con tutto al livello del Nucleo e tutti gli
   asteroidi che a quel punto si possono collegare, quanti lavoratori servono e quanti letti ci sono.
   La regola: i letti sono più o meno quanti i posti (tra -15% e +30%), mai il doppio.
   ------------------------------------------------------------------ */
console.log('\n4) POSTI DI LAVORO E LETTI  (tutto al livello del Nucleo)\n');
console.log('   Nucleo   posti a Casa   in trasferta   robot   coloni che servono   letti   letti/coloni');
(function () {
  var E = C.edifici, fuoriRegola = 0;
  for (var n = 1; n <= 20; n++) {
    var m = C.nucleo[n].massimi, pd = E.trivella.lavoratori[n - 1], pf = E.fonderia.lavoratori[n - 1];
    var tr = { ferro: 2 + (n >= 6 ? 3 * 0.67 : 0), rame: (n >= 2 ? 2 : 0) + (n >= 11 ? 2 : 0), vetro: (n >= 3 ? 2 : 0) + (n >= 7 ? 2 : 0), titanio: (n >= 6 ? 2 : 0) + (n >= 7 ? 2 : 0), oro: (n >= 10 ? 1 : 0) + (n >= 11 ? 3 : 0) };
    var fond = 0, k;
    for (k in tr) fond += Math.ceil(tr[k] * pd / 2);
    if (n >= 5) fond += Math.ceil(tr.ferro * pd / 2);                                   // l'acciaio
    fond = Math.min(fond, (m.fonderia || 0) * pf);
    var casa = (m.cupola || 0) + (m.serra || 0) + (m.trivella || 0) * pd + fond + (m.officina || 0) * E.officina.lavoratori[n - 1] + (m.laboratorio || 0) * E.laboratorio.lavoratori[n - 1];
    var sq = E.molo.squadra[n - 1];
    var fuori = (n >= 6 ? Math.min(sq, 4 * pd) : 0) + (n >= 7 ? Math.min(sq, 6 * pd) : 0);      // Scheggia e Brina: ci vanno i coloni
    var robot = (m.robot || 0) * E.robot.robot[n - 1], tizzone = n >= 11 ? Math.min(sq, 8 * pd) : 0;      // su Tizzone solo i robot
    var coloni = casa + fuori - Math.max(0, robot - tizzone);
    var letti = (m.alloggio || 0) * E.alloggio.letti[n - 1], rap = letti / coloni;
    if (n >= 4 && (rap < 0.85 || rap > 1.3)) fuoriRegola++;
    console.log('   ' + String(n).padStart(4) + String(casa).padStart(13) + String(fuori).padStart(15) + String(robot).padStart(9) + String(coloni).padStart(16) + String(letti).padStart(12) + n2(rap).padStart(12) +
      (n >= 4 && (rap < 0.85 || rap > 1.3) ? '   FUORI' : ''));
  }
  console.log('\n   Ultima colonna: 1.00 = un letto per ogni posto di lavoro. ' + (fuoriRegola ? fuoriRegola + ' livelli FUORI dalla regola (tra 0.85 e 1.30).' : 'Tutti i livelli dal 4 in su stanno tra 0.85 e 1.30.'));
})();
