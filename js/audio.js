/* ZARS — i suoni.
   Gli effetti sono fatti col codice, come la grafica: onde quadre, triangoli
   e un po' di rumore, come nei vecchi videogiochi. Nessun file.
   La musica invece è un file (o più di uno): i nomi stanno in js/config.js.

   Nota per iPhone/iPad: da soli, gli effetti seguono il tasto "silenzioso" del
   telefono. La musica invece suona come un video di Safari, anche in silenzioso
   (e finché suona lei si sentono anche gli effetti). Si spegne dal menu.        */
(function (Z) {
  'use strict';

  var A = Z.Audio = {};
  var C = Z.CONFIG.audio || {};
  var ctx = null, uscita = null, rumore = null;
  var ultimo = {}, recenti = [];
  var CHIAVE = 'zars-opzioni';
  var opz = { suoni: true, musica: true };
  A.suonati = 0;                 // quanti effetti sono partiti (serve alle prove)

  // le preferenze restano su questo dispositivo (non nella partita)
  try {
    var salvate = JSON.parse(window.localStorage.getItem(CHIAVE) || 'null');
    if (salvate) for (var k in opz) if (typeof salvate[k] === 'boolean') opz[k] = salvate[k];
  } catch (e) { /* pazienza */ }
  function ricorda() { try { window.localStorage.setItem(CHIAVE, JSON.stringify(opz)); } catch (e) { /* pazienza */ } }

  A.opzioni = function () { return opz; };
  A.cambia = function (cosa) {
    opz[cosa] = !opz[cosa];
    ricorda();
    if (cosa === 'musica') musica();
    if (cosa === 'suoni' && opz.suoni) A.suona('fatto');
    return opz[cosa];
  };

  /* I browser fanno partire l'audio solo dopo un tocco: questo lo "accende" */
  function accendi() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try { ctx = new AC(); } catch (e) { ctx = null; return false; }
      uscita = ctx.createGain();
      uscita.gain.value = C.volumeSuoni != null ? C.volumeSuoni : 0.8;
      uscita.connect(ctx.destination);
      // un secondo di rumore bianco, da riusare per i colpi di trapano
      var n = ctx.sampleRate;
      rumore = ctx.createBuffer(1, n, ctx.sampleRate);
      var d = rumore.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended' && ctx.resume) { try { ctx.resume(); } catch (e2) { /* ok */ } }
    return true;
  }

  /* ------------------------------------------------------------
     I MATTONCINI: una nota e un fruscio
     ------------------------------------------------------------ */
  function hz(nota) { return 440 * Math.pow(2, (nota - 69) / 12); }      // 60 = do centrale, 69 = la

  /* una nota: altezza (numero), quando parte, quanto dura, volume, forma dell'onda,
     e (se vuoi) a che nota "scivola" mentre suona                                    */
  function nota(n, t, dur, vol, forma, fino) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = forma || 'square';
    o.frequency.setValueAtTime(hz(n), t);
    if (fino != null) o.frequency.exponentialRampToValueAtTime(hz(fino), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(uscita);
    o.start(t); o.stop(t + dur + 0.03);
  }
  /* un fruscio: rumore passato in un filtro (alto = sabbia, basso = sasso) */
  function fruscio(t, dur, vol, freq, stretto) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = rumore; s.loop = true;
    f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = stretto || 1;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(uscita);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03);
  }
  function scala(note, t, passo, dur, vol, forma) {
    for (var i = 0; i < note.length; i++) nota(note[i], t + i * passo, dur, vol, forma);
  }

  /* ------------------------------------------------------------
     GLI EFFETTI (per cambiarne uno basta cambiare le note qui)
     ------------------------------------------------------------ */
  var SUONI = {
    tocco:      function (t) { nota(84, t, 0.035, 0.05); },
    apri:       function (t) { scala([72, 79], t, 0.04, 0.06, 0.05, 'triangle'); },
    segna:      function (t) { nota(67, t, 0.05, 0.07); },                                   // una roccia messa in fila
    togli:      function (t) { nota(64, t, 0.07, 0.06, 'square', 57); },
    rompi:      function (t) {                                                               // la roccia si rompe
      fruscio(t, 0.16, 0.32, 900, 0.8); fruscio(t + 0.03, 0.10, 0.18, 2600, 1);
      nota(45, t, 0.13, 0.22, 'triangle', 33);
    },
    prendi:     function (t) { nota(88, t, 0.05, 0.06); },
    raccolto:   function (t) { scala([76, 83], t, 0.05, 0.09, 0.09, 'triangle'); },
    filone:     function (t) { scala([76, 80, 83, 88], t, 0.06, 0.10, 0.07); },
    scoperta:   function (t) { scala([72, 76, 79], t, 0.07, 0.12, 0.09, 'triangle'); },
    costruisci: function (t) { nota(48, t, 0.10, 0.2, 'triangle', 40); fruscio(t, 0.06, 0.14, 500, 1); },
    fatto:      function (t) { scala([72, 79, 84], t, 0.08, 0.12, 0.07); },
    migliorato: function (t) { scala([74, 81, 86], t, 0.08, 0.12, 0.07); },
    livello:    function (t) {                                                               // il Nucleo sale di livello
      scala([60, 64, 67, 72], t, 0.11, 0.16, 0.08);
      nota(72, t + 0.46, 0.5, 0.07); nota(76, t + 0.46, 0.5, 0.06, 'triangle'); nota(79, t + 0.46, 0.5, 0.06, 'triangle');
    },
    premio:     function (t) { scala([84, 88, 91, 96], t, 0.05, 0.10, 0.06); },
    obiettivo:  function (t) { scala([79, 84], t, 0.09, 0.16, 0.07, 'triangle'); },
    colono:     function (t) { scala([69, 72], t, 0.09, 0.12, 0.06, 'triangle'); },
    avviso:     function (t) { nota(52, t, 0.09, 0.09); nota(52, t + 0.14, 0.09, 0.09); },
    no:         function (t) { nota(45, t, 0.13, 0.09, 'square', 41); },
    ricerca:    function (t) { scala([81, 85, 88, 93], t, 0.06, 0.12, 0.06, 'triangle'); },
    trapano:    function (t) { nota(57, t, 0.28, 0.07, 'sawtooth', 81); scala([76, 83], t + 0.3, 0.07, 0.12, 0.07); },
    nave:       function (t) { nota(45, t, 0.7, 0.10, 'sawtooth', 81); fruscio(t, 0.7, 0.2, 700, 0.6); scala([72, 76, 79, 84], t + 0.7, 0.09, 0.2, 0.08); }
  };
  var PAUSA = { rompi: 120, tocco: 40, prendi: 60, raccolto: 90 };      // millisecondi minimi tra due suoni uguali

  A.suona = function (nome) {
    if (!opz.suoni || !SUONI[nome]) return;
    if (!ctx || ctx.state !== 'running') { accendi(); if (!ctx || ctx.state !== 'running') return; }
    var ora = Date.now();
    if (ora - (ultimo[nome] || 0) < (PAUSA[nome] || 70)) return;
    while (recenti.length && ora - recenti[0] > 1000) recenti.shift();
    if (recenti.length >= 10) return;                 // mai più di dieci suoni al secondo
    ultimo[nome] = ora; recenti.push(ora);
    try { SUONI[nome](ctx.currentTime + 0.005); A.suonati++; } catch (e) { /* un suono saltato non è un dramma */ }
  };

  /* ------------------------------------------------------------
     LA MUSICA (se in config.js c'è almeno un file)
     ------------------------------------------------------------ */
  var brano = null, indice = 0;
  A.haMusica = function () { return !!(C.musica && C.musica.length); };
  A.musicaAccesa = function () { return !!brano && !brano.paused; };       // serve alle prove
  A.secondiMusica = function () { return brano ? brano.currentTime : 0; };
  function musica() {
    if (!A.haMusica() || !opz.musica || document.hidden) { if (brano) brano.pause(); return; }
    if (!brano) {
      brano = new window.Audio();
      brano.preload = 'auto';
      brano.volume = C.volumeMusica != null ? C.volumeMusica : 1;
      brano.loop = C.musica.length === 1;
      brano.addEventListener('ended', function () {
        indice = (indice + 1) % C.musica.length;
        brano.src = C.musica[indice];
        var p = brano.play(); if (p && p.catch) p.catch(function () { /* ripartirà al prossimo tocco */ });
      });
      brano.src = C.musica[indice];
    }
    if (brano.paused) { var p = brano.play(); if (p && p.catch) p.catch(function () { /* serve un tocco */ }); }
  }

  /* ------------------------------------------------------------
     COLLEGAMENTI: il primo tocco accende l'audio, e ogni cosa che
     succede nel gioco fa il suo suono
     ------------------------------------------------------------ */
  function primoTocco() { accendi(); musica(); }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, primoTocco, { passive: true }); });
  document.addEventListener('visibilitychange', musica);

  Z.on('scavata', function () { A.suona('rompi'); });
  Z.on('filone', function () { A.suona('filone'); });
  Z.on('scoperta', function (d) { if (d.ris !== 'regolite') A.suona('scoperta'); });
  Z.on('costruito', function (d) { A.suona(d.nuovo ? 'fatto' : 'migliorato'); });
  Z.on('nucleo', function () { A.suona('livello'); });
  Z.on('trapano', function () { A.suona('trapano'); });
  Z.on('nave', function () { A.suona('nave'); });
  Z.on('missione', function () { A.suona('premio'); });
  Z.on('colono', function () { A.suona('colono'); });
  Z.on('fame', function (d) { if (d.on) A.suona('avviso'); });
  Z.on('ricerca', function () { A.suona('ricerca'); });

})(window.ZARS = window.ZARS || {});
