/* ZARS — i suoni.
   Gli effetti sono fatti col codice, come la grafica: onde quadre, triangoli
   e un po' di rumore, come nei vecchi videogiochi. Nessun file.
   La musica invece è un file (o più di uno): i nomi stanno in js/config.js.

   Effetti e musica passano dallo stesso "mixer" del browser. Vuol dire che:
   - il volume si regola da qui su tutti i dispositivi (anche iPhone);
   - su iPhone/iPad, col telefono in silenzioso tace tutto, musica compresa;
   - la musica gira a ripetizione senza nessun buco tra la fine e l'inizio.   */
(function (Z) {
  'use strict';

  var A = Z.Audio = {};
  var C = Z.CONFIG.audio || {};
  var VOL_SUONI = C.volumiSuoni || [0.3, 0.5, 0.8];      // bassi, medi, alti
  var VOL_MUSICA = C.volumiMusica || [0.1, 0.22, 0.45];  // bassa, media, alta
  var ctx = null, uscita = null, rumore = null;
  var ultimo = {}, recenti = [];
  var CHIAVE = 'zars-opzioni';
  var opz = { suoni: 2, musica: 2 };        // 0 = spento, 1 = basso, 2 = medio, 3 = alto
  A.suonati = 0;                             // quanti effetti sono partiti (serve alle prove)

  // le preferenze restano su questo dispositivo (non nella partita)
  try {
    var salvate = JSON.parse(window.localStorage.getItem(CHIAVE) || 'null');
    if (salvate) {
      for (var k in opz) {
        if (typeof salvate[k] === 'boolean') opz[k] = salvate[k] ? 2 : 0;        // le preferenze della versione prima
        else if (typeof salvate[k] === 'number' && salvate[k] >= 0 && salvate[k] <= 3) opz[k] = Math.round(salvate[k]);
      }
    }
  } catch (e) { /* pazienza */ }
  function ricorda() { try { window.localStorage.setItem(CHIAVE, JSON.stringify(opz)); } catch (e) { /* pazienza */ } }

  A.opzioni = function () { return opz; };
  /* passa al livello dopo: spento -> basso -> medio -> alto -> spento */
  A.cambia = function (cosa) { return A.imposta(cosa, (opz[cosa] + 1) % 4); };
  A.imposta = function (cosa, livello) {
    opz[cosa] = livello;
    ricorda();
    accendi();
    volumi();
    if (cosa === 'musica') musica();
    if (cosa === 'suoni' && livello > 0) A.suona('fatto');
    return livello;
  };
  function volumi() {
    if (!ctx) return;
    uscita.gain.value = opz.suoni > 0 ? VOL_SUONI[opz.suoni - 1] : 0;
    if (mixMusica) mixMusica.gain.value = opz.musica > 0 ? VOL_MUSICA[opz.musica - 1] : 0;
  }

  /* I browser fanno partire l'audio solo dopo un tocco: questo lo "accende" */
  function accendi() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try { ctx = new AC(); } catch (e) { ctx = null; return false; }
      // gli effetti passano da un "limitatore": se ne partono tanti insieme non gracchiano
      var limite = ctx.createDynamicsCompressor();
      limite.threshold.value = -10; limite.knee.value = 6; limite.ratio.value = 12;
      limite.attack.value = 0.002; limite.release.value = 0.15;
      limite.connect(ctx.destination);
      uscita = ctx.createGain();
      uscita.connect(limite);
      mixMusica = ctx.createGain();
      mixMusica.connect(ctx.destination);
      volumi();
      // un secondo di rumore bianco, da riusare per i colpi di trapano
      var n = ctx.sampleRate;
      rumore = ctx.createBuffer(1, n, ctx.sampleRate);
      var d = rumore.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      // un colpetto muto: è il modo classico di "sbloccare" l'audio su iPhone
      try { var muto = ctx.createBufferSource(); muto.buffer = ctx.createBuffer(1, 1, 22050); muto.connect(ctx.destination); muto.start(0); } catch (e3) { /* ok */ }
    }
    // "suspended" = in attesa del primo tocco; su iPhone c'è anche "interrupted" (dopo una telefonata, per esempio)
    if (ctx.state !== 'running' && ctx.resume && !document.hidden) { try { ctx.resume(); } catch (e2) { /* ok */ } }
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
     GLI EFFETTI (per cambiarne uno basta cambiare le note qui;
     il quarto/quinto numero di ogni nota è il suo volume)
     ------------------------------------------------------------ */
  var SUONI = {
    tocco:      function (t) { nota(84, t, 0.035, 0.08); },
    apri:       function (t) { scala([72, 79], t, 0.04, 0.06, 0.08, 'triangle'); },
    segna:      function (t) { nota(67, t, 0.05, 0.11); },                                   // una roccia messa in fila
    togli:      function (t) { nota(64, t, 0.07, 0.10, 'square', 57); },
    rompi:      function (t) {                                                               // la roccia si rompe
      fruscio(t, 0.16, 0.42, 900, 0.8); fruscio(t + 0.03, 0.10, 0.24, 2600, 1);
      nota(45, t, 0.13, 0.30, 'triangle', 33);
    },
    prendi:     function (t) { nota(88, t, 0.05, 0.10); },
    raccolto:   function (t) { scala([76, 83], t, 0.05, 0.09, 0.14, 'triangle'); },
    filone:     function (t) { scala([76, 80, 83, 88], t, 0.06, 0.10, 0.11); },
    scoperta:   function (t) { scala([72, 76, 79], t, 0.07, 0.12, 0.14, 'triangle'); },
    costruisci: function (t) { nota(48, t, 0.10, 0.28, 'triangle', 40); fruscio(t, 0.06, 0.20, 500, 1); },
    fatto:      function (t) { scala([72, 79, 84], t, 0.08, 0.12, 0.11); },
    migliorato: function (t) { scala([74, 81, 86], t, 0.08, 0.12, 0.11); },
    livello:    function (t) {                                                               // il Nucleo sale di livello
      scala([60, 64, 67, 72], t, 0.11, 0.16, 0.13);
      nota(72, t + 0.46, 0.5, 0.11); nota(76, t + 0.46, 0.5, 0.10, 'triangle'); nota(79, t + 0.46, 0.5, 0.10, 'triangle');
    },
    premio:     function (t) { scala([84, 88, 91, 96], t, 0.05, 0.10, 0.10); },
    obiettivo:  function (t) { scala([79, 84], t, 0.09, 0.16, 0.11, 'triangle'); },
    colono:     function (t) { scala([69, 72], t, 0.09, 0.12, 0.10, 'triangle'); },
    avviso:     function (t) { nota(52, t, 0.09, 0.14); nota(52, t + 0.14, 0.09, 0.14); },
    no:         function (t) { nota(45, t, 0.13, 0.14, 'square', 41); },
    ricerca:    function (t) { scala([81, 85, 88, 93], t, 0.06, 0.12, 0.10, 'triangle'); },
    trapano:    function (t) { nota(57, t, 0.28, 0.11, 'sawtooth', 81); scala([76, 83], t + 0.3, 0.07, 0.12, 0.11); },
    faro:       function (t) { nota(48, t, 0.12, 0.2, 'triangle', 43); scala([67, 72, 76], t + 0.05, 0.09, 0.18, 0.12, 'triangle'); },   // un pezzo del Faro è fatto
    finale:     function (t) {                                                               // il Faro si accende: fanfara in do maggiore, come il tema
      scala([60, 64, 67, 72, 76, 79], t, 0.12, 0.2, 0.12);
      nota(72, t + 0.78, 0.9, 0.11); nota(76, t + 0.78, 0.9, 0.10, 'triangle'); nota(79, t + 0.78, 0.9, 0.10, 'triangle'); nota(84, t + 0.78, 0.9, 0.08, 'triangle');
      scala([84, 88, 91, 96], t + 1.25, 0.07, 0.14, 0.07);
    },
    nave:       function (t) { nota(45, t, 0.7, 0.14, 'sawtooth', 81); fruscio(t, 0.7, 0.26, 700, 0.6); scala([72, 76, 79, 84], t + 0.7, 0.09, 0.2, 0.13); }
  };
  var PAUSA = { rompi: 120, tocco: 40, prendi: 60, raccolto: 90 };      // millisecondi minimi tra due suoni uguali

  A.suona = function (nome) {
    if (opz.suoni <= 0 || !SUONI[nome]) return;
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
     Il file viene scaricato e "srotolato" in memoria una volta sola,
     poi gira a ripetizione. Se ce n'è più di uno, suonano in fila.
     ------------------------------------------------------------ */
  var mixMusica = null, nastro = null, sorgente = null, partitaA = 0, daDove = 0;
  var indice = 0, caricando = false, ripiego = null;
  A.haMusica = function () { return !!(C.musica && C.musica.length); };
  function posizione() {                              // a che secondo del brano siamo
    if (!sorgente || !nastro || !ctx) return daDove;
    return (daDove + Math.max(0, ctx.currentTime - partitaA)) % nastro.duration;
  }
  A.statoMusica = function () {                       // serve alle prove
    if (ripiego) return { accesa: !ripiego.paused, secondi: ripiego.currentTime, giro: ripiego.loop, modo: 'file' };
    return { accesa: !!sorgente && !!ctx && ctx.state === 'running', secondi: posizione(), giro: !!sorgente && sorgente.loop, modo: 'mixer' };
  };

  function ferma() {
    if (sorgente) { daDove = posizione(); try { sorgente.onended = null; sorgente.stop(); } catch (e) { /* era già ferma */ } sorgente = null; }
    if (ripiego) ripiego.pause();
  }
  function parti() {
    if (!nastro || sorgente || opz.musica <= 0) return;
    sorgente = ctx.createBufferSource();
    sorgente.buffer = nastro;
    sorgente.loop = C.musica.length === 1;            // un brano solo: gira all'infinito
    sorgente.connect(mixMusica);
    if (!sorgente.loop) {
      sorgente.onended = function () { sorgente = null; nastro = null; daDove = 0; indice = (indice + 1) % C.musica.length; carica(); };
    }
    if (!(daDove >= 0) || daDove >= nastro.duration) daDove = 0;
    sorgente.start(0, daDove);                        // riparte da dove era rimasta
    partitaA = ctx.currentTime;
  }
  function carica() {
    if (caricando || nastro) return;
    caricando = true;
    var richiesta = new XMLHttpRequest();
    richiesta.open('GET', C.musica[indice], true);
    richiesta.responseType = 'arraybuffer';
    richiesta.onload = function () {
      if (richiesta.status && richiesta.status !== 200) { caricando = false; usaRipiego(); return; }
      ctx.decodeAudioData(richiesta.response, function (buf) { nastro = buf; caricando = false; parti(); },
        function () { caricando = false; usaRipiego(); });
    };
    richiesta.onerror = function () { caricando = false; usaRipiego(); };
    try { richiesta.send(); } catch (e) { caricando = false; usaRipiego(); }
  }
  /* Se il file non si riesce a "srotolare" (per esempio aprendo il gioco dal disco),
     lo faccio suonare al browser alla vecchia maniera.                              */
  function usaRipiego() {
    if (ripiego || opz.musica <= 0) return;
    ripiego = new window.Audio();
    ripiego.loop = C.musica.length === 1;
    ripiego.src = C.musica[indice];
    ripiego.addEventListener('ended', function () {
      indice = (indice + 1) % C.musica.length;
      ripiego.src = C.musica[indice];
      var p2 = ripiego.play(); if (p2 && p2.catch) p2.catch(function () { /* al prossimo tocco */ });
    });
    musica();
  }
  function musica() {
    if (!A.haMusica() || !ctx) return;
    volumi();
    if (opz.musica <= 0 || document.hidden) { if (opz.musica <= 0) ferma(); else if (ripiego) ripiego.pause(); return; }
    if (ripiego) {
      ripiego.volume = VOL_MUSICA[opz.musica - 1];
      if (ripiego.paused) { var p = ripiego.play(); if (p && p.catch) p.catch(function () { /* serve un tocco */ }); }
      return;
    }
    if (!nastro) carica(); else parti();
  }

  /* ------------------------------------------------------------
     QUANDO L'AUDIO SI INCANTA
     Su iPhone, dopo essere usciti da Safari e rientrati (o dopo una telefonata),
     il mixer a volte resta muto anche se dice di essere acceso. Per accorgermene
     guardo il suo orologio: se tra un tocco e l'altro non è andato avanti, è
     incantato. Allora lo butto e ne faccio uno nuovo, e la musica riparte da
     dov'era. Va fatto durante un tocco: è l'unico momento in cui il telefono
     lascia partire l'audio.
     ------------------------------------------------------------ */
  var visto = null;            // { quando, tempo }: l'ultima volta che ho guardato l'orologio del mixer
  var ultimoRifatto = 0;
  A.rifatti = 0;               // quante volte è stato rifatto (serve alle prove)
  function rifai() {
    daDove = posizione();
    if (sorgente) { try { sorgente.onended = null; sorgente.stop(); } catch (e) { /* ok */ } sorgente = null; }
    var vecchio = ctx;
    ctx = null; uscita = null; mixMusica = null; rumore = null;
    try { if (vecchio && vecchio.close) vecchio.close(); } catch (e2) { /* ok */ }
    A.rifatti++;
    ultimoRifatto = Date.now();
    accendi();
    musica();
  }
  function salute() {
    if (!ctx || document.hidden) { visto = null; return; }
    var ora = Date.now();
    if (visto && ora - visto.quando < 350) return;                   // troppo presto per giudicare
    if (visto && ora - ultimoRifatto > 1500) {
      var fermo = ctx.currentTime <= visto.tempo + 0.005;
      if (ctx.state !== 'running' || fermo) rifai();
    }
    visto = ctx ? { quando: ora, tempo: ctx.currentTime } : null;
  }
  /* per le prove: finge il guasto dell'iPhone (mixer fermo che non riparte più) */
  A.guasta = function () {
    if (!ctx) return;
    try { ctx.suspend(); } catch (e) { /* ok */ }
    ctx.resume = function () { return { then: function () {}, catch: function () {} }; };
  };

  /* ------------------------------------------------------------
     COLLEGAMENTI: il primo tocco accende l'audio, e ogni cosa che
     succede nel gioco fa il suo suono
     ------------------------------------------------------------ */
  function aOgniTocco(e) {
    accendi();
    if (e.type !== 'pointerdown') salute();           // il controllo vero si fa quando il dito si alza
    musica();
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, aOgniTocco, { passive: true }); });
  // quando la pagina non si vede, silenzio; quando torna, si riparte
  function esce() {
    visto = null;
    if (!ctx) return;
    if (ctx.suspend) { try { ctx.suspend(); } catch (e) { /* ok */ } }
    if (ripiego) ripiego.pause();
  }
  function torna() {
    if (!ctx || document.hidden) return;
    accendi();                 // provo subito (non sempre il telefono lo permette senza un tocco)...
    musica();
    visto = { quando: Date.now(), tempo: ctx.currentTime };       // ...e al prossimo tocco controllo se è ripartito davvero
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) esce(); else torna(); });
  window.addEventListener('pageshow', torna);
  window.addEventListener('focus', torna);
  window.addEventListener('pagehide', esce);

  Z.on('scavata', function () { A.suona('rompi'); });
  Z.on('filone', function () { A.suona('filone'); });
  Z.on('scoperta', function (d) { if (d.ris !== 'regolite') A.suona('scoperta'); });
  Z.on('costruito', function (d) { A.suona(d.nuovo ? 'fatto' : 'migliorato'); });
  Z.on('nucleo', function () { A.suona('livello'); });
  Z.on('trapano', function () { A.suona('trapano'); });
  Z.on('nave', function () { A.suona('nave'); });
  Z.on('partenza', function () { A.suona('trapano'); });
  Z.on('arrivo', function (d) { A.suona(d.nuovo ? 'nave' : 'fatto'); });
  Z.on('missione', function () { A.suona('premio'); });
  Z.on('colono', function () { A.suona('colono'); });
  Z.on('fame', function (d) { if (d.on) A.suona('avviso'); });
  Z.on('ricerca', function () { A.suona('ricerca'); });

})(window.ZARS = window.ZARS || {});
