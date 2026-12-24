/* ZARS — dieci modi di giocare, messi in tabella (non fa parte del gioco).
   Fa giocare al giocatore automatico una partita intera per ogni stile (vedi "STILI" in tools/bot.js)
   e dice, per ognuno: se finisce, quanto ci mette, l'attesa più lunga, quanti lavoratori restano fermi,
   quanto cibo avanza, cosa si ammucchia e cosa manca.

   Uso:  node tools/stili.js              -> la tabella
         node tools/stili.js --json       -> in più una riga "JSON [...]" con tutti i numeri
         node tools/stili.js normale lento -> solo quegli stili
   Le regole da rispettare stanno in STATO.md ("La regola della durata").                              */
'use strict';
var cp = require('child_process'), path = require('path');
var BOT = path.join(__dirname, 'bot.js');
var STILI = JSON.parse(cp.execFileSync('node', [BOT, '--stili'], { encoding: 'utf8' }));
var scelti = process.argv.slice(2).filter(function (x) { return x.indexOf('--') !== 0; });
var nomi = scelti.length ? scelti : Object.keys(STILI);

function ore(s) { if (s == null) return '  —  '; var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h + 'h' + (m < 10 ? '0' : '') + m; }
function minsec(s) { return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
function gioca(nome) {
  return new Promise(function (ok) {
    cp.execFile('node', [BOT, '--breve', '--json', '--stile=' + nome], { encoding: 'utf8', maxBuffer: 1 << 26 }, function (err, out) {
      var riga = (out || '').split('\n').filter(function (l) { return l.indexOf('JSON ') === 0; })[0];
      var avvisi = (out || '').split('\n').filter(function (l) { return l.indexOf('ATTENZIONE') === 0; });
      ok(riga ? Object.assign(JSON.parse(riga.slice(5)), { avvisi: avvisi }) : { stile: nome, rotto: String(err || 'nessun risultato') });
    });
  });
}
function tanti(q, soglia) {
  return Object.keys(q || {}).filter(function (k) { return q[k] >= soglia; }).sort(function (x, y) { return q[y] - q[x]; })
    .map(function (k) { return k + ' ' + q[k] + '%'; }).join(', ') || '—';
}

(async function () {
  var esiti = [], i;
  for (i = 0; i < nomi.length; i += 5) esiti = esiti.concat(await Promise.all(nomi.slice(i, i + 5).map(gioca)));      // cinque partite alla volta
  var col = function (t, n) { t = String(t); return t.length >= n ? t : t + new Array(n - t.length + 1).join(' '); };
  console.log('\n' + col('STILE', 16) + col('FINISCE', 9) + col('NUCLEO 10', 11) + col('NUCLEO 20', 11) + col('FARO', 8) + col('ATTESA', 8) + col('FAME', 7) + col('FERMI', 7) + col('CIBO', 7) + col('COLONI', 9) + col('EDIFICI', 9) + 'RICERCHE');
  esiti.forEach(function (j) {
    if (j.rotto) { console.log(col(j.stile, 16) + 'ERRORE: ' + j.rotto); return; }
    var n10 = 0, l;
    for (l = 2; l <= 10; l++) n10 += (j.durate[l] || 0);
    console.log(col(j.stile, 16) + col(j.finita ? 'sì' : 'NO', 9) + col(j.durate[10] ? ore(n10) : '—', 11) + col(ore(j.nucleo20), 11) + col(ore(j.faro), 8) +
      col(j.attese[0] ? minsec(j.attese[0].d) : '—', 8) + col(j.fame + 's', 7) + col(j.fermi + '%', 7) + col('×' + j.cibo, 7) + col(j.coloni + '/' + j.letti, 9) + col(j.edifici, 9) + j.ricerche);
  });
  console.log('\nFERMI = lavoratori di Casa senza lavoro, in media. CIBO = quanto se ne produce rispetto a quanto se ne mangia, in media.');
  console.log('ATTESA = la più lunga tra un acquisto e l\'altro. FAME = secondi coi coloni senza cibo. COLONI = alla fine, su quanti letti.\n');
  esiti.forEach(function (j) {
    if (j.rotto) return;
    console.log(col(j.stile, 16) + STILI[j.stile].desc);
    if (!j.finita) console.log(col('', 16) + '  NON FINISCE: ' + (j.fermo || ('ferma su "' + j.fermaSu + '" dopo ' + ore(j.totale))) + ' (obiettivi fatti: ' + j.fatti + ')');
    console.log(col('', 16) + '  ammucchiate (magazzino pieno oltre il 15% del tempo): ' + tanti(j.pieno, 15));
    console.log(col('', 16) + '  mancano (finite, con una macchina che aspetta, oltre il 10% del tempo): ' + tanti(j.manca, 10));
    if (j.attese[0] && j.attese[0].d > 240) console.log(col('', 16) + '  ATTESA SOPRA I 4 MINUTI prima di: ' + j.attese[0].cosa);
    (j.avvisi || []).forEach(function (a) { console.log(col('', 16) + '  ' + a); });
  });
  var fin = esiti.filter(function (j) { return j.finita; });
  if (fin.length) {
    var n20 = fin.map(function (j) { return j.nucleo20; }), fa = fin.map(function (j) { return j.faro; });
    console.log('\nTra quelli che finiscono: Nucleo 20 da ' + ore(Math.min.apply(null, n20)) + ' a ' + ore(Math.max.apply(null, n20)) +
      ' · Faro da ' + ore(Math.min.apply(null, fa)) + ' a ' + ore(Math.max.apply(null, fa)) +
      ' · attesa più lunga ' + minsec(Math.max.apply(null, fin.map(function (j) { return j.attese[0].d; }))) +
      ' · fame al massimo ' + Math.max.apply(null, fin.map(function (j) { return j.fame; })) + 's');
  }
  if (process.argv.indexOf('--json') >= 0) console.log('JSON ' + JSON.stringify(esiti));
})();
