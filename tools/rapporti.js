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
console.log('   Ultima riga: 1.00 = le trivelle danno giusto quello che una fonderia fonde. 2.00 = il doppio: metà del grezzo si ammucchia.\n');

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
