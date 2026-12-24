/* ZARS — l'interfaccia: barra in alto, obiettivo, pannello,
   messaggi, menu, e i tocchi sulla scena.                     */
(function (Z) {
  'use strict';

  var UI = Z.UI = {};
  var C = Z.CONFIG, G = Z.Game, W = Z.World;
  function $(id) { return document.getElementById(id); }

  var sel = null;               // la cella selezionata { x, y }
  var selRis = null;            // oppure la risorsa di cui si guarda il quadro (tocco sulla barra in alto)
  var selLista = null;          // oppure l'elenco di tutti gli edifici di un tipo: { t: 'fonderia' }
  var PLURALE = { cupola: 'Cupole', alloggio: 'Alloggi', fonderia: 'Fonderie', magazzino: 'Magazzini', officina: 'Officine',
    laboratorio: 'Laboratori', serra: 'Serre idroponiche', robot: 'Stazioni robot', trivella: 'Trivelle', molo: 'Moli' };
  var ultimoPannello = null;
  var occupatoFino = 0;         // non ridisegnare il pannello mentre lo si tocca
  var confermaSmonta = 0, confermaReset = 0;
  var conto = 0, contoBarre = 0;
  var ultimoToast = '', ultimoToastQuando = 0, ultimaFame = -999;
  var laterale = false;
  var mappaAperta = false, chiaveMappa = '';
  function nomeAst(id) { return C.asteroidi[id] ? C.asteroidi[id].nome : id; }
  function secondi(t) { return Z.num(Math.ceil(t)) + 's'; }

  UI.selezione = function () { return sel; };
  function suono(nome) { if (Z.Audio) Z.Audio.suona(nome); }
  var eraFatto = false;         // per suonare una volta sola quando un obiettivo è pronto

  /* ------------------------------------------------------------
     PEZZETTI DI HTML
     ------------------------------------------------------------ */
  function ic(id, classe) { return '<img class="ic' + (classe ? ' ' + classe : '') + '" src="' + Z.Icons.url(id) + '" alt="">'; }
  function nomeRis(r) { return C.risorse[r] ? C.risorse[r].nome : r; }
  function quanto(a, r) { return Math.floor(a.ris[r] || 0); }

  /* un costo con le iconcine; rosso quello che manca */
  function costo(a, c) {
    a = G.casa();                 // tutto si paga dal magazzino di Casa, anche quello che costruisci lontano
    var h = '<span class="costo">', vuoto = true, cap = G.capienza(a);
    for (var r in c) {
      vuoto = false;
      h += '<span class="c' + (quanto(a, r) >= c[r] ? '' : ' no') + (c[r] > cap ? ' troppo' : '') + '" data-act="info" data-r="' + r + '">' + ic(r) + Z.corto(c[r]) + '</span>';
    }
    if (vuoto) return '';
    h += '</span>';
    if (G.spazioManca(a, c).length) h += '<small class="blocco">Non ci sta in magazzino: servono Magazzini più grandi.</small>';
    return h;
  }
  function soloIcone(c) {
    var h = '';
    for (var r in c) h += '<span class="c">' + ic(r) + Z.corto(c[r]) + '</span>';
    return h;
  }
  /* ogni quanto esce un pezzo: "1 ogni 3s", oppure "12 al secondo" quando va più svelto di così */
  function ritmo(ciclo) {
    return ciclo >= 0.95 ? '1 ogni <b>' + Z.num(ciclo) + 's</b>' : '<b>' + Z.num(1 / ciclo) + '</b> al secondo';
  }
  function barra(chiave, classe) { return '<div class="bar' + (classe ? ' ' + classe : '') + '"><i data-bar="' + chiave + '"></i></div>'; }
  function testa(titolo, sotto) {
    return '<div class="ptesta"><div class="ptit">' + titolo + (sotto ? ' <span class="plvl">' + sotto + '</span>' : '') +
      '</div><button class="pchiudi" data-act="chiudi" aria-label="Chiudi">&#10005;</button></div>';
  }
  function bottone(testo, act, opz) {
    opz = opz || {};
    var h = '<button class="btn' + (opz.classe ? ' ' + opz.classe : '') + (opz.spento ? ' off' : '') + '" data-act="' + act + '"';
    for (var k in (opz.dati || {})) h += ' data-' + k + '="' + opz.dati[k] + '"';
    return h + '>' + testo + (opz.sotto ? '<small>' + opz.sotto + '</small>' : '') + '</button>';
  }

  /* ------------------------------------------------------------
     I FLUSSI: quanto entra e quanto esce al minuto, e perché qualcosa è fermo
     ------------------------------------------------------------ */
  function alMinuto(x) { var n = x * 60; return n >= 100 ? Z.corto(Math.round(n)) : Z.num(n); }
  function motivo(x) {
    switch (x.perche) {
      case 'vuoto': return 'non ha lavoratori';
      case 'cantiere': return 'è in cantiere';
      case 'manca': return 'manca ' + nomeRis(x.manca).toLowerCase();
      case 'piena': return 'il magazzino è pieno';
      case 'basta': return 'ha già raggiunto il limite che le hai dato';
      case 'ghiaccio': return 'il ghiaccio rimasto serve alle piante';
      case 'aMano': return 'senza colono si raccoglie solo a mano';
      case 'moloCasa': return 'manca il Molo a Casa';
    }
    return 'è ferma';
  }
  function fraseFermo(v, x) {
    return v.nome + (x.n < v.n ? ' (' + x.n + ' su ' + v.n + ')' : '') + ': ' + motivo(x) + '.';
  }
  /* l'avviso semplice: perché una risorsa è ferma al tetto, o perché è finita */
  function avvisoRisorsa(q) {
    var nome = nomeRis(q.ris), fermiC = [], fermiP = [];
    q.consuma.forEach(function (v) { v.fermi.forEach(function (x) { if (!(x.perche === 'manca' && x.manca === q.ris)) fermiC.push(fraseFermo(v, x)); }); });
    q.produce.forEach(function (v) { v.fermi.forEach(function (x) { if (x.perche !== 'piena') fermiP.push(fraseFermo(v, x)); }); });
    var numeri = 'entra +' + alMinuto(q.entra) + '/min, esce −' + alMinuto(q.esce) + '/min';
    if (q.pieno) {
      if (!q.consuma.length) return '<b>' + nome + ' al tetto:</b> ' + numeri + '. Nessuno la consuma di continuo: si spende costruendo e migliorando.';
      if (fermiC.length) return '<b>' + nome + ' al tetto:</b> ' + numeri + '. ' + fermiC[0];
      return '<b>' + nome + ' al tetto:</b> ' + numeri + '. Ne arriva più di quanta ne usi: chi la produce si ferma da solo. Per usarla di più servono più macchine (o più lavoratori) che la consumano.';
    }
    if (q.vuoto) {
      if (fermiP.length) return '<b>' + nome + ' finita:</b> ' + numeri + '. ' + fermiP[0];
      if (!q.produce.length) return '<b>' + nome + ' finita:</b> nessuno la sta producendo.';
      return '<b>' + nome + ' finita:</b> ' + numeri + '. Ne serve più di quanta ne arriva: migliora chi la produce, o dagli più lavoratori.';
    }
    return '';
  }
  function righeFlusso(lista, segno) {
    var h = '';
    lista.forEach(function (v) {
      var quanti = v.fermi.reduce(function (t, x) { return t + x.n; }, 0);
      var fermi = v.fermi.map(function (x) { return (v.n > 1 ? x.n + ' su ' + v.n + ': ' : '') + motivo(x); }).join(' · ');
      h += '<div class="riga flusso' + (quanti >= v.n ? ' chiusa' : '') + '"><div class="rtesto"><b>' + v.nome + (v.n > 1 ? ' <span class="cnt">×' + v.n + '</span>' : '') + '</b>' +
        (fermi ? '<small class="blocco">' + fermi + '</small>' : '') + '</div><span class="quanto">' +
        (v.quanto > 0 ? segno + alMinuto(v.quanto) + '<small>/min</small>' : 'ferma') + '</span></div>';
    });
    return h;
  }
  /* il quadro di una risorsa: si apre toccandola nella barra in alto */
  function pannelloRisorsa(r) {
    var q = G.flussi(r);
    var h = testa(ic(r) + ' ' + nomeRis(r));
    h += '<p class="pdesc">' + C.risorse[r].desc + '</p>';
    h += '<div class="dati"><span>A Casa <b>' + Z.corto(q.ho) + '</b> su ' + Z.corto(q.spazio) + '</span>' +
      '<span>Entra <b class="su">+' + alMinuto(q.entra) + '</b>/min</span><span>Esce <b class="giu">−' + alMinuto(q.esce) + '</b>/min</span></div>';
    var av = avvisoRisorsa(q);
    if (av) h += '<p class="nota avviso">' + av + '</p>';
    if (r === 'cibo') h += '<p class="nota">' + testoBilancio(G.casa()) + '</p>';
    h += '<div class="sez">Chi la produce</div>' + (q.produce.length ? righeFlusso(q.produce, '+') : '<p class="nota">Adesso nessuno.</p>');
    h += '<div class="sez">Chi la consuma</div>' + (q.consuma.length ? righeFlusso(q.consuma, '−') : '<p class="nota">Nessuno di continuo: serve per costruire e migliorare.</p>');
    h += '<p class="nota">I numeri sono "al minuto", con i lavoratori di adesso.</p>';
    return h;
  }
  /* la riga "al minuto" dentro il pannello di un edificio */
  function testoFlusso(a, b) {
    var f = G.flussoEdificio(b, a), dentro = [], fuori = [], k;
    for (k in f.usa) if (f.usa[k] > 0) dentro.push('<span class="giu">−' + alMinuto(f.usa[k]) + '</span>' + ic(k));
    for (k in f.fa) if (f.fa[k] > 0) fuori.push('<span class="su">+' + alMinuto(f.fa[k]) + '</span>' + ic(k));
    if (!dentro.length && !fuori.length) return '';
    return '<div class="dati flussi"><span>Al minuto: ' + dentro.join(' ') + (dentro.length && fuori.length ? ' → ' : '') + fuori.join(' ') + '</span>' +
      (f.fermo ? '<span class="blocco">Adesso ferma: ' + motivo({ perche: f.fermo, manca: f.manca }) + '</span>' : (f.aMano ? '<span>(raccogliendo a mano)</span>' : '')) + '</div>';
  }

  /* ------------------------------------------------------------
     MESSAGGI (toast) E FINESTRE
     ------------------------------------------------------------ */
  function toast(html, tipo) {
    var ora = performance.now();
    if (html === ultimoToast && ora - ultimoToastQuando < 1800) return;
    ultimoToast = html; ultimoToastQuando = ora;
    var box = $('toasts');
    while (box.children.length >= 3) box.removeChild(box.firstChild);
    var t = document.createElement('div');
    t.className = 'toast' + (tipo ? ' ' + tipo : '');
    t.innerHTML = html;
    box.appendChild(t);
    setTimeout(function () { t.classList.add('via'); }, tipo === 'lungo' ? 6500 : 3600);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, tipo === 'lungo' ? 7000 : 4100);
  }
  UI.toast = toast;

  function finestra(html) {
    var m = $('modal');
    m.innerHTML = '<div class="carta">' + html + '</div>';
    m.classList.remove('hidden');
  }
  function chiudiFinestra() { $('modal').classList.add('hidden'); $('modal').innerHTML = ''; mappaAperta = false; }

  function spiega(r) {
    if (!r || r.ok) return;
    if (r.perche !== 'niente') suono('no');
    switch (r.perche) {
      case 'costo':
        if (r.spazio && r.spazio.length) {
          toast('Non ci sta in magazzino: ' + r.spazio.map(function (m) { return ic(m.ris) + Z.corto(m.n) + ' ' + nomeRis(m.ris); }).join(', ') +
            ' (ora lo spazio è ' + Z.corto(r.spazio[0].spazio) + '). Costruisci o migliora un Magazzino.', 'no');
        } else {
          var inPausa = null;                       // una macchina che fa proprio quello che manca, ferma per il suo limite
          r.manca.forEach(function (m) {
            G.casa().edifici.forEach(function (e) {
              var rc = C.ricette[e.t] && e.lvl > 0 ? G.ricetta(e) : null;
              if (rc && rc.a[m.ris] && e.stato === 'basta') inPausa = { ris: m.ris, nome: C.edifici[e.t].nome };
            });
          });
          toast('Ti manca: ' + r.manca.map(function (m) { return ic(m.ris) + Z.corto(m.n) + ' ' + nomeRis(m.ris); }).join(', ') +
            (inPausa ? '. La ' + inPausa.nome + ' che fa ' + nomeRis(inPausa.ris).toLowerCase() + ' è in pausa: ha raggiunto il suo limite. Alzalo dal suo pannello ("Fermati quando ne hai").' : ''), inPausa ? 'lungo' : 'no');
        }
        break;
      case 'limite': toast('Ne puoi avere al massimo ' + r.max + '. Fai salire di livello il Nucleo.', 'no'); break;
      case 'bloccato': toast('Si sblocca con il Nucleo al livello ' + r.livello + '.', 'no'); break;
      case 'nucleo': toast('Prima porta il Nucleo al livello ' + r.livello + '.', 'no'); break;
      case 'coloni': toast('Non hai coloni liberi. Costruisci o migliora un Alloggio.', 'no'); break;
      case 'laboratorio': toast('Per questa ricerca serve il Laboratorio al livello ' + r.livello + '.', 'no'); break;
      case 'cupola': toast('Per coltivare ' + r.coltura.toLowerCase() + ' qui, prima porta questo edificio al livello ' + r.livello + '.', 'no'); break;
      case 'coda': toast('La fila è piena. Aspetta un attimo.', 'no'); break;
      case 'lontana': toast('Troppo lontana: scava prima le rocce vicine.', 'no'); break;
      case 'dura':
        toast(C.trapani[r.serve] ? 'Roccia troppo dura: serve il ' + C.trapani[r.serve].nome + '. Si costruisce dal Nucleo, a Casa.'
                                 : 'Roccia durissima: per questa servirà un trapano che non esiste ancora.', 'no');
        break;
      case 'acerbo': toast('Non è ancora pronto.', 'no'); break;
      case 'nave': toast('L\'Hangar con la navicella non si smonta.', 'no'); break;
      case 'briciola':
        toast(r.inVolo ? 'Briciola è in volo con la navicella verso ' + nomeAst(r.dove) + '.'
                       : 'Briciola è su ' + nomeAst(r.dove) + ' con la navicella. Richiamala dalla Mappa.', 'no');
        break;
      case 'limiteQui': toast('Qui ce ne stanno al massimo ' + r.max + '.', 'no'); break;
      case 'moloCasa': toast('Prima serve un Molo a Casa: è lì che arrivano i razzetti.', 'no'); break;
      case 'moloQui': toast('Prima serve un Molo su questo asteroide.', 'no'); break;
      case 'rotte': toast('Il Molo di Casa regge ' + r.max + (r.max === 1 ? ' rotta' : ' rotte') + '. Miglioralo per collegare un altro asteroide.', 'no'); break;
      case 'serveNave': toast('Per costruire il primo Molo qui deve esserci la navicella.', 'no'); break;
      case 'soloRobot': toast(ic('robot') + 'Qui fa troppo caldo per i coloni: possono venire solo i robot, e sono già tutti partiti. Costruisci o migliora una Stazione robot.', 'no'); break;
      case 'squadraPiena': toast('Qui ci stanno al massimo ' + r.max + ' lavoratori. Migliora questo Molo.', 'no'); break;
      case 'squadraVuota': toast('Qui non c\'è nessuno libero: manda altri lavoratori dal Molo.', 'no'); break;
      case 'moloUsato': toast('Il Molo di Casa serve ai razzetti: prima smonta i Moli lontani.', 'no'); break;
      case 'hangar': toast('Troppo lontano: serve l\'Hangar al livello ' + r.livello + '.', 'no'); break;
      case 'senzaNave': toast('Prima costruisci la navicella nell\'Hangar.', 'no'); break;
      case 'inVolo': toast('La navicella è già in volo.', 'no'); break;
    }
  }

  /* ------------------------------------------------------------
     BARRA IN ALTO
     ------------------------------------------------------------ */
  /* La barra si aggiorna "sul posto": i riquadri si creano una volta sola e poi
     cambia solo il numero scritto dentro. Riscriverla tutta di continuo (lo faceva
     una ventina di volte al secondo) su iPhone faceva perdere i tocchi sui tasti. */
  var riquadri = {}, ordineRis = null, ultimoStato = null, ultimaPausa = null, ultimaVel = null;
  var DISEGNO_PAUSA = '<svg viewBox="0 0 8 8"><path d="M1 0h2v8h-2zM5 0h2v8h-2z" fill="currentColor"/></svg>';
  var DISEGNO_VIA = '<svg viewBox="0 0 8 8"><path d="M1 0h2v1h2v2h2v2h-2v2h-2v1h-2z" fill="currentColor"/></svg>';

  var stivaNodo = null, stivaScritto = null, stivaEl = null;
  var statiRis = {}, giriStato = 0;
  function barraRisorse() {
    var a = G.casa(), qui = G.A(), st = Z.state, cap = G.capienza(a), r;
    // 1. le risorse
    var ordine = '';
    for (r in C.risorse) if (st.scoperte[r]) ordine += r + ',';
    if (ordine !== ordineRis) {                       // ne è stata scoperta una nuova: solo adesso rifaccio i riquadri
      ordineRis = ordine; riquadri = {};
      var h = '';
      for (r in C.risorse) if (st.scoperte[r]) h += '<button class="chip" data-r="' + r + '">' + ic(r) + '<b> </b></button>';
      $('res').innerHTML = h;
      var l = $('res').children;
      for (var i = 0; i < l.length; i++) riquadri[l[i].dataset.r] = { el: l[i], testo: l[i].querySelector('b').firstChild, scritto: null, pieno: null };
    }
    if (++giriStato % 5 === 1) statiRis = G.statoRisorse();           // una volta al secondo: chi è finito e blocca una macchina
    for (r in riquadri) {
      var q = riquadri[r], n = quanto(a, r), scritto = Z.corto(n), pieno = n >= cap, vuoto = statiRis[r] === 'vuoto';
      if (q.scritto !== scritto) { q.scritto = scritto; q.testo.nodeValue = scritto; }
      if (q.pieno !== pieno) {
        q.pieno = pieno; q.el.classList.toggle('pieno', pieno);
        if (pieno && !st.visti.tetto && r !== 'cibo' && st.tempo > 60) {        // la prima volta: si spiega che toccandola si vede perché
          st.visti.tetto = true;
          toast(ic(r) + '<b>' + nomeRis(r) + ' è al tetto</b> (bordo arancione). Toccala in alto: ti dice quanta ne entra, quanta ne esce e chi è fermo.', 'lungo');
        }
      }
      if (q.vuoto !== vuoto) {
        q.vuoto = vuoto; q.el.classList.toggle('vuoto', vuoto);
        if (vuoto && !st.visti.finita && st.tempo > 60) {
          st.visti.finita = true;
          toast(ic(r) + '<b>' + nomeRis(r) + ' è finita</b> e una macchina la aspetta (bordo rosso). Toccala in alto per vedere chi la produce e chi la consuma.', 'lungo');
        }
      }
    }
    // 2. Nucleo e coloni: si riscrivono solo quando cambiano davvero
    var lvl = G.livelloNucleo(), letti = G.letti(a), lib = G.liberi(a), rob = G.robot(a);
    var fuori = qui.id !== 'casa', naveQui = fuori && G.briciolaQui(qui);
    var chiave = lvl + '|' + letti + '|' + a.pop + '|' + lib + '|' + rob + '|' + (a.fame ? 1 : 0) + '|' + qui.id + '|' + naveQui + '|' + G.stivaMax();
    if (chiave !== ultimoStato) {
      ultimoStato = chiave;
      var hs;
      stivaNodo = null; stivaScritto = null; stivaEl = null;
      if (fuori) {
        hs = '<button class="chip dove" data-r="_mappa">' + nomeAst(qui.id) + '</button>';
        if (naveQui) hs += '<button class="chip stv" data-r="_stiva">' + ic('stiva') + '<b> </b><small>/' + G.stivaMax() + '</small></button>';
      } else {
        hs = '<button class="chip nuc" data-r="_nucleo"><span class="lungo">Nucleo </span>' + ic('nucleo', 'corto') + '<b>' + lvl + '</b></button>';
        if (letti > 0 || a.pop > 0) {
          hs += '<button class="chip col' + (a.fame ? ' fame' : '') + '" data-r="_coloni">' + ic('colono') + '<b>' + a.pop + '</b>' +
            (rob > 0 ? ic('robot') + '<b>' + rob + '</b>' : '') +
            (lib > 0 ? '<small>' + lib + '<i>' + (lib === 1 ? ' libero' : ' liberi') + '</i></small>' : '') + '</button>';
        }
      }
      $('stato').innerHTML = hs;
      stivaEl = $('stato').querySelector('.stv');
      if (stivaEl) stivaNodo = stivaEl.querySelector('b').firstChild;
    }
    if (stivaNodo) {                               // la stiva cambia spesso mentre scavi: tocco solo il numero
      var sn = String(G.stivaOra());
      if (sn !== stivaScritto) { stivaScritto = sn; stivaNodo.nodeValue = sn; stivaEl.classList.toggle('pieno', G.stivaPiena()); }
    }
    // il tasto della Mappa compare quando hai la navicella
    if ($('btnMap').classList.contains('hidden') === !!st.nave) { $('btnMap').classList.toggle('hidden', !st.nave); misura(); }
    $('btnMap').classList.toggle('on', G.inVolo());
    // 3. pausa e velocità
    if (ultimaPausa !== !!st.pausa) {
      ultimaPausa = !!st.pausa;
      $('btnPause').classList.toggle('on', ultimaPausa);
      $('btnPause').innerHTML = ultimaPausa ? DISEGNO_VIA : DISEGNO_PAUSA;
    }
    if (ultimaVel !== st.velocita) {
      ultimaVel = st.velocita;
      $('btnSpeed').textContent = '×' + st.velocita;
      $('btnSpeed').classList.toggle('on', st.velocita > 1);
    }
  }

  /* L'obiettivo. Il tasto col taccuino (in alto, accanto alla pausa) apre e chiude
     la striscia grande. Da chiusa non occupa spazio: quando un obiettivo è pronto
     il tasto prende il bordo giallo e un numerino.                                */
  var chiaveMis = null, misDaRifare = true, misProg = null, misBarra = null, misScritto = null, primaMis = true;
  function barraMissione() {
    var info = G.missione(), st = Z.state;
    var aperto = st.taccuino !== false;
    var pronto = !!(info && info.fatto);
    if (pronto && !eraFatto && !primaMis) suono('obiettivo');
    eraFatto = pronto; primaMis = false;
    var chiave = (info ? info.indice : 'fine') + '|' + pronto + '|' + aperto;
    if (chiave !== chiaveMis || misDaRifare) {
      chiaveMis = chiave; misDaRifare = false;
      var h = '', x = '<button class="mis-x" data-act="chiudi-mis" aria-label="Chiudi">&#10005;</button>';
      if (aperto) {
        if (!info) {
          h = '<div class="mis finita" data-act="finale"><div class="mis-t"><b>Il Faro di Zars è acceso</b>' + x + '</div>' +
            '<div class="mis-d">Hai finito Zars! La colonia resta tua. Tocca qui per rivedere il finale.</div></div>';
        } else if (pronto) {
          h = '<div class="mis fatto" data-act="ritira"><div class="mis-t"><span class="mis-n">' + (info.indice + 1) + '/' + info.totale + '</span><b>' + info.m.titolo + '</b>' + x + '</div>' +
            '<div class="mis-d">Fatto! Tocca qui per il premio ' + soloIcone(info.m.premio) + '</div></div>';
        } else {
          h = '<div class="mis"><div class="mis-t"><span class="mis-n">' + (info.indice + 1) + '/' + info.totale + '</span><b>' + info.m.titolo + '</b>' +
            (info.n > 1 ? '<span class="mis-p"> </span>' : '') + x + '</div>' +
            '<div class="mis-d">' + info.m.testo + '</div>' +
            (info.n > 1 ? '<div class="bar"><i></i></div>' : '') + '</div>';
        }
      }
      $('mission').innerHTML = h;
      var pr = $('mission').querySelector('.mis-p');
      misProg = pr ? pr.firstChild : null;
      misBarra = $('mission').querySelector('.bar > i');
      misScritto = null;
      $('btnTask').classList.toggle('fatto', pronto);
      $('btnTask').classList.toggle('aperto', aperto);
      misura();
    }
    if (info && !pronto && misProg) {                 // l'avanzamento cambia spesso: tocco solo il numero e la barretta
      var scritto = info.ora + '/' + info.n;
      if (scritto !== misScritto) {
        misScritto = scritto;
        misProg.nodeValue = scritto;
        if (misBarra) misBarra.style.width = Math.round(info.ora / info.n * 100) + '%';
      }
    }
  }

  /* ------------------------------------------------------------
     PANNELLO
     ------------------------------------------------------------ */
  function sbloccaTesto(lvl) {
    var n = C.nucleo[lvl], prima = C.nucleo[lvl - 1] || { massimi: {} };
    if (!n) return [];
    var righe = [], nuovi = [], piu = [];
    for (var t in n.massimi) {
      var p = (prima.massimi || {})[t] || 0;
      if (!p) nuovi.push(C.edifici[t].nome);
      else if (n.massimi[t] > p) piu.push(C.edifici[t].nome);
    }
    if (nuovi.length) righe.push('Edifici nuovi: <b>' + nuovi.join(', ') + '</b>');
    var colt = [];
    for (var c in C.colture) if (C.colture[c].nucleo === lvl) colt.push(C.colture[c].nome);
    if (colt.length) righe.push('Colture nuove: <b>' + colt.join(', ') + '</b>');
    var ric = [];
    for (var tm in C.ricette) C.ricette[tm].forEach(function (r) { if (r.nucleo === lvl) ric.push(r.nome); });
    if (ric.length) righe.push('Ricette nuove: <b>' + ric.join(', ') + '</b>');
    C.trapani.forEach(function (tr) { if (tr && tr.nucleo === lvl) righe.push('Si può costruire il <b>' + tr.nome + '</b>'); });
    if (lvl === C.faro.nucleo) righe.push('Si può cominciare il <b>Faro di Zars</b>, l\'ultimo progetto (tocca il Nucleo)');
    if (piu.length) righe.push('Ne puoi avere di più: ' + piu.join(', '));
    righe.push('Gli edifici possono salire al livello ' + lvl);
    righe.push('Spazio per ogni risorsa: ' + Z.corto(prima.capienza || 0) + ' → ' + Z.corto(n.capienza));
    if (n.bonus > (prima.bonus || 1)) righe.push('Macchine, trivelle e laboratorio più veloci: +' + Math.round((n.bonus - 1) * 100) + '%');
    return righe;
  }

  function effetto(b) {
    var d = C.edifici[b.t], l = b.lvl, parti = [];
    function numero(v) { return Z.corto(v); }
    function passa(nome, lista, fmt) {
      if (lista && lista[l] != null && lista[l] !== lista[l - 1]) parti.push(nome + ': ' + (fmt || numero)(lista[l - 1]) + ' → ' + (fmt || numero)(lista[l]));
    }
    passa('Orti', d.orti); passa('Letti', d.letti); passa('Spazio in più', d.capienza); passa('Robot', d.robot);
    passa('Stiva', d.stiva); passa('Motore', d.motore, function (v) { return '×' + Z.num(v); });
    if (b.t === 'molo') {
      if (G.dove(b).id === 'casa') passa('Rotte', d.rotte);
      else { passa('Il razzetto porta', d.portata, function (v) { return Z.corto(v) + '/min'; }); passa('Deposito', d.deposito); passa('Posti per i lavoratori', d.squadra); }
    }
    passa('Velocità', d.velocita, function (v) { return '×' + Z.num(v); });
    passa(b.t === 'laboratorio' ? '1 dato ogni' : '1 pezzo ogni', d.ciclo, function (v) { return (v < 1 ? v.toFixed(2).replace('.', ',') : Z.num(v)) + 's'; });
    if (typeof d.lavoratori === 'object') passa('Posti di lavoro', d.lavoratori);
    return parti.join(' · ');
  }

  function rigaLavoratori(a, b, def) {
    var posti = G.postiLavoro(b);
    if (!posti) return '';
    var lib = G.liberi(a), w = b.w || 0, casa = a.id === 'casa';
    var liberi = casa ? 'Liberi: ' + lib : 'In trasferta liberi: ' + lib + (lib ? '' : ' (mandane dal Molo)');
    if (posti === 1) {
      if (w > 0) {
        return '<div class="riga">' + ic('colono', 'grande') + '<div class="rtesto"><b>Un colono lavora qui</b><small>Fa tutto da solo.</small></div>' +
          bottone('Togli', 'togli', { classe: 'sec' }) + '</div>';
      }
      return '<div class="riga">' + ic('colono', 'grande spento') + '<div class="rtesto"><b>Nessun colono</b><small>' + (casa ? 'Coloni liberi: ' + lib : liberi) + '</small></div>' +
        bottone('Assegna', 'assegna', { spento: lib <= 0 }) + '</div>';
    }
    return '<div class="riga">' + ic('colono', 'grande' + (w ? '' : ' spento')) + '<div class="rtesto"><b>Al lavoro qui: ' + w + ' su ' + posti + '</b><small>' +
      (w > 1 ? 'In ' + w + ' vanno ' + w + ' volte più in fretta.' : 'Ogni lavoratore in più = più velocità.') + ' ' + liberi + '</small></div>' +
      '<div class="passi"><button class="btn sec' + (w <= 0 ? ' off' : '') + '" data-act="togli">−</button>' +
      '<button class="btn' + (w >= posti || lib <= 0 ? ' off' : '') + '" data-act="assegna">+</button></div></div>' +
      (posti >= 4 ? '<div class="due-tasti stretti">' + bottone('Nessuno', 'togli-tutti', { classe: 'sec sottile', spento: w <= 0 }) +
        bottone('Tutti quelli che ci stanno', 'assegna-tutti', { classe: 'sec sottile', spento: w >= posti || lib <= 0 }) + '</div>' : '');
  }

  function rigaMigliora(a, b, def) {
    var p = G.prossimoLivello(b);
    if (b.t === 'nucleo') {
      if (!p) return '<p class="nota">Il Nucleo è al livello più alto.' + (G.faro().acceso ? '' : ' Resta l\'ultimo progetto: il Faro di Zars, qui sopra.') + '</p>';
      return '<div class="sez">Livello ' + (b.lvl + 1) + '</div><ul class="elenco"><li>' + sbloccaTesto(b.lvl + 1).join('</li><li>') + '</li></ul>' +
        '<div class="riga su"><div class="rtesto">' + costo(a, p.costo) + '</div>' +
        bottone('Migliora', 'migliora', { spento: !G.ha(G.casa(), p.costo), sotto: p.tempo + 's' }) + '</div>';
    }
    if (!p) return def.costi.length > 1 ? '<p class="nota">Livello massimo.</p>' : '';
    if (b.t === 'hangar' && b.nv === 1) return '';
    if (G.nucleoPer(b) > G.livelloNucleo()) return '<p class="nota">Per migliorarlo ancora serve il Nucleo al livello ' + G.nucleoPer(b) + '.</p>';
    return '<div class="riga su"><div class="rtesto"><b>Migliora al livello ' + (b.lvl + 1) + '</b><small>' + effetto(b) + '</small>' + costo(a, p.costo) + '</div>' +
      bottone('Migliora', 'migliora', { spento: !G.ha(G.casa(), p.costo), sotto: p.tempo + 's' }) + '</div>';
  }

  /* il Faro di Zars: se ne parla dal secondo blocco, si costruisce col Nucleo al 20 */
  function rigaFaro(a) {
    var f = G.faro(), n = f.tappe;
    if (G.livelloNucleo() < 11 && !f.fatte) return '';
    var h = '<div class="sez">Il Faro di Zars' + (f.fatte && !f.acceso ? ' · ' + f.fatte + ' pezzi su ' + n : '') + '</div>';
    if (f.acceso) {
      return h + '<div class="riga">' + ic('faro', 'grande') + '<div class="rtesto"><b>Il Faro è acceso</b><small>Da tutta la Cintura si vede che qui c\'è casa.</small></div>' +
        bottone('Rivedi', 'finale', { classe: 'sec' }) + '</div>';
    }
    if (f.chiuso) {
      return h + '<div class="riga chiusa">' + ic('faro', 'grande') + '<div class="rtesto"><b>L\'ultimo progetto</b><small>Una luce che si vede da tutta la Cintura. Si comincia col Nucleo al livello ' + C.faro.nucleo + '.</small></div></div>';
    }
    var p = f.prossima;
    if (f.cant) {
      return h + '<div class="riga">' + ic('faro', 'grande') + '<div class="rtesto"><b>' + p.nome + '</b><small>In costruzione...</small>' + barra('faro') + '</div></div>';
    }
    return h + '<div class="riga su">' + ic('faro', 'grande') + '<div class="rtesto"><b>' + (f.fatte + 1) + '. ' + p.nome + '</b><small>' + p.testo + '</small>' + costo(a, p.costo) + '</div>' +
      bottone(f.fatte === n - 1 ? 'Accendi' : 'Costruisci', 'faro', { spento: !G.ha(G.casa(), p.costo), sotto: G.tempoCantiere(p.tempo) + 's' }) + '</div>';
  }

  function testoBilancio(a) {
    var bil = G.bilancioCibo(a);
    return 'Cupole e serre danno <b>' + Z.num(bil.produce) + '</b> cibo al secondo, i coloni ne mangiano <b>' + Z.num(bil.mangiano) + '</b>.';
  }
  function corpoCupola(a, b) {
    var bil = G.bilancioCibo(a);
    var h = '<p class="nota' + (bil.produce < bil.mangiano ? ' avviso' : '') + '">' + testoBilancio(a) +
      (bil.produce < bil.mangiano ? ' Non basta: migliora cupole e serre, o scegli colture migliori.' : '') + '</p>';
    h += '<div class="sez">Cosa coltivare</div><div class="scelte">';
    var lvl = G.livelloNucleo();
    for (var id in C.colture) {
      var cr = C.colture[id], senzaNucleo = cr.nucleo > lvl, troppoBassa = (cr.livello || 1) > b.lvl;
      var perche = senzaNucleo ? 'Nucleo liv. ' + cr.nucleo : (troppoBassa ? (b.t === 'serra' ? 'Serra' : 'Cupola') + ' liv. ' + cr.livello : '');
      h += '<button class="scelta' + (b.coltura === id ? ' on' : '') + (perche ? ' off' : '') + '" data-act="coltura" data-id="' + id + '">' +
        '<b>' + cr.nome + '</b><small>' + (perche || Z.num(cr.tempo) + 's → ' + ic('cibo') + Z.num(G.resa(id)) + (soloIcone(cr.costo) ? ' · costa ' + soloIcone(cr.costo) : '')) + '</small></button>';
    }
    h += '</div><div class="orti">';
    for (var i = 0; i < b.orti.length; i++) h += barra('orto:' + b.id + ':' + i, 'verde');
    h += '</div>';
    if (b.secca && b.coltura !== 'alga') h += '<p class="nota avviso">Manca il ghiaccio: per ora semino alghe.</p>';
    if (!b.w) {
      var pronti = G.ortiPronti(b);
      h += bottone(pronti ? 'Raccogli (' + pronti + (pronti === 1 ? ' orto pronto)' : ' orti pronti)') : 'Sta crescendo...', 'raccogli', { classe: 'largo', spento: !pronti });
    }
    return h;
  }

  function corpoMacchina(a, b) {
    var h = '<div class="sez">Cosa produrre</div><div class="scelte">';
    C.ricette[b.t].forEach(function (r) {
      var aperta = G.ricettaSbloccata(r);
      var sec = r.tempo / G.velocitaMacchina(b);
      h += '<button class="scelta' + (b.ric === r.id ? ' on' : '') + (aperta ? '' : ' off') + '" data-act="ricetta" data-id="' + r.id + '">' +
        '<b>' + soloIcone(r.da) + ' → ' + soloIcone(r.a) + '</b><small>' + r.nome + ' · ' + (aperta ? (sec < 0.95 ? Z.corto(Math.round(60 / sec)) + ' al minuto' : Z.num(sec) + 's') : 'Nucleo liv. ' + r.nucleo) + '</small></button>';
    });
    h += '</div>' + barra('mac:' + b.id);
    var stato = '';
    if (b.w > 0) {
      if (b.stato === 'manca') stato = 'Ferma: manca il materiale.';
      else if (b.stato === 'ghiaccio') stato = 'Ferma: il ghiaccio che resta serve alle piante. Ne serve di più (Trivelle del ghiaccio, o Brina).';
      else if (b.stato === 'piena') stato = 'Ferma: il magazzino è pieno.';
      else if (b.stato === 'basta') stato = 'In pausa: ne hai già abbastanza (vedi il limite qui sotto).';
      if (stato) h += '<p class="nota avviso">' + stato + '</p>';
      var limite = G.limite(b);
      h += '<div class="riga"><div class="rtesto"><b>Fermati quando ne hai</b><small>' +
        (limite > 0 && b.lim < 1 ? 'È il ' + Math.round(b.lim * 100) + '% dello spazio in magazzino: cresce da solo quando lo allarghi.' :
          limite > 0 ? 'Così il colono non consuma tutto il materiale.' : 'Va avanti finché c\'è spazio e materiale. Con un limite non consuma tutto.') + '</small></div>' +
        '<div class="passi"><button class="btn sec" data-act="limite" data-v="-1">−</button><span>' + (limite > 0 ? Z.corto(limite) : 'mai') + '</span>' +
        '<button class="btn sec" data-act="limite" data-v="1">+</button></div></div>';
    } else {
      h += bottone(b.t === 'fonderia' ? 'Avvia una fusione' : 'Avvia una lavorazione', 'avvia', { classe: 'largo', sotto: b.q > 0 ? 'in fila: ' + b.q : '' });
    }
    return h;
  }

  function corpoLaboratorio(a, b) {
    var max = G.livelloRicercaMax();
    var h = '<div class="sez">Ricerche <span class="cnt">' + G.totaleRicerche() + ' fatte</span></div>';
    for (var id in C.ricerche) {
      var r = C.ricerche[id], lvl = G.ricerca(id), c = r.costi[lvl];
      var segno = id === 'razioni' ? '−' : '+';
      var ora = segno + Math.round(r.effetto * lvl * 100) + '%', dopo = segno + Math.round(r.effetto * (lvl + 1) * 100) + '%';
      h += '<div class="riga' + (c && lvl < max && G.ha(G.casa(), c) ? ' su' : '') + '"><div class="rtesto"><b>' + r.nome + ' <span class="cnt">' + lvl + '/' + r.costi.length + '</span></b>' +
        '<small>' + r.desc + ' ' + (c ? 'Ora ' + ora + ' → ' + dopo : 'Al massimo: ' + ora) + '</small>';
      if (!c) h += '</div></div>';
      else if (lvl >= max) h += '<small class="blocco">Serve il Laboratorio al livello ' + C.laboratorioPerLivello[lvl] + '.</small></div></div>';
      else h += costo(a, c) + '</div>' + bottone('Ricerca', 'ricerca', { dati: { id: id }, spento: !G.ha(G.casa(), c) }) + '</div>';
    }
    return h;
  }

  function pannelloEdificio(a, b) {
    var def = C.edifici[b.t];
    var h = testa(def.nome, b.lvl > 0 ? 'Liv. ' + b.lvl : '');
    if (b.cant) {
      return h + '<p class="pdesc">' + (b.lvl === 0 ? 'In costruzione...' : 'Miglioramento in corso...') + '</p>' + barra('cant:' + b.id) +
        (b.lvl === 0 ? '<button class="link" data-act="smonta">' + (confermaSmonta > performance.now() ? 'Sicuro? Tocca ancora per annullare' : 'Annulla (ti torna tutto indietro)') + '</button>' : '');
    }
    h += '<p class="pdesc">' + def.desc + '</p>';
    var gemelli = PLURALE[b.t] ? uguali(a, b.t).length : 0;
    if (gemelli >= 2) h += bottone('Elenco: ' + PLURALE[b.t] + ' (' + gemelli + ')', 'lista', { classe: 'sec sottile largo' });
    var cella = W.cella(a, b.x, b.y), dopo = '';
    switch (b.t) {
      case 'nucleo':
        var tr = G.trapano(), pr = C.trapani[Z.state.trapano + 1];
        h += '<div class="dati"><span>Spazio per risorsa <b>' + Z.corto(G.capienza(a)) + '</b></span><span>Velocità delle macchine <b>+' + Math.round((G.bonus() - 1) * 100) + '%</b></span></div>';
        h += '<div class="sez">Trapano</div>';
        if (pr) {
          var chiuso = (pr.nucleo || 1) > G.livelloNucleo();
          h += '<div class="riga' + (chiuso ? ' chiusa' : '') + '">' + ic('trapano', 'grande') + '<div class="rtesto"><b>' + pr.nome + '</b><small>' +
            (chiuso ? 'Ora hai il ' + tr.nome + '. Per questo serve il Nucleo al livello ' + pr.nucleo + '.'
                    : 'Ora hai il ' + tr.nome + '. Questo scava più in fretta' + (pr.potenza > tr.potenza ? ' e buca la roccia più dura' : '') + '.') + '</small>' +
            (chiuso ? '' : costo(a, pr.costo)) + '</div>' +
            (chiuso ? '' : bottone('Costruisci', 'trapano', { spento: !G.ha(G.casa(), pr.costo) })) + '</div>';
        } else {
          h += '<div class="riga">' + ic('trapano', 'grande') + '<div class="rtesto"><b>' + tr.nome + '</b><small>Il migliore che c\'è: buca tutto, fino al Cuore.</small></div></div>';
        }
        dopo = rigaFaro(a);
        break;
      case 'cupola':
      case 'serra': h += corpoCupola(a, b); break;
      case 'fonderia':
      case 'officina': h += corpoMacchina(a, b); break;
      case 'trivella':
        h += '<div class="dati"><span>Estrae ' + ic(cella.v) + ' <b>' + nomeRis(cella.v) + '</b></span><span>' + ritmo(G.cicloDi(b)) + '</span></div>' + barra('triv:' + b.id);
        if (G.lentezza(cella.v) > 1) h += '<p class="nota">Un filone raro: si estrae più piano degli altri.</p>';
        if (b.w > 0 && b.stato === 'piena') h += '<p class="nota avviso">Ferma: il magazzino è pieno.</p>';
        break;
      case 'laboratorio':
        h += '<div class="dati"><span>Produce ' + ic('dati') + ' <b>Dati</b></span><span>' + ritmo(G.cicloDi(b)) + '</span></div>' + barra('lab:' + b.id);
        if (!b.w) h += '<p class="nota avviso">Senza un colono il Laboratorio è fermo.</p>';
        else if (b.stato === 'piena') h += '<p class="nota avviso">Fermo: non c\'è più spazio per i Dati. Spendili in ricerche.</p>';
        dopo = corpoLaboratorio(a, b);
        break;
      case 'robot':
        h += '<div class="dati"><span>Robot di questa stazione ' + ic('robot') + ' <b>' + def.robot[b.lvl - 1] + '</b></span><span>Liberi in tutto <b>' + G.liberi(a) + '</b></span></div>' +
          '<p class="nota">I robot si assegnano agli edifici come i coloni, con gli stessi tasti.</p>';
        break;
      case 'alloggio':
        h += '<div class="dati"><span>Letti qui <b>' + def.letti[b.lvl - 1] + '</b></span><span>Coloni <b>' + a.pop + '/' + G.letti(a) + '</b></span></div>';
        if (a.fame) h += '<p class="nota avviso">I coloni hanno fame: finché manca il cibo non arriva nessuno.</p>';
        break;
      case 'magazzino':
        h += '<div class="dati"><span>Spazio in più <b>+' + Z.corto(def.capienza[b.lvl - 1]) + '</b></span><span>Totale <b>' + Z.corto(G.capienza(a)) + '</b></span></div>';
        break;
      case 'molo':
        h += corpoMolo(a, b);
        break;
      case 'hangar':
        if (b.nv === 2) {
          var vl = Z.state.volo;
          h += '<div class="dati"><span>Stiva della navicella <b>' + G.stivaMax() + '</b> pezzi</span><span>Motore <b>×' + Z.num(def.motore[b.lvl - 1]) + '</b></span></div>' +
            '<p class="nota ok">' + (vl.verso ? 'La navicella è in volo verso ' + nomeAst(vl.verso) + '.' : (vl.dove === 'casa' ? 'La navicella è qui, pronta a partire.' : 'La navicella è su ' + nomeAst(vl.dove) + '.')) + '</p>' +
            bottone(ic('mappa') + ' Apri la Mappa', 'mappa', { classe: 'largo' });
        } else if (b.nv === 1) h += '<p class="pdesc">Navicella in costruzione...</p>' + barra('nave:' + b.id);
        else h += '<div class="riga su"><div class="rtesto"><b>Navicella</b><small>La tua nave per viaggiare tra gli asteroidi.</small>' + costo(a, C.navicella.costo) + '</div>' +
          bottone('Costruisci', 'nave', { spento: !G.ha(G.casa(), C.navicella.costo), sotto: C.navicella.tempo + 's' }) + '</div>';
        break;
    }
    h += testoFlusso(a, b);
    h += rigaLavoratori(a, b, def);
    h += rigaMigliora(a, b, def);
    h += dopo;
    if (b.t !== 'nucleo' && !(b.t === 'hangar' && b.nv) && !(b.t === 'molo' && a.id === 'casa' && G.rotteUsate() > 0)) {
      h += '<button class="link" data-act="smonta">' + (confermaSmonta > performance.now() ? 'Sicuro? Tocca ancora per smontare' : 'Smonta (ti torna tutto indietro)') + '</button>';
    }
    return h;
  }

  /* perché lontano da Casa non si può (ancora) costruire una cosa */
  function motivoFuori(no) {
    switch (no.perche) {
      case 'bloccato': return 'Il Molo si sblocca con il Nucleo al livello ' + no.livello + '.';
      case 'moloCasa': return 'Prima costruisci un Molo a Casa.';
      case 'moloQui': return 'Prima serve un Molo su questo asteroide.';
      case 'rotte': return 'Il Molo di Casa regge ' + no.max + (no.max === 1 ? ' rotta sola' : ' rotte') + ': miglioralo.';
      case 'serveNave': return 'Per il primo Molo deve esserci qui la navicella.';
    }
    return 'Per ora non si può.';
  }

  /* il Molo: a Casa dice le rotte, lontano mostra deposito, razzetto e lavoratori in trasferta */
  function corpoMolo(a, b) {
    var d = C.edifici.molo, st = Z.state, h = '', id, r;
    if (a.id === 'casa') {
      var rotte = d.rotte[b.lvl - 1], usate = G.rotteUsate();
      h += '<div class="dati"><span>Rotte <b>' + usate + ' su ' + rotte + '</b></span><span>In trasferta <b>' + G.inTrasferta() + '</b></span></div>';
      for (id in st.asteroidi) {
        var m = id !== 'casa' ? G.trova(st.asteroidi[id], 'molo') : null;
        if (!m) continue;
        var rz = m.rz, cosa = !rz || m.lvl < 1 ? 'in costruzione' : (rz.f === 'carica' ? 'sta caricando' : (rz.f === 'andata' ? 'in arrivo' : 'sta tornando là'));
        var prc = G.portataRazzo(st.asteroidi[id]);
        h += '<div class="riga">' + ic('razzo', 'grande') + '<div class="rtesto"><b>' + nomeAst(id) + '</b><small>Il razzetto ' + cosa + '. Porta ' + (m.lvl > 0 ? Z.corto(G.caricoRazzo(st.asteroidi[id], m)) : 0) + ' pezzi a viaggio: circa ' + alMinuto(Math.min(prc.trivelle, prc.razzo)) + ' al minuto.</small></div>' +
          bottone('Guarda', 'guarda', { classe: 'sec', dati: { id: id } }) + '</div>';
      }
      if (!usate) h += '<p class="nota">Ora vola su un altro asteroide e costruisci un Molo anche lì: il razzetto farà avanti e indietro da solo.</p>';
      return h;
    }
    var cap = G.capienza(a), rz2 = b.rz || { f: 'carica', t: 0, c: {} }, tratta = G.tempoRazzo(a);
    h += '<div class="dati"><span>Razzetto <b>' + Z.corto(G.caricoRazzo(a, b)) + '</b> pezzi a viaggio</span><span>Viaggio <b>' + secondi(tratta) + '</b></span></div>';
    var stato2 = !G.trova(G.casa(), 'molo') ? 'Fermo: manca il Molo a Casa.'
      : (rz2.f === 'carica' ? (b.stato === 'vuoto' ? 'Aspetta: non c\'è niente da portare (o a Casa è tutto pieno).' : 'Sta caricando...')
      : (rz2.f === 'andata' ? 'In volo verso Casa.' : 'Sta tornando qui.'));
    h += '<p class="nota' + (b.stato === 'vuoto' || b.stato === 'fermo' ? ' avviso' : '') + '">' + stato2 + '</p>' + barra('razzo:' + b.id);
    var pr = G.portataRazzo(a);
    h += '<div class="dati flussi"><span>Le Trivelle qui danno <b>' + alMinuto(pr.trivelle) + '</b>/min</span><span>Il razzetto ne porta fino a <b>' + alMinuto(pr.razzo) + '</b>/min</span></div>';
    if (pr.trivelle > pr.razzo * 1.05) h += '<p class="nota avviso">Il razzetto è troppo piccolo per queste Trivelle: il deposito si riempie. Migliora questo Molo.</p>';
    else if (pr.trivelle > 0 && pr.trivelle < pr.razzo * 0.5) h += '<p class="nota">Il razzetto viaggia mezzo vuoto: qui ci starebbero più Trivelle, più alte o con più lavoratori.</p>';
    h += '<div class="sez">Nel deposito <span class="cnt">spazio ' + Z.corto(cap) + ' per risorsa</span></div><div class="carico">';
    var niente = true;
    for (r in C.risorse) if (Math.floor(a.ris[r] || 0) > 0) { niente = false; h += '<span>' + ic(r) + Z.corto(a.ris[r]) + '</span>'; }
    h += (niente ? '<span class="nota">Vuoto. Le Trivelle di questo asteroide scaricano qui.</span>' : '') + '</div>';
    var sq = a.squadra || 0, max = G.squadraMax(a), robot = G.soloRobot(a), lib = robot ? G.robotPronti() : G.liberi(G.casa());
    h += '<div class="riga">' + ic(robot ? 'robot' : 'colono', 'grande' + (sq ? '' : ' spento')) + '<div class="rtesto"><b>In trasferta qui: ' + sq + ' su ' + max + '</b><small>' +
      (robot ? 'Troppo caldo per i coloni: qui lavorano solo i robot. Robot che possono partire: ' + lib : 'Lavoratori di Casa mandati qui per le Trivelle. Liberi a Casa: ' + lib) + '</small></div>' +
      '<div class="passi"><button class="btn sec' + (sq <= 0 ? ' off' : '') + '" data-act="trasferta" data-v="-1">−</button>' +
      '<button class="btn' + (sq >= max || lib <= 0 ? ' off' : '') + '" data-act="trasferta" data-v="1">+</button></div></div>';
    return h;
  }

  /* la piazzola della navicella, sugli asteroidi lontani */
  function pannelloNave(a) {
    var st = Z.state, v = st.volo, h = testa('Navicella'), r;
    if (!G.briciolaQui(a)) {
      return h + '<p class="pdesc">La piazzola è vuota: la navicella ' + (v.verso ? 'è in volo verso ' + nomeAst(v.verso) : 'è su ' + nomeAst(v.dove)) + '.</p>' +
        bottone(ic('mappa') + ' Apri la Mappa', 'mappa', { classe: 'largo' });
    }
    var ora = G.stivaOra(), max = G.stivaMax();
    h += '<p class="pdesc">Quello che Briciola scava qui finisce nella stiva. Tornando a Casa la navicella scarica da sola.</p>';
    h += '<div class="sez">Stiva <span class="cnt">' + ora + ' su ' + max + '</span></div><div class="carico">';
    for (r in C.risorse) if (st.stiva[r] > 0) h += '<span>' + ic(r) + Z.corto(st.stiva[r]) + '</span>';
    h += (ora ? '' : '<span class="nota">Vuota.</span>') + '</div>';
    if (G.stivaPiena()) h += '<p class="nota avviso">La stiva è piena: Briciola si è fermata. Torna a Casa a scaricare.</p>';
    h += bottone('Torna a Casa', 'vola', { classe: 'largo', dati: { id: 'casa' }, sotto: secondi(G.tempoViaggio(a.id, 'casa')) });
    h += bottone(ic('mappa') + ' Apri la Mappa', 'mappa', { classe: 'largo sec' });
    return h;
  }

  function listaCostruzioni(a, dove, titolo, desc) {
    var h = titolo ? testa(titolo) + '<p class="pdesc">' + desc + '</p>' : '';
    var quante = 0;
    for (var t in C.edifici) {
      var def = C.edifici[t];
      if (t === 'nucleo' || def.dove !== dove) continue;
      if (!G.permesso(a, t)) continue;
      var sblocco = G.sbloccoA(t);
      if (!sblocco) continue;
      quante++;
      var max = G.massimo(t, a), n = G.conta(a, t);
      if (max <= 0) {
        h += '<div class="riga chiusa"><div class="rtesto"><b>' + def.nome + '</b><small>Si sblocca con il Nucleo al livello ' + sblocco + '.</small></div></div>';
        continue;
      }
      var no = a.id !== 'casa' && n < max ? G.regoleFuori(a, t) : null;
      if (no) {
        h += '<div class="riga chiusa"><div class="rtesto"><b>' + def.nome + '</b><small>' + motivoFuori(no) + '</small></div></div>';
        continue;
      }
      var c = def.costi[0], pieno = n >= max;
      h += '<div class="riga"><div class="rtesto"><b>' + def.nome + ' <span class="cnt">' + n + '/' + max + '</span></b><small>' + def.desc + '</small>' + costo(a, c) + '</div>' +
        bottone('Costruisci', 'costruisci', { dati: { t: t }, spento: pieno || !G.ha(G.casa(), c), sotto: G.tempoCantiere(def.tempi[0]) + 's' }) + '</div>';
    }
    if (!quante && a.id !== 'casa') h += '<p class="nota">Su questo asteroide qui non si costruisce niente: le Trivelle vanno sui filoni, il Molo in superficie.</p>';
    else if (a.id !== 'casa') h += '<p class="nota">Si paga con le risorse di Casa (quelle in alto).</p>';
    return h;
  }

  function pannelloFilone(a, cella) {
    var h = testa('Filone di ' + nomeRis(cella.v).toLowerCase());
    h += '<p class="pdesc">Non finisce mai. Toccalo per estrarre a mano, oppure montaci una Trivella che lavora da sola.</p>';
    h += bottone('Estrai a mano ' + ic(cella.v) + '+' + (G.trapano().estrae || 1), 'estrai', { classe: 'largo sec' });
    return h + listaCostruzioni(a, 'filone');
  }

  /* ------------------------------------------------------------
     L'ELENCO: tutti gli edifici di un tipo in una pagina sola, per migliorarli
     e spostare i lavoratori senza andarli a toccare uno per uno
     ------------------------------------------------------------ */
  function uguali(a, t) {
    return a.edifici.filter(function (e) { return e.t === t; }).sort(function (p, q) { return p.y - q.y || p.x - q.x; });      // nell'ordine in cui stanno sull'asteroide
  }
  function perId(a, id) {
    for (var i = 0; i < a.edifici.length; i++) if (a.edifici[i].id === id) return a.edifici[i];
    return null;
  }
  /* due parole su cosa fa quell'edificio lì */
  function cosaFa(a, b) {
    var def = C.edifici[b.t], l = Math.max(1, b.lvl) - 1;
    switch (b.t) {
      case 'fonderia':
      case 'officina': var rc = b.lvl > 0 ? G.ricetta(b) : null; return rc ? rc.nome : def.nome;
      case 'trivella': return nomeRis(W.cella(a, b.x, b.y).v);
      case 'cupola':
      case 'serra': return C.colture[b.coltura || 'alga'].nome;
      case 'alloggio': return def.letti[l] + ' letti';
      case 'magazzino': return '+' + Z.corto(def.capienza[l]) + ' di spazio';
      case 'laboratorio': return 'Dati';
      case 'robot': return def.robot[l] + ' robot';
    }
    return def.nome;
  }
  /* quanti se ne possono migliorare adesso, uno dopo l'altro, con quello che c'è in magazzino */
  function migliorabiliOra(lista) {
    var ho = {}, casa = G.casa(), n = 0, r;
    for (r in casa.ris) ho[r] = casa.ris[r];
    lista.slice().sort(function (p, q) { return p.lvl - q.lvl; }).forEach(function (b) {
      var p = b.cant || b.lvl < 1 ? null : G.prossimoLivello(b);
      if (!p || G.nucleoPer(b) > G.livelloNucleo() || G.spazioManca(casa, p.costo).length) return;
      for (r in p.costo) if ((ho[r] || 0) < p.costo[r]) return;
      for (r in p.costo) ho[r] -= p.costo[r];
      n++;
    });
    return n;
  }
  function voceLista(a, b) {
    var p = b.lvl > 0 ? G.prossimoLivello(b) : null, posti = b.lvl > 0 ? G.postiLavoro(b) : 0, w = b.w || 0, lib = G.liberi(a);
    var alMax = !p || G.nucleoPer(b) > G.livelloNucleo();
    var f = b.lvl > 0 && !b.cant ? G.flussoEdificio(b, a) : null, esce = '', k;
    if (f) for (k in f.fa) if (f.fa[k] > 0) { esce = '+' + alMinuto(f.fa[k]) + ' al minuto'; break; }
    var sotto = b.cant ? (b.lvl === 0 ? 'In costruzione...' : 'Miglioramento in corso...')
      : (f && f.fermo && posti ? '<span class="blocco">Ferma: ' + motivo({ perche: f.fermo, manca: f.manca }) + '</span>' : esce);
    var h = '<div class="voce' + (sel && sel.x === b.x && sel.y === b.y ? ' qui' : '') + '">' +
      '<div class="vtesta" data-act="vai" data-bid="' + b.id + '"><span class="liv' + (alMax && !b.cant ? ' max' : '') + '">' + Math.max(b.lvl, 1) + '</span>' +
      '<div class="rtesto"><b>' + cosaFa(a, b) + '</b>' + (sotto ? '<small>' + sotto + '</small>' : '') + '</div></div>';
    if (posti && !b.cant) {
      h += '<div class="passi"><button class="btn sec' + (w <= 0 ? ' off' : '') + '" data-act="togli" data-bid="' + b.id + '">−</button>' +
        '<span class="quanti">' + w + '/' + posti + '</span>' +
        '<button class="btn' + (w >= posti || lib <= 0 ? ' off' : '') + '" data-act="assegna" data-bid="' + b.id + '">+</button></div>';
    } else h += '<span></span>';
    if (b.cant) h += barra('cant:' + b.id);
    else if (!alMax) {
      h += '<div class="vsotto"><div class="rtesto">' + costo(a, p.costo) + '</div>' +
        bottone('Migliora', 'migliora', { spento: !G.ha(G.casa(), p.costo), sotto: 'al ' + (b.lvl + 1), dati: { bid: b.id } }) + '</div>';
    } else h += '<small class="vnota">' + (p ? 'Al massimo per ora: serve il Nucleo al livello ' + G.nucleoPer(b) + '.' : 'Livello massimo.') + '</small>';
    return h + '</div>';
  }
  function pannelloLista(a, t) {
    var l = uguali(a, t);
    if (!l.length) return '';
    var n = migliorabiliOra(l), casa = a.id === 'casa';
    var h = testa(PLURALE[t] || C.edifici[t].nome, l.length + ' in tutto');
    h += '<div class="due-tasti">' + bottone('‹ Indietro', 'lista-via', { classe: 'sec' }) +
      bottone(n ? 'Migliora dove puoi · ' + n : 'Niente da migliorare ora', 'migliora-tutti', { spento: !n }) + '</div>';
    if (C.edifici[t].lavoratori) h += '<p class="nota">' + (casa ? 'Lavoratori liberi: ' : 'In trasferta liberi: ') + '<b>' + G.liberi(a) + '</b>. Con − e + li sposti da qui.</p>';
    for (var i = 0; i < l.length; i++) h += voceLista(a, l[i]);
    return h + '<p class="nota">Tocca un nome per andare a quell\'edificio.</p>';
  }

  function htmlPannello() {
    if (selRis) return C.risorse[selRis] ? pannelloRisorsa(selRis) : '';
    if (selLista) {
      var hl = pannelloLista(G.A(), selLista.t);
      if (hl) return hl;
      selLista = null;
    }
    if (!sel) return '';
    var a = G.A();
    var cella = W.cella(a, sel.x, sel.y);
    if (!cella) return '';
    var b = W.edificioIn(a, sel.x, sel.y);
    if (b) return pannelloEdificio(a, b);
    if (sel.y === 0 && a.id !== 'casa') {
      if (sel.x === C.asteroidi[a.id].colonnaNave) return pannelloNave(a);
      return listaCostruzioni(a, 'superficie', 'Posto libero in superficie', 'Qui ci sta il Molo dei razzetti da carico.');
    }
    if (sel.y === 0) return listaCostruzioni(a, 'superficie', 'Posto libero in superficie', 'Qui vanno gli edifici che hanno bisogno del cielo.');
    if (cella.st !== W.APERTA) return '';
    if (cella.v) return pannelloFilone(a, cella);
    return listaCostruzioni(a, 'grotta', 'Stanza vuota', 'Una stanza scavata nella roccia. Cosa ci mettiamo?');
  }

  function aggiornaPannello(forza) {
    var p = $('panel');
    var h = htmlPannello();
    if (!h) {
      if (sel) sel = null;
      selRis = null;
      if (p.classList.contains('open')) { p.classList.remove('open'); misura(); }
      ultimoPannello = '';
      return;
    }
    if (h === ultimoPannello) return;
    if (!forza && performance.now() < occupatoFino) return;
    var scroll = p.scrollTop;
    ultimoPannello = h;
    p.innerHTML = h;
    p.scrollTop = scroll;
    if (!p.classList.contains('open')) p.classList.add('open');
    aggiornaBarre();
    misura();
  }

  function valoreBarra(chiave) {
    if (chiave === 'faro') { var fc = Z.state.faro.cant; return fc ? fc.t / fc.tot : 0; }
    var a = G.A(), p = chiave.split(':'), id = +p[1], b = null;
    for (var i = 0; i < a.edifici.length; i++) if (a.edifici[i].id === id) b = a.edifici[i];
    if (!b) return 0;
    switch (p[0]) {
      case 'cant': return b.cant ? b.cant.t / b.cant.tot : 1;
      case 'orto': var o = b.orti && b.orti[+p[2]]; return o && o.c ? o.t / C.colture[o.c].tempo : 0;
      case 'mac': if (!b.on) return 0; var rc = C.ricette[b.t].filter(function (r) { return r.id === b.rid; })[0]; return rc ? b.p / rc.tempo : 0;
      case 'triv':
      case 'lab': return b.w > 0 && b.stato === 'ok' ? b.p / G.cicloDi(b) : 0;
      case 'nave': return b.np / C.navicella.tempo;
      case 'razzo':
        if (!b.rz) return 0;
        return b.rz.f === 'carica' ? b.rz.t / (C.razzetti.sosta + C.razzetti.attesa) : b.rz.t / G.tempoRazzo(a);
    }
    return 0;
  }
  function aggiornaBarre() {
    var l = $('panel').querySelectorAll('[data-bar]');
    for (var i = 0; i < l.length; i++) {
      var v = Z.clamp(valoreBarra(l[i].getAttribute('data-bar')), 0, 1);
      l[i].style.width = (v * 100).toFixed(1) + '%';
      l[i].parentNode.classList.toggle('piena', v >= 1);
    }
  }

  /* ------------------------------------------------------------
     MISURE: quanto spazio copre l'interfaccia
     ------------------------------------------------------------ */
  /* il tasto dello zoom: la lente col più finché ci si può avvicinare, col meno quando si è al massimo */
  function tastoZoom() {
    var b = $('btnZoom'), z = Z.Render.zoom(), max = Z.Render.zoomMax;
    b.querySelector('img').src = Z.Icons.url(z >= max ? 'lente-meno' : 'lente-piu');
    b.classList.toggle('on', z > 0);
    b.setAttribute('aria-label', z >= max ? 'Allontana' : 'Avvicina');
  }
  function misura() {
    var v = Z.view;
    var top = Math.round($('hud').getBoundingClientRect().bottom);
    if (top !== v.top) { v.top = top; document.documentElement.style.setProperty('--hudh', top + 'px'); }
    laterale = window.matchMedia('(orientation: landscape) and (min-width: 560px)').matches;
    var p = $('panel'), r = p.getBoundingClientRect(), aperto = p.classList.contains('open');
    var riserva = laterale ? Math.round(r.width) : 0;
    if (riserva !== v.riservaLato) { v.riservaLato = riserva; Z.Render.layout(); }
    v.right = laterale && aperto ? riserva : 0;
    v.bottom = !laterale && aperto ? Math.round(r.height) : 0;
    $('toasts').classList.toggle('basso', laterale || !aperto);
    $('zoomBox').style.right = v.right + 'px';
  }
  UI.misura = misura;

  /* ------------------------------------------------------------
     SELEZIONE E TOCCHI SULLA SCENA
     ------------------------------------------------------------ */
  function guardaRisorsa(r) {
    sel = null; selRis = r; selLista = null; confermaSmonta = 0;
    $('panel').scrollTop = 0;
    aggiornaPannello(true);
    suono('apri');
  }
  function seleziona(c) {
    sel = c; selRis = null; selLista = null;
    confermaSmonta = 0;
    $('panel').scrollTop = 0;
    aggiornaPannello(true);
    if (sel) { Z.Render.mostra(sel.x, sel.y); suono('apri'); }
  }

  function tocco(px, py) {
    var c = Z.Render.cellaDaPunto(px, py);
    toccoCella(c.x, c.y);
  }
  function toccoCella(x, y) {
    var a = G.A();
    if (y < 0 && y >= -2) {         // la torre del Nucleo è più alta di una cella
      var bn = W.edificioIn(a, x, 0);
      if (bn && bn.t === 'nucleo') y = 0;
    }
    if (y === -1 && a.id !== 'casa' && x === C.asteroidi[a.id].colonnaNave) y = 0;      // la navicella posata è più alta di una cella
    var cella = W.cella(a, x, y);
    if (!cella) { seleziona(null); return; }
    var b = W.edificioIn(a, x, y);
    // cupola o serra col raccolto pronto: il primo tocco raccoglie e basta (il pannello si apre col tocco dopo)
    if (b && G.haOrti(b) && !b.cant && !b.w && G.ortiPronti(b) > 0) {
      if (G.raccogli(b).ok) { suono('raccolto'); barraRisorse(); return; }
    }
    if (y === 0) { seleziona({ x: x, y: y }); return; }
    var r;
    if (cella.st !== W.APERTA) {
      r = G.scava(x, y);
      if (r.ok) suono(r.tolta ? 'togli' : 'segna');
      spiega(r);
      if (sel) seleziona(null);
      return;
    }
    if (!b && cella.v) {                        // filone: ogni tocco è un'estrazione a mano
      r = G.scava(x, y);
      if (r.ok) suono('segna');
      spiega(r);
    }
    seleziona({ x: x, y: y });
  }

  function azione(d) {
    var a = G.A();
    var b = d.bid ? perId(a, +d.bid) : (sel ? W.edificioIn(a, sel.x, sel.y) : null);      // dall'elenco arriva il numero dell'edificio
    var r = null;
    switch (d.act) {
      case 'chiudi': suono('tocco'); seleziona(null); return;
      case 'lista': if (!b) return; suono('apri'); selLista = { t: b.t }; $('panel').scrollTop = 0; aggiornaPannello(true); return;
      case 'lista-via': suono('tocco'); selLista = null; $('panel').scrollTop = 0; aggiornaPannello(true); return;
      case 'vai': if (b) seleziona({ x: b.x, y: b.y }); return;
      case 'migliora-tutti':
        if (!selLista) return;
        var fatti = 0;
        uguali(a, selLista.t).sort(function (p, q) { return p.lvl - q.lvl; }).forEach(function (e) { if (e.lvl > 0 && !e.cant && G.migliora(e).ok) fatti++; });
        suono(fatti ? 'costruisci' : 'no');
        toast(fatti ? '<b>' + (PLURALE[selLista.t] || '') + '</b>: ' + (fatti === 1 ? '1 miglioramento avviato.' : fatti + ' miglioramenti avviati.') : 'Adesso non c\'è niente che puoi migliorare.', fatti ? '' : 'no');
        aggiornaPannello(true); barraRisorse();
        return;
      case 'info':
        suono('tocco');
        toast(ic(d.r) + '<b>' + nomeRis(d.r) + '</b>: a Casa ne hai ' + quanto(G.casa(), d.r) + '. ' + C.risorse[d.r].desc);
        return;
      case 'mappa': suono('apri'); apriMappa(); return;
      case 'guarda': suono('apri'); G.guarda(d.id); return;
      case 'vola': r = G.viaggia(d.id); break;
      case 'trasferta': r = G.trasferta(a, +d.v > 0); break;
      case 'costruisci': r = G.costruisci(d.t, sel.x, sel.y); break;
      case 'migliora': r = G.migliora(b); break;
      case 'assegna': r = G.assegna(b, true); break;
      case 'togli': r = G.assegna(b, false); break;
      case 'assegna-tutti': r = G.assegnaTutti(b, true); break;
      case 'togli-tutti': r = G.assegnaTutti(b, false); break;
      case 'coltura': r = G.scegliColtura(b, d.id); break;
      case 'raccogli': r = G.raccogli(b); break;
      case 'ricetta': r = G.scegliRicetta(b, d.id); break;
      case 'avvia': r = G.avvia(b); break;
      case 'limite': r = G.cambiaLimite(b, +d.v); break;
      case 'trapano': r = G.miglioraTrapano(); break;
      case 'ricerca': r = G.compraRicerca(d.id); break;
      case 'nave': r = G.costruisciNave(b); break;
      case 'faro': r = G.costruisciFaro(); break;
      case 'finale': suono('apri'); apriFinale(); return;
      case 'estrai': r = G.scava(sel.x, sel.y); break;
      case 'smonta':
        if (confermaSmonta > performance.now()) { confermaSmonta = 0; r = G.smonta(b); if (r.ok) toast('Smontato. Ti è tornato tutto indietro.'); }
        else confermaSmonta = performance.now() + 3500;
        break;
    }
    if (r && r.ok) suono({ costruisci: 'costruisci', migliora: 'costruisci', nave: 'costruisci', faro: 'costruisci', raccogli: 'raccolto', estrai: 'segna' }[d.act] || 'tocco');
    spiega(r);
    aggiornaPannello(true);
    barraRisorse();
  }

  /* ------------------------------------------------------------
     MENU, SALVATAGGIO, AIUTO
     ------------------------------------------------------------ */
  /* La Mappa della Cintura: una telina a pixel e, sotto, una riga per ogni asteroide. */
  function righeMappa() {
    var st = Z.state, v = st.volo, h = '', id;
    for (id in C.asteroidi) {
      var cfg = C.asteroidi[id], noto = !!st.asteroidi[id], puo = G.raggiungibile(id);
      var naveQui = !v.verso && v.dove === id, guardo = st.qui === id;
      var sasso = '<img class="sasso" src="' + Z.Sprites.url(noto || puo.ok ? 'm-' + id : 'm-ignoto', 4) + '" alt="">';
      if (!noto && !puo.ok && puo.perche === 'hangar') {
        h += '<div class="rotta chiusa">' + sasso + '<div class="rtesto"><b>???</b><small>Troppo lontano: serve l\'Hangar al livello ' + puo.livello + '.</small></div></div>';
        continue;
      }
      var sotto = cfg.desc || '';
      var segno = naveQui ? 'La navicella è qui.' : (v.verso === id ? 'La navicella sta arrivando.' : '');
      var m = noto && id !== 'casa' ? G.trova(st.asteroidi[id], 'molo') : null;
      if (m && m.lvl > 0) segno += (segno ? ' ' : '') + 'Collegato coi razzetti.';
      var tasti = '';
      if (noto && !guardo) tasti += '<button class="btn sec" data-m="guarda" data-id="' + id + '">Guarda</button>';
      if (!naveQui && st.nave && id !== v.verso) {
        var t = G.tempoViaggio(v.verso || v.dove, id);
        tasti += '<button class="btn' + (v.verso || !puo.ok ? ' off' : '') + '" data-m="vola" data-id="' + id + '">Vola qui<small>' + secondi(t) + '</small></button>';
      }
      h += '<div class="rotta' + (guardo ? ' qui' : '') + '">' + sasso + '<div class="rtesto"><b>' + cfg.nome + '</b><small>' + sotto + '</small>' +
        (segno ? '<small class="segno">' + segno + '</small>' : '') + '</div><div class="due">' + tasti + '</div></div>';
    }
    return h;
  }
  function chiaveDellaMappa() {
    var st = Z.state, v = st.volo;
    return st.qui + '|' + v.dove + '|' + v.verso + '|' + G.livelloNave() + '|' + Object.keys(st.asteroidi).join(',') + '|' + G.rotteUsate();
  }
  function apriMappa() {
    var st = Z.state;
    if (!st.nave) { toast('La Mappa serve quando hai la navicella: si costruisce nell\'Hangar (Nucleo al livello 4).', 'no'); return; }
    var M = Z.Render.MAPPA, largo = Math.min(360, window.innerWidth - 66), scala = Math.max(1, Math.floor(largo / M.w));
    finestra('<h2>La Cintura di Zars</h2>' +
      '<canvas id="mappa" class="mappa-tela" style="width:' + (M.w * scala) + 'px;height:' + (M.h * scala) + 'px"></canvas>' +
      '<div id="volo" class="volo"></div><div id="rotte"></div>' +
      '<button class="btn largo" data-m="chiudi">Chiudi</button>' +
      '<p class="nota">La navicella porta Briciola: si scava solo dove sono loro. "Guarda" ti fa vedere un asteroide senza muovere la navicella.</p>');
    mappaAperta = true; chiaveMappa = '';
    aggiornaMappa();
  }
  function aggiornaMappa() {
    if (!mappaAperta) return;
    var tela = $('mappa');
    if (!tela) { mappaAperta = false; return; }
    Z.Render.mappa(tela);
    var st = Z.state, v = st.volo, ch = chiaveDellaMappa();
    if (ch !== chiaveMappa) { chiaveMappa = ch; $('rotte').innerHTML = righeMappa(); $('volo').innerHTML = ''; }
    var box = $('volo');
    if (v.verso) {
      if (!box.firstChild) box.innerHTML = '<b> </b><div class="bar"><i></i></div>';
      box.firstChild.firstChild.nodeValue = 'In volo verso ' + nomeAst(v.verso) + ': ancora ' + secondi(v.tot - v.t);
      box.querySelector('i').style.width = Math.round(Z.clamp(v.t / v.tot, 0, 1) * 100) + '%';
    } else if (G.stivaOra() > 0) {
      var testo = 'Nella stiva: ' + G.stivaOra() + ' pezzi su ' + G.stivaMax() + '.';
      if (!box.firstChild || box.firstChild.nodeValue !== testo) box.textContent = testo;
    } else if (box.firstChild) box.innerHTML = '';
  }

  function apriMenu() {
    confermaReset = 0;
    finestra('<h2>Zars <small>' + C.versione + ' · Mondo ' + Z.State.mondo() + '</small></h2>' +
      '<button class="btn largo" data-m="salva">Salva adesso</button>' +
      '<button class="btn largo sec" data-m="esporta">Esporta il salvataggio (codice)</button>' +
      '<button class="btn largo sec" data-m="importa">Importa un salvataggio</button>' +
      '<button class="btn largo sec" data-m="suoni">' + testoSuoni() + '</button>' +
      (Z.Audio && Z.Audio.haMusica() ? '<button class="btn largo sec" data-m="musica">' + testoMusica() + '</button>' : '') +
      '<button class="btn largo sec" data-m="colonia">La tua colonia</button>' +
      '<button class="btn largo sec" data-m="aiuto">Come si gioca</button>' +
      '<button class="btn largo sec" data-m="titolo">Schermata iniziale (cambia mondo)</button>' +
      '<button class="btn largo sec pericolo" data-m="reset">Ricomincia questo mondo da capo</button>' +
      '<button class="btn largo" data-m="chiudi">Torna al gioco</button>' +
      '<p class="nota">Il gioco salva da solo ogni pochi secondi. Il tempo va avanti solo mentre giochi.</p>');
  }

  function durata(sec) {
    var ore = Math.floor(sec / 3600), min = Math.floor(sec % 3600 / 60);
    return (ore ? ore + ' or' + (ore === 1 ? 'a' : 'e') + ' e ' : '') + min + ' minut' + (min === 1 ? 'o' : 'i');
  }
  /* i numeri della partita, come righe di una lista */
  function numeriColonia() {
    var st = Z.state, casa = G.casa(), edifici = 0, moli = 0, id;
    for (id in st.asteroidi) {
      edifici += st.asteroidi[id].edifici.length;
      if (id !== 'casa' && G.trova(st.asteroidi[id], 'molo')) moli++;
    }
    var righe = [
      'Tempo di gioco: <b>' + durata(st.tempo) + '</b>',
      'Nucleo al livello <b>' + G.livelloNucleo() + '</b>, obiettivi fatti <b>' + Object.keys(st.fatte).length + ' su ' + C.missioni.length + '</b>',
      'Coloni <b>' + casa.pop + '</b>' + (G.robot(casa) ? ', robot <b>' + G.robot(casa) + '</b>' : ''),
      'Edifici costruiti: <b>' + edifici + '</b>',
      'Rocce scavate: <b>' + Z.num(st.stat.scavate) + '</b>'
    ];
    if (st.nave) {
      righe.push('Asteroidi visitati: <b>' + (Object.keys(st.asteroidi).length - 1) + '</b>, collegati con un Molo: <b>' + moli + '</b>');
      righe.push('Viaggi della navicella: <b>' + Z.num(st.stat.viaggi) + '</b>');
      righe.push('Pezzi portati a Casa da navicella e razzetti: <b>' + Z.corto(st.stat.portati) + '</b>');
    }
    if (G.totaleRicerche()) righe.push('Livelli di ricerca: <b>' + G.totaleRicerche() + '</b>');
    if (st.tot.cibo) righe.push('Cibo raccolto in tutto: <b>' + Z.corto(st.tot.cibo) + '</b>');
    if (st.fine != null) righe.push('Faro di Zars acceso dopo <b>' + durata(st.fine) + '</b> di gioco');
    return '<ul class="elenco">' + righe.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>';
  }
  function apriColonia() {
    finestra('<h2>La tua colonia</h2>' + numeriColonia() +
      (Z.state.fine != null ? '<button class="btn largo sec" data-m="finale">Rivedi il finale</button>' : '') +
      '<button class="btn largo" data-m="chiudi">Chiudi</button>');
  }
  function apriFinale() {
    finestra('<h2>Il Faro di Zars è acceso</h2>' +
      '<p class="scenetta">' + ['faro', 'colono', 'robot', 'cibo', 'zarsite'].map(function (i) { return ic(i, 'grande'); }).join('') + '</p>' +
      '<p>La luce gira piano sopra il Nucleo. Da ogni sasso della Cintura, adesso, si vede che qui c\'è casa.</p>' +
      '<p>Eri partito con un sasso, una torretta e un robottino di nome Briciola. Guarda cos\'è diventato:</p>' +
      numeriColonia() +
      '<p class="nota">Hai finito Zars. La colonia resta tua: puoi continuare a farla crescere quanto vuoi. Questi numeri li ritrovi nel menu, in "La tua colonia".</p>' +
      '<button class="btn largo" data-m="chiudi">Continua a giocare</button>');
  }

  /* ricarica la pagina e rientra dritto in questo mondo, senza passare dalla schermata iniziale */
  function rientra() {
    try { sessionStorage.setItem('zars-entra', '1'); } catch (e) { /* pazienza: si passerà dalla schermata iniziale */ }
    location.reload();
  }

  function testoSuoni() { return 'Suoni: ' + ['spenti', 'bassi', 'medi', 'alti'][Z.Audio ? Z.Audio.opzioni().suoni : 0]; }
  function testoMusica() { return 'Musica: ' + ['spenta', 'bassa', 'media', 'alta'][Z.Audio ? Z.Audio.opzioni().musica : 0]; }

  function apriAiuto() {
    finestra('<h2>Come si gioca</h2><ul class="elenco">' +
      '<li><b>Scava</b>: tocca le rocce a blocchi. Quelle con i puntini colorati hanno un minerale dentro.</li>' +
      '<li><b>Filoni</b>: le stanze con i cristalli non finiscono mai. Toccale per estrarre, o montaci una Trivella.</li>' +
      '<li><b>Costruisci</b>: tocca un posto libero in superficie (il segno +) o una stanza scavata.</li>' +
      '<li><b>Coloni</b>: arrivano se ci sono letti e cibo. Assegnali agli edifici e lavorano da soli.</li>' +
      '<li><b>Nucleo</b>: fallo salire di livello per sbloccare cose nuove e andare più veloce. Fino al 10 basta Casa; dall\'11 al 20 servono oro e celle di energia, che si trovano solo sugli altri asteroidi.</li>' +
      '<li><b>Ricerche</b>: sono quello che rende di più. Ogni livello fa andare più forte tutte le Fonderie, o le Officine, o le Trivelle, o i razzetti. Servono i Dati del Laboratorio, e un Laboratorio abbastanza alto.</li>' +
      '<li><b>Pochi edifici, grandi</b>: c\'è una Fonderia per ogni cosa da fondere e un\'Officina per ogni cosa da montare. Salendo di livello ci stanno più lavoratori. I letti sono più o meno quanti i posti di lavoro: ogni colono conta.</li>' +
      '<li><b>Il Faro di Zars</b>: col Nucleo al livello 20 si costruisce, un pezzo alla volta, dal pannello del Nucleo. Quando si accende hai finito il gioco, e puoi continuare a giocare.</li>' +
      '<li><b>Mappa</b> (il tasto col pianeta, quando hai la navicella): la navicella porta Briciola sugli altri asteroidi. Lì si scava roccia più dura e tutto finisce nella stiva; tornando a Casa si scarica da solo.</li>' +
      '<li><b>Moli e razzetti</b>: un Molo a Casa e uno su un altro asteroide, e i razzetti portano a Casa da soli quello che estraggono le Trivelle di laggiù. Dal Molo lontano mandi i lavoratori in trasferta.</li>' +
      '<li><b>Le risorse in alto</b> sono sempre quelle di Casa: con quelle si paga tutto, anche lontano.</li>' +
      '<li><b>Spazio</b>: ogni risorsa ha un tetto. Se un costo non ci sta, servono Magazzini più grandi.</li>' +
      '<li><b>Tocca una risorsa</b> nella barra in alto: vedi quanta ne entra e quanta ne esce al minuto, chi la produce, chi la consuma, e perché è ferma. Bordo arancione = è al tetto; bordo rosso = è finita e una macchina la aspetta.</li>' +
      '<li><b>Elenco</b>: nel pannello di un edificio, il tasto "Elenco" mostra tutti quelli dello stesso tipo in una pagina sola. Da lì li migliori (anche tutti insieme) e sposti i lavoratori con − e +.</li>' +
      '<li><b>Macchine piene di roba grezza?</b> Tocca quella risorsa in alto: ti dice chi è fermo. Poi sposta i coloni con i tasti − e +.</li>' +
      '<li><b>Muovi la vista</b>: trascina col dito o col mouse.</li>' +
      '<li><b>Zoom</b>: il tasto con la lente (sotto la barra, a destra) avvicina in tre passi; sul telefono puoi anche allargare e stringere due dita. Da vicino gli edifici si toccano meglio, e il disegno resta fine.</li>' +
      '<li><b>La targhetta col numero</b> su ogni edificio è il suo livello. Blu = si può ancora migliorare. Verde = è al massimo che il Nucleo permette adesso.</li>' +
      '<li><b>In alto a destra</b>: pausa, velocità ×1 ×2 ×3 e menu.</li>' +
      '<li><b>Tastiera (PC)</b>: Spazio = pausa, 1 2 3 = velocità, + e − = zoom (o Ctrl e rotella), Esc = chiudi.</li>' +
      '<li><b>Mondi</b>: hai tre partite separate. Dal menu, "Schermata iniziale" salva e ti riporta alla scelta del mondo.</li>' +
      '<li><b>Suoni e musica</b>: dal menu scegli il volume di ognuno (bassi, medi, alti) o li spegni. Su iPhone, col telefono in silenzioso tace tutto.</li></ul>' +
      '<button class="btn largo" data-m="chiudi">Ho capito</button>');
  }

  /* una partita di prima della 1.2 è stata adeguata: si dice una volta cosa è cambiato e cosa è tornato indietro */
  function apriAdeguata() {
    var e = Z.state.adeguata, righe = [], t, r, reso = '';
    delete Z.state.adeguata;
    for (t in e.tolti) righe.push('<li><b>' + (PLURALE[t] || t) + '</b>: ' + e.tolti[t] + ' in meno</li>');
    for (r in e.reso) if (C.risorse[r]) reso += '<span class="c">' + ic(r) + Z.corto(e.reso[r]) + '</span> ';
    finestra('<h2>Il gioco è cambiato</h2>' +
      '<p>Ora ci sono <b>meno edifici, ma più grandi</b>: una Fonderia per ogni cosa da fondere, più posti di lavoro in ognuna, Alloggi con più letti, Magazzini più capienti. E le <b>ricerche</b> contano il doppio.</p>' +
      '<p>Nel tuo mondo ho smontato gli edifici di troppo (i più bassi di livello):</p><ul class="elenco">' + righe.join('') + '</ul>' +
      (reso ? '<p>Ti è tornato indietro tutto quello che erano costati:</p><p class="costo">' + reso + '</p>' : '') +
      '<p class="nota">Guarda dove mettere i lavoratori: ogni Fonderia ora ne può avere di più. Dal pannello di un edificio, "Elenco" te li mostra tutti insieme.</p>' +
      '<button class="btn largo" data-m="chiudi">Ho capito</button>');
    Z.State.salva();
  }

  function apriIntro() {
    finestra('<h2>Zars</h2>' +
      '<p>Un sasso, una torretta e un robottino di nome Briciola: per ora il tuo avamposto nella <b>Cintura di Zars</b> è tutto qui.</p>' +
      '<p>Scava la roccia, coltiva sotto le cupole, chiama coloni e fai crescere tutto, un pezzo alla volta.</p>' +
      '<p class="nota">Si comincia toccando le rocce a blocchi sotto la superficie.</p>' +
      '<button class="btn largo" data-m="chiudi">Si parte</button>');
  }

  function azioneMenu(m, el) {
    var ta;
    switch (m) {
      case 'chiudi': chiudiFinestra(); break;
      case 'guarda': chiudiFinestra(); G.guarda(el.dataset.id); break;
      case 'vola':
        var rv = G.viaggia(el.dataset.id);
        if (rv.ok) { chiaveMappa = ''; aggiornaMappa(); } else spiega(rv);
        break;
      case 'salva': toast(Z.State.salva() ? 'Partita salvata.' : 'Non riesco a salvare in questo browser. Usa "Esporta".', ''); chiudiFinestra(); break;
      case 'aiuto': apriAiuto(); break;
      case 'colonia': apriColonia(); break;
      case 'finale': apriFinale(); break;
      case 'titolo':                       // salva e torna alla schermata iniziale (ricaricando la pagina senza "?gioca")
        Z.State.salva();
        Z.State.bloccato = true;
        location.href = location.pathname;
        break;
      case 'suoni': if (Z.Audio) { Z.Audio.cambia('suoni'); el.textContent = testoSuoni(); } break;
      case 'musica': if (Z.Audio) { Z.Audio.cambia('musica'); el.textContent = testoMusica(); } break;
      case 'esporta':
        finestra('<h2>Esporta</h2><p>Questo codice è la tua partita. Copialo e tienilo da parte (per esempio nelle Note).</p>' +
          '<textarea id="codice" readonly>' + Z.State.esporta() + '</textarea>' +
          '<button class="btn largo" data-m="copia">Copia il codice</button>' +
          '<button class="btn largo sec" data-m="chiudi">Chiudi</button>');
        break;
      case 'copia':
        ta = $('codice');
        ta.focus(); ta.select();
        try { ta.setSelectionRange(0, ta.value.length); } catch (e) { /* ok */ }
        var fatto = false;
        try { fatto = document.execCommand('copy'); } catch (e2) { fatto = false; }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ta.value).then(function () { toast('Codice copiato.'); }, function () { if (!fatto) toast('Tieni premuto sul codice e scegli "Copia".', 'no'); });
        } else toast(fatto ? 'Codice copiato.' : 'Tieni premuto sul codice e scegli "Copia".', fatto ? '' : 'no');
        break;
      case 'importa':
        finestra('<h2>Importa</h2><p>Incolla qui un codice esportato. <b>La partita di adesso verrà sostituita.</b></p>' +
          '<textarea id="codice" placeholder="ZARS1:..."></textarea><p id="errore" class="nota avviso"></p>' +
          '<button class="btn largo" data-m="carica">Carica questa partita</button>' +
          '<button class="btn largo sec" data-m="chiudi">Annulla</button>');
        break;
      case 'carica':
        var st = Z.State.leggiCodice($('codice').value);
        if (!st) { $('errore').textContent = 'Questo codice non va bene. Controlla di averlo copiato tutto.'; break; }
        Z.state = st;
        Z.State.salva();
        Z.State.bloccato = true;
        rientra();
        break;
      case 'reset':
        if (confermaReset > performance.now()) { Z.State.cancella(); rientra(); }
        else { confermaReset = performance.now() + 4000; el.textContent = 'Sicuro? Perdi tutto. Tocca ancora.'; }
        break;
    }
  }

  /* --- i tasti: un "tocco" fatto in casa ---
     Su iPhone il "click" normale a volte non arriva (Safari, se la pagina cambia
     mentre tocchi, pensa che tu stia solo passando sopra). Qui il tasto scatta
     quando il dito si alza, senza aspettare il click. Il click vero resta come
     riserva (tastiera, casi strani) ma non vale due volte.                      */
  var toccoFatto = -99999;
  function firma(el) { return el.id + '|' + JSON.stringify(el.dataset); }
  function alTocco(scatola, quali, fai, soloClick) {
    var giu = null;
    scatola.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button > 0) { giu = null; return; }
      var el = e.target.closest ? e.target.closest(quali) : null;
      giu = el && scatola.contains(el) ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), firma: firma(el) } : null;
    });
    scatola.addEventListener('pointercancel', function () { giu = null; });       // era uno scorrimento, non un tocco
    scatola.addEventListener('pointerup', function (e) {
      var g0 = giu; giu = null;
      if (!g0 || e.pointerId !== g0.id) return;
      if (Math.abs(e.clientX - g0.x) + Math.abs(e.clientY - g0.y) > 16 || performance.now() - g0.t > 900) return;
      var sotto = document.elementFromPoint(e.clientX, e.clientY);
      var el = sotto && sotto.closest ? sotto.closest(quali) : null;
      if (!el || !scatola.contains(el) || firma(el) !== g0.firma) return;
      if (soloClick && soloClick(el)) return;
      toccoFatto = performance.now();
      fai(el);
    });
    scatola.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest(quali) : null;
      if (!el || !scatola.contains(el)) return;
      if (performance.now() - toccoFatto < 600 && !(soloClick && soloClick(el))) return;      // già scattato col tocco
      fai(el);
    });
  }
  UI.alTocco = alTocco;       // lo usa anche la schermata iniziale

  /* ------------------------------------------------------------
     AVVIO
     ------------------------------------------------------------ */
  UI.init = function (nuovaPartita) {
    var cv = $('scene'), v = Z.view;

    /* --- tocchi e trascinamento sulla scena --- */
    var dito = null;
    /* due dita che si allargano o si stringono = zoom, un passo alla volta */
    var dita = {}, pizzico = null;
    function quante() { return Object.keys(dita).length; }
    function traLeDita() {
      var k = Object.keys(dita), p = dita[k[0]], q = dita[k[1]];
      return { d: Math.sqrt((p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y)), x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    }
    function zoomma(z, x, y) {
      if (!Z.Render.cambiaZoom(z, x, y)) return false;
      suono('tocco'); tastoZoom(); misura();
      return true;
    }
    UI.zoomma = zoomma;
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') {
        dita[e.pointerId] = { x: e.clientX, y: e.clientY };
        if (quante() === 2) {                          // il secondo dito: da qui è un pizzico, non un tocco né un trascinamento
          dito = null; v.trascina = false;
          pizzico = { d: traLeDita().d };
          return;
        }
        if (quante() > 2) return;
      }
      if (dito && !e.isPrimary) return;                // un secondo dito appoggiato: lo ignoro
      dito = {
        id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: v.camX, cy: v.camY,
        cella: Z.Render.cellaDaPunto(e.clientX, e.clientY),     // la cella sotto il dito quando si appoggia: è quella che conta
        mosso: false, t0: performance.now(), lontano: 0, ox: 0, oy: 0
      };
      try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    });
    cv.addEventListener('pointermove', function (e) {
      if (dita[e.pointerId]) { dita[e.pointerId].x = e.clientX; dita[e.pointerId].y = e.clientY; }
      if (pizzico) {
        if (quante() < 2) return;
        var tra = traLeDita(), rap = pizzico.d > 0 ? tra.d / pizzico.d : 1;
        if (rap > 1.28 || rap < 0.78) {                // abbastanza per un passo di zoom; poi si riparte da qui
          zoomma(Z.Render.zoom() + (rap > 1 ? 1 : -1), tra.x, tra.y);
          pizzico.d = tra.d;
        }
        return;
      }
      if (!dito) {
        if (e.pointerType === 'mouse') v.hover = Z.Render.cellaDaPunto(e.clientX, e.clientY);
        return;
      }
      if (e.pointerId !== dito.id) return;
      var dx = e.clientX - dito.sx, dy = e.clientY - dito.sy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > dito.lontano) dito.lontano = dist;
      // un dito che tocca scivola sempre di qualche pixel: diventa un trascinamento solo oltre i 18
      if (!dito.mosso && dist > 18) { dito.mosso = true; dito.ox = dx; dito.oy = dy; v.trascina = true; }
      if (dito.mosso) { v.camX = dito.cx + dx - dito.ox; v.camY = dito.cy + dy - dito.oy; }
    });
    function su(e) {
      delete dita[e.pointerId];
      if (pizzico) { if (quante() === 0) pizzico = null; return; }      // finito il pizzico: nessun tocco, nessun trascinamento
      if (!dito || e.pointerId !== dito.id) return;
      var era = dito;
      dito = null; v.trascina = false;
      if (e.type !== 'pointerup') return;
      // un tocco svelto che è scivolato un po' resta un tocco (e la vista torna dov'era)
      var svelto = performance.now() - era.t0 < 220 && era.lontano < 30;
      if (era.mosso && svelto) { v.camX = era.cx; v.camY = era.cy; }
      if (!era.mosso || svelto) toccoCella(era.cella.x, era.cella.y);
    }
    cv.addEventListener('pointerup', su);
    cv.addEventListener('pointercancel', su);
    cv.addEventListener('lostpointercapture', function (e) { if (dito && e.pointerId === dito.id && dito.mosso) { dito = null; v.trascina = false; } });
    cv.addEventListener('pointerleave', function () { v.hover = null; });
    var ultimaRotella = 0;
    cv.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {                    // Ctrl + rotella (o il pizzico sul trackpad) = zoom, verso il puntatore
        if (performance.now() - ultimaRotella < 180 || Math.abs(e.deltaY) < 1) return;
        ultimaRotella = performance.now();
        zoomma(Z.Render.zoom() + (e.deltaY < 0 ? 1 : -1), e.clientX, e.clientY);
        return;
      }
      v.vaiY = null; v.vaiX = null; v.camY -= e.deltaY * 0.6; v.camX -= e.deltaX * 0.6;
    }, { passive: false });
    // niente zoom della pagina con due dita o doppio tocco (Safari)
    ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) { document.addEventListener(ev, function (e) { e.preventDefault(); }); });
    var ultimoTap = 0;
    document.addEventListener('touchend', function (e) {
      var ora = Date.now();
      // ...ma mai sui tasti: due tocchi veloci su un tasto devono valere due volte
      if (ora - ultimoTap < 320 && e.cancelable && !(e.target && e.target.closest && e.target.closest('textarea, button, [data-act], [data-m], [data-r]'))) e.preventDefault();
      ultimoTap = ora;
    }, { passive: false });
    document.addEventListener('contextmenu', function (e) { if (!(e.target && e.target.tagName === 'TEXTAREA')) e.preventDefault(); });

    /* --- pannello --- */
    var p = $('panel');
    p.addEventListener('pointerdown', function () { occupatoFino = performance.now() + 700; });
    alTocco(p, '[data-act]', function (el) { occupatoFino = 0; azione(el.dataset); });

    /* --- barra in alto --- */
    function toccoBarra(el) {
      var a = G.casa(), r = el.dataset.r;
      suono('tocco');
      if (r === '_coloni') toast(ic('colono') + '<b>Coloni</b>: ' + a.pop + ' su ' + G.letti(a) + ' letti' + (G.robot(a) ? ', più ' + G.robot(a) + ' robot' : '') + '. Senza lavoro: ' + G.liberi(a) + '.' + (a.fame ? ' Hanno fame! ' : ' ') + testoBilancio(a), 'lungo');
      else if (C.risorse[r]) guardaRisorsa(r);
      else if (r === '_nucleo') { var n = G.trova(G.casa(), 'nucleo'); seleziona({ x: n.x, y: n.y }); }
      else if (r === '_mappa') apriMappa();
      else if (r === '_stiva') seleziona({ x: C.asteroidi[G.A().id].colonnaNave, y: 0 });
    }
    alTocco($('stato'), '[data-r]', toccoBarra);
    alTocco($('res'), '[data-r]', toccoBarra);
    alTocco($('mission'), '[data-act]', function (el) {
      if (el.dataset.act === 'chiudi-mis') { suono('tocco'); Z.state.taccuino = false; }
      else if (el.dataset.act === 'ritira') G.ritira();
      else if (el.dataset.act === 'finale') { suono('apri'); apriFinale(); }
      barraMissione(); barraRisorse();
    });
    alTocco($('zoomBox'), 'button', function () {
      var z = Z.Render.zoom();
      zoomma(z >= Z.Render.zoomMax ? 0 : z + 1);
    });
    tastoZoom();
    $('btnTask').querySelector('img').src = Z.Icons.url('taccuino');
    $('btnMap').querySelector('img').src = Z.Icons.url('mappa');
    alTocco($('controls'), 'button', function (el) {
      var st = Z.state;
      if (el.id === 'btnMap') { suono('apri'); apriMappa(); }
      else if (el.id === 'btnTask') { suono('apri'); st.taccuino = st.taccuino === false; barraMissione(); }
      else if (el.id === 'btnPause') { suono('tocco'); st.pausa = !st.pausa; barraRisorse(); }
      else if (el.id === 'btnSpeed') {
        suono('tocco');
        var l = C.tempo.velocita, i = l.indexOf(st.velocita);
        st.velocita = l[(i + 1) % l.length];
        barraRisorse();
      } else if (el.id === 'btnMenu') { suono('apri'); apriMenu(); }
    });
    // "Copia il codice" resta sul click vero: è l'unico modo sicuro di copiare negli appunti
    alTocco($('modal'), '[data-m]', function (el) {
      if (el.dataset.m !== 'suoni') suono('tocco');
      azioneMenu(el.dataset.m, el);
    }, function (el) { return el.dataset.m === 'copia'; });
    $('modal').addEventListener('click', function (e) {
      if (e.target === $('modal') && performance.now() - toccoFatto > 600 && !$('modal').querySelector('textarea')) chiudiFinestra();
    });

    /* --- tastiera (PC) --- */
    document.addEventListener('keydown', function (e) {
      if (e.target && e.target.tagName === 'TEXTAREA') return;
      if (e.key === ' ') { e.preventDefault(); Z.state.pausa = !Z.state.pausa; barraRisorse(); }
      else if (e.key === '1' || e.key === '2' || e.key === '3') { Z.state.velocita = +e.key; barraRisorse(); }
      else if (e.key === 'Escape') { if (!$('modal').classList.contains('hidden')) chiudiFinestra(); else seleziona(null); }
      else if (e.key === '+' || e.key === '=') zoomma(Z.Render.zoom() + 1);
      else if (e.key === '-' || e.key === '_') zoomma(Z.Render.zoom() - 1);
    });

    /* --- cose che succedono nel gioco -> messaggi --- */
    Z.on('scoperta', function (d) {
      if (d.ris === 'regolite') return;
      toast(ic(d.ris) + 'Nuova scoperta: <b>' + nomeRis(d.ris) + '</b>. ' + C.risorse[d.ris].desc, 'lungo');
    });
    Z.on('filone', function (d) {
      var st = Z.state;
      if (!st.visti.filone) {
        st.visti.filone = true;
        toast(ic(d.ris) + '<b>Un filone!</b> Non finisce mai: toccalo quando vuoi per estrarre ancora.', 'lungo');
      } else toast(ic(d.ris) + 'Un filone di <b>' + nomeRis(d.ris).toLowerCase() + '</b>!');
    });
    Z.on('colono', function (d) {
      var st = Z.state;
      if (!st.visti.colono) {
        st.visti.colono = true;
        toast(ic('colono') + '<b>È arrivato un colono!</b> Tocca un edificio col casco tratteggiato per metterlo al lavoro.', 'lungo');
      } else toast(ic('colono') + 'È arrivato un colono. Ora siete in ' + d.pop + '.');
    });
    Z.on('fame', function (d) {
      if (!d.on || Z.state.tempo - ultimaFame < 45) return;
      ultimaFame = Z.state.tempo;
      toast(ic('cibo') + '<b>Il cibo è finito.</b> I coloni lavorano più piano finché non ce n\'è. Migliora cupole e serre.', 'no');
    });
    var ultimaSecca = -999;
    Z.on('secca', function () {
      if (Z.state.tempo - ultimaSecca < 90) return;
      ultimaSecca = Z.state.tempo;
      toast(ic('ghiaccio') + '<b>È finito il ghiaccio.</b> Cupole e serre seminano alghe, che rendono poco. Migliora le Trivelle del ghiaccio o dai loro più lavoratori.', 'no');
    });
    Z.on('costruito', function (d) {
      var nome = C.edifici[d.b.t].nome;
      toast(d.nuovo ? '<b>' + nome + '</b>: costruzione finita.' : '<b>' + nome + '</b> al livello ' + d.b.lvl + '.');
      ultimoPannello = null;
    });
    Z.on('trapano', function (d) {
      toast(ic('trapano') + '<b>' + C.trapani[d.lvl].nome + ' pronto!</b> Scava più in fretta e buca roccia più dura.', 'lungo');
    });
    Z.on('nucleo', function (d) {
      finestra('<h2>Nucleo al livello ' + d.lvl + '!</h2><ul class="elenco"><li>' + sbloccaTesto(d.lvl).join('</li><li>') + '</li></ul>' +
        '<button class="btn largo" data-m="chiudi">Avanti</button>');
      ultimoPannello = null;
    });
    Z.on('faro', function (d) {
      ultimoPannello = null;
      if (d.acceso) {
        suono('finale');
        if (Z.state.qui !== 'casa') G.guarda('casa');
        seleziona(null);
        var nu = G.trova(G.casa(), 'nucleo');
        if (nu) Z.Render.mostra(nu.x, 0);
        apriFinale();
      } else {
        suono('faro');
        var resta = C.faro.tappe.length - d.tappa;
        toast(ic('faro') + '<b>' + C.faro.tappe[d.tappa - 1].nome + '</b> del Faro: fatto. ' + (resta === 1 ? 'Manca solo l\'accensione.' : 'Mancano ' + resta + ' pezzi.'), 'lungo');
      }
    });
    Z.on('nave', function () {
      finestra('<h2>La navicella è pronta!</h2>' +
        '<p>Briciola fa tre giri di gioia intorno all\'Hangar. Da qui si vedono le luci degli altri asteroidi della Cintura.</p>' +
        '<p>In alto è comparso il tasto della <b>Mappa</b>: da lì mandi la navicella (con Briciola a bordo) sugli asteroidi vicini.</p>' +
        '<p class="nota">Lontano da Casa la roccia è più dura ma più ricca. Quello che scavi finisce nella stiva e si scarica da solo quando torni.</p>' +
        '<button class="btn largo" data-m="chiudi">Bene!</button>');
      barraRisorse();
    });
    Z.on('partenza', function (d) {
      toast(ic('mappa') + 'La navicella parte per <b>' + nomeAst(d.verso) + '</b>: arriva tra ' + secondi(d.tempo) + '.');
      ultimoPannello = null;
    });
    Z.on('arrivo', function (d) {
      var eraMappa = mappaAperta;
      if (eraMappa) chiudiFinestra();
      sel = null; selRis = null; selLista = null; ultimoPannello = null;
      aggiornaPannello(true); barraRisorse(); misura();
      if (d.nuovo) {
        var cfg = C.asteroidi[d.dove];
        finestra('<h2>' + cfg.nome + '</h2><p>' + (cfg.desc || '') + '</p>' +
          '<p>Briciola scende dalla navicella. Qui la roccia è più dura che a Casa: tocca i blocchi per scavare, come sempre.</p>' +
          (cfg.soloRobot ? '<p>' + ic('robot') + ' <b>Solo robot:</b> per le Trivelle di questo asteroide servono i robot delle Stazioni robot. I coloni qui non resistono.</p>' : '') +
          '<p class="nota">Quello che trovi finisce nella <b>stiva</b> (in alto a sinistra). Quando è piena, torna a Casa dalla Mappa: si scarica da sola.</p>' +
          '<button class="btn largo" data-m="chiudi">Si scava!</button>');
      } else if (d.dove === 'casa') {
        toast(ic('stiva') + 'La navicella è a Casa.' + (d.scaricato ? ' Scaricati <b>' + d.scaricato + '</b> pezzi.' : ''), d.scaricato ? 'lungo' : '');
      } else toast(ic('mappa') + 'La navicella è arrivata su <b>' + nomeAst(d.dove) + '</b>.');
    });
    Z.on('vista', function () {
      sel = null; selRis = null; selLista = null; ultimoPannello = null;
      aggiornaPannello(true); barraRisorse(); misura();
    });
    Z.on('razzo', function (d) {
      var st = Z.state;
      if (d.fase !== 'arriva' || st.visti.razzo) return;
      st.visti.razzo = true;
      toast(ic('razzo') + '<b>Il primo razzetto è arrivato!</b> Ha portato ' + d.carico + ' pezzi da ' + nomeAst(d.ast) + '. D\'ora in poi fa tutto da solo.', 'lungo');
    });
    Z.on('missione', function () { misDaRifare = true; });
    Z.on('ricerca', function (d) {
      toast(ic('dati') + '<b>' + C.ricerche[d.id].nome + '</b> al livello ' + d.lvl + '.');
      ultimoPannello = null;
    });

    window.addEventListener('resize', function () { Z.Render.resize(); misura(); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { Z.Render.resize(); misura(); }, 250); });

    barraRisorse(); barraMissione(); misura();
    Z.Render.layout();
    if (nuovaPartita) apriIntro();
    else if (Z.state.adeguata) apriAdeguata();
  };

  /* chiamata a ogni fotogramma */
  UI.update = function (dt) {
    conto += dt; contoBarre += dt;
    if (contoBarre >= 0.08) { contoBarre = 0; if (sel) aggiornaBarre(); }
    if (conto < 0.2) return;
    conto = 0;
    barraRisorse();
    barraMissione();
    aggiornaPannello(false);
    aggiornaMappa();
    misura();
  };

})(window.ZARS = window.ZARS || {});
