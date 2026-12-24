/* ZARS — la schermata iniziale: il titolo, i tasti e la scelta del mondo.
   Dietro si vede il gioco (l'ultimo mondo giocato), sfocato, con la vista che gira piano.
   Finché si è qui il tempo del gioco è fermo e non si salva niente.                       */
(function (Z) {
  'use strict';

  var T = Z.Titolo = {};
  var entra = null;             // cosa fare quando si sceglie un mondo: entra(numero)
  var pagina = 'menu';          // 'menu' | 'mondi' | 'opzioni'
  var conferma = { n: 0, fino: 0 };      // "Cancella" chiede un secondo tocco
  var tempo = 0;

  function $(id) { return document.getElementById(id); }
  function ic(id) { return '<img class="ic" src="' + Z.Icons.url(id) + '" alt="">'; }
  function suono(nome) { if (Z.Audio) Z.Audio.suona(nome); }
  function durata(sec) {
    var ore = Math.floor(sec / 3600), min = Math.floor(sec % 3600 / 60);
    return (ore ? ore + ' or' + (ore === 1 ? 'a' : 'e') + ' e ' : '') + min + ' minut' + (min === 1 ? 'o' : 'i');
  }
  function comEMessa(r) {
    if (!r) return 'Non riesco a leggerla.';
    return 'Nucleo ' + r.nucleo + ' · ' + r.fatte + ' obiettivi su ' + Z.CONFIG.missioni.length + ' · ' + durata(r.tempo) +
      (r.fine != null ? ' · <span class="ok">Faro acceso</span>' : '');
  }
  var LIVELLI = ['spenti', 'bassi', 'medi', 'alti'], LIVELLI_M = ['spenta', 'bassa', 'media', 'alta'];
  function volume(cosa) { return Z.Audio ? Z.Audio.opzioni()[cosa] : 0; }
  /* tre tacchette: quanto è alto il volume */
  function tacche(n) {
    return '<span class="tacche">' + [1, 2, 3].map(function (i) { return '<i' + (i <= n ? ' class="on"' : '') + '></i>'; }).join('') + '</span>';
  }
  function quadretto(cosa, icona, nome, lista) {
    var n = volume(cosa);
    return '<button class="ctl t-quadro' + (n ? '' : ' muto') + '" data-t="' + cosa + '" aria-label="' + nome + ': ' + lista[n] + '">' + ic(n ? icona : icona + '-spenta') + tacche(n) + '</button>';
  }

  function paginaMenu() {
    return '<div class="t-logo"><h1>ZARS</h1><p>un avamposto nella Cintura</p></div>' +
      '<div class="t-menu">' +
      '<button class="btn t-grande" data-t="gioca">Gioca</button>' +
      '<div class="t-riga"><button class="btn sec" data-t="opzioni">Opzioni</button>' +
      (Z.Audio && Z.Audio.haMusica() ? quadretto('musica', 'nota', 'Musica', LIVELLI_M) : '') + quadretto('suoni', 'cassa', 'Suoni', LIVELLI) + '</div>' +
      '</div>' +
      '<div class="t-piede">Zars ' + Z.CONFIG.versione + '</div>';
  }
  function paginaMondi() {
    var l = Z.State.elenco(), h = '<div class="carta t-carta"><h2>Scegli un mondo</h2>', libero = 0, ora = performance.now();
    l.forEach(function (m) {
      if (!m.ritratto && !libero) libero = m.n;
      var ultimo = m.n === Z.State.mondo() && m.ritratto;
      h += '<div class="rotta mondo' + (ultimo ? ' qui' : '') + '"><div class="rtesto"><b>Mondo ' + m.n + '</b>';
      if (m.ritratto) {
        var chiede = conferma.n === m.n && conferma.fino > ora;
        h += '<small>' + comEMessa(m.ritratto) + '</small></div><div class="due">' +
          '<button class="btn" data-t="entra" data-n="' + m.n + '">Gioca</button>' +
          '<button class="btn sec pericolo piccolo" data-t="cancella" data-n="' + m.n + '">' + (chiede ? 'Sicuro?' : 'Cancella') + '</button></div>';
      } else {
        h += '<small>Vuoto.</small></div><div class="due"><button class="btn" data-t="entra" data-n="' + m.n + '">Nuova partita</button></div>';
      }
      h += '</div>';
    });
    var prova = Z.State.vecchiaProva();
    if (prova) {
      h += '<div class="rotta mondo chiusa"><div class="rtesto"><b>Partita della vecchia prova</b><small>' + comEMessa(prova) + '</small>' +
        (libero ? '' : '<small>Per tenerla serve un mondo vuoto.</small>') + '</div>' +
        (libero ? '<div class="due"><button class="btn sec" data-t="prova" data-n="' + libero + '">Mettila nel Mondo ' + libero + '</button></div>' : '') + '</div>';
    }
    return h + '<button class="btn largo sec" data-t="indietro">Indietro</button>' +
      '<p class="nota">Ogni mondo è una partita a sé, col suo salvataggio. Il tempo va avanti solo nel mondo in cui stai giocando.</p></div>';
  }
  function paginaOpzioni() {
    return '<div class="carta t-carta"><h2>Opzioni</h2>' +
      '<button class="btn largo sec" data-t="suoni">Suoni: ' + LIVELLI[volume('suoni')] + '</button>' +
      (Z.Audio && Z.Audio.haMusica() ? '<button class="btn largo sec" data-t="musica">Musica: ' + LIVELLI_M[volume('musica')] + '</button>' : '') +
      '<p class="nota">Su iPhone e iPad, col dispositivo in silenzioso tace tutto. "Come si gioca", esporta e importa stanno nel menu dentro la partita.</p>' +
      '<button class="btn largo" data-t="indietro">Indietro</button></div>';
  }
  function disegna() {
    $('titolo').innerHTML = pagina === 'mondi' ? paginaMondi() : (pagina === 'opzioni' ? paginaOpzioni() : paginaMenu());
    $('titolo').className = 'pag-' + pagina;
  }

  function azione(el) {
    var d = el.dataset, n = +d.n;
    switch (d.t) {
      case 'gioca': suono('apri'); pagina = 'mondi'; conferma.n = 0; break;
      case 'opzioni': suono('apri'); pagina = 'opzioni'; break;
      case 'indietro': suono('tocco'); pagina = 'menu'; break;
      case 'suoni':
      case 'musica': if (Z.Audio) Z.Audio.cambia(d.t); suono('tocco'); break;
      case 'entra': suono('fatto'); if (entra) entra(n); return;
      case 'cancella':
        if (conferma.n === n && conferma.fino > performance.now()) { Z.State.cancella(n); conferma.n = 0; suono('togli'); }
        else { conferma = { n: n, fino: performance.now() + 4000 }; suono('tocco'); }
        break;
      case 'prova': suono(Z.State.portaProvaIn(n) ? 'fatto' : 'no'); break;
    }
    disegna();
  }

  /* quandoEntra(n): chiamata quando si sceglie il mondo n */
  T.apri = function (quandoEntra) {
    entra = quandoEntra;
    pagina = 'menu';
    document.body.classList.add('titolo');
    $('titolo').classList.remove('hidden');
    disegna();
    Z.UI.alTocco($('titolo'), '[data-t]', azione);
  };
  T.chiudi = function () {
    document.body.classList.remove('titolo');
    $('titolo').className = 'hidden';
    $('titolo').innerHTML = '';
  };
  T.pagina = function () { return pagina; };

  /* a ogni fotogramma: la vista gira piano sopra l'asteroide (su e giù, e un po' di lato) */
  T.passo = function (dt) {
    tempo += dt;
    var v = Z.view;
    if (v.minY == null) return;
    v.camY = v.minY + (v.maxY - v.minY) * (0.5 - 0.5 * Math.cos(tempo * 0.09));
    v.camX = (v.maxX || 0) * Math.sin(tempo * 0.06);
  };

})(window.ZARS = window.ZARS || {});
