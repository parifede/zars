/* ZARS — le regole del gioco.
   Qui non c'è grafica: solo cosa succede quando passa il tempo
   e quando il giocatore fa un'azione.                             */
(function (Z) {
  'use strict';

  var G = Z.Game = {};
  var W = Z.World;
  var C = Z.CONFIG;

  /* ------------------------------------------------------------
     DOMANDE: funzioni che leggono lo stato senza cambiarlo
     ------------------------------------------------------------ */
  G.A = function () { return Z.state.asteroidi[Z.state.qui]; };
  G.casa = function () { return Z.state.asteroidi.casa; };

  G.trova = function (a, tipo) {
    for (var i = 0; i < a.edifici.length; i++) if (a.edifici[i].t === tipo) return a.edifici[i];
    return null;
  };
  G.livelloNucleo = function () {
    var b = G.trova(G.casa(), 'nucleo');
    return b ? Math.max(1, b.lvl) : 1;
  };
  G.datiNucleo = function () { return C.nucleo[G.livelloNucleo()]; };
  G.bonus = function () { return G.datiNucleo().bonus || 1; };

  /* Spazio per ogni risorsa */
  G.capienza = function (a) {
    var c = G.datiNucleo().capienza;
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i];
      if (b.t === 'magazzino' && b.lvl > 0) c += C.edifici.magazzino.capienza[b.lvl - 1];
    }
    return c;
  };
  G.conta = function (a, tipo) {
    var n = 0;
    for (var i = 0; i < a.edifici.length; i++) if (a.edifici[i].t === tipo) n++;
    return n;
  };
  G.massimo = function (tipo) { return (G.datiNucleo().massimi || {})[tipo] || 0; };
  /* A che livello di Nucleo si sblocca un edificio */
  G.sbloccoA = function (tipo) {
    for (var i = 1; i < C.nucleo.length; i++) if ((C.nucleo[i].massimi || {})[tipo]) return i;
    return 0;
  };
  G.livelloMax = function (tipo) {
    return Math.min(G.livelloNucleo(), C.edifici[tipo].costi.length);
  };
  G.letti = function (a) {
    var n = 0;
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i];
      if (b.t === 'alloggio' && b.lvl > 0) n += C.edifici.alloggio.letti[b.lvl - 1];
    }
    return n;
  };
  G.occupati = function (a) {
    var n = 0;
    for (var i = 0; i < a.edifici.length; i++) n += a.edifici[i].w || 0;
    return n;
  };
  G.liberi = function (a) { return a.pop - G.occupati(a); };

  G.ha = function (a, costo) {
    for (var r in costo) if ((a.ris[r] || 0) < costo[r]) return false;
    return true;
  };
  /* Lista di quello che manca per pagare un costo */
  G.manca = function (a, costo) {
    var l = [];
    for (var r in costo) {
      var m = costo[r] - (a.ris[r] || 0);
      if (m > 0) l.push({ ris: r, n: Math.ceil(m) });
    }
    return l;
  };

  G.trapano = function () { return C.trapani[Z.state.trapano]; };

  /* Quanti secondi serve per finire un lavoro in coda */
  G.tempoLavoro = function (a, it) {
    var vel = G.trapano().velocita;
    if (it.k === 'estrai') return C.filone.tempoManuale / vel;
    return W.strato(a, it.y).tempoScavo / vel;
  };

  G.ricetta = function (b) {
    var lista = C.ricette[b.t];
    for (var i = 0; i < lista.length; i++) if (lista[i].id === b.ric) return lista[i];
    return lista[0];
  };
  function ricettaPerId(tipo, id) {
    var lista = C.ricette[tipo];
    for (var i = 0; i < lista.length; i++) if (lista[i].id === id) return lista[i];
    return lista[0];
  }

  G.ortoPronto = function (o) { return !!o.c && o.t >= C.colture[o.c].tempo; };
  G.ortiPronti = function (b) {
    var n = 0;
    for (var i = 0; i < b.orti.length; i++) if (G.ortoPronto(b.orti[i])) n++;
    return n;
  };

  /* ------------------------------------------------------------
     RISORSE
     ------------------------------------------------------------ */
  function paga(a, costo) {
    for (var r in costo) a.ris[r] = (a.ris[r] || 0) - costo[r];
  }
  function segnaSpesa(b, costo) {
    for (var r in costo) b.spesa[r] = (b.spesa[r] || 0) + costo[r];
  }

  /* Aggiunge risorse. Quelle fatte "a mano" entrano sempre;
     quelle automatiche si fermano se il magazzino è pieno.
     Ritorna quante ne sono entrate davvero.                     */
  G.prendi = function (a, ris, n, opz) {
    opz = opz || {};
    var ora = a.ris[ris] || 0;
    if (!opz.manuale) n = Math.min(n, G.capienza(a) - ora);
    if (n <= 0) return 0;
    a.ris[ris] = ora + n;
    var st = Z.state;
    st.tot[ris] = (st.tot[ris] || 0) + n;
    if (!st.scoperte[ris]) {
      st.scoperte[ris] = true;
      Z.emit('scoperta', { ris: ris });
    }
    if (opz.x != null) Z.emit('numerino', { x: opz.x, y: opz.y, ris: ris, n: n });
    return n;
  };

  /* ------------------------------------------------------------
     AZIONI DEL GIOCATORE
     Ogni azione ritorna { ok: true } oppure { ok: false, perche: '...' }
     ------------------------------------------------------------ */

  /* Tocco su una roccia (scava) o su un filone aperto (estrai a mano).
     Se era già in coda, la toglie.                                      */
  G.scava = function (x, y) {
    var a = G.A();
    var cella = W.cella(a, x, y);
    if (!cella || y === 0) return { ok: false, perche: 'niente' };
    var i = W.inCoda(a, x, y);
    var tr = G.trapano();

    if (cella.st === W.APERTA) {
      if (!cella.v) return { ok: false, perche: 'niente' };
      if (a.coda.length >= tr.coda) return { ok: false, perche: 'coda' };
      a.coda.push({ x: x, y: y, p: 0, k: 'estrai' });
      return { ok: true };
    }
    if (i >= 0) { a.coda.splice(i, 1); return { ok: true, tolta: true }; }
    if (cella.st === W.NASCOSTA) return { ok: false, perche: 'lontana' };
    var s = W.strato(a, y);
    if (s.durezza > tr.potenza) return { ok: false, perche: 'dura', serve: s.durezza };
    if (a.coda.length >= tr.coda) return { ok: false, perche: 'coda' };
    a.coda.push({ x: x, y: y, p: 0, k: 'scava' });
    return { ok: true };
  };

  /* Si può costruire quel tipo in quel punto? */
  G.postoAdatto = function (a, tipo, x, y) {
    var def = C.edifici[tipo];
    var cella = W.cella(a, x, y);
    if (!cella || W.edificioIn(a, x, y)) return false;
    if (def.dove === 'superficie') return y === 0;
    if (y === 0 || cella.st !== W.APERTA) return false;
    if (def.dove === 'filone') return !!cella.v;
    return !cella.v;
  };

  G.costruisci = function (tipo, x, y) {
    var a = G.A();
    var def = C.edifici[tipo];
    if (!def || tipo === 'nucleo') return { ok: false, perche: 'niente' };
    if (!G.postoAdatto(a, tipo, x, y)) return { ok: false, perche: 'posto' };
    var max = G.massimo(tipo);
    if (max <= 0) return { ok: false, perche: 'bloccato', livello: G.sbloccoA(tipo) };
    if (G.conta(a, tipo) >= max) return { ok: false, perche: 'limite', max: max };
    var costo = def.costi[0];
    if (!G.ha(a, costo)) return { ok: false, perche: 'costo', manca: G.manca(a, costo) };
    paga(a, costo);
    var b = {
      id: Z.state.prossimoId++, t: tipo, x: x, y: y,
      lvl: 0, w: 0, cant: { t: 0, tot: def.tempi[0] }, spesa: {}
    };
    segnaSpesa(b, costo);
    a.edifici.push(b);
    // se in coda c'era un'estrazione a mano su quel filone, la tolgo
    for (var i = a.coda.length - 1; i >= 1; i--) {
      if (a.coda[i].x === x && a.coda[i].y === y) a.coda.splice(i, 1);
    }
    return { ok: true, b: b };
  };

  /* Costo e tempo del prossimo livello (o null se non si può salire) */
  G.prossimoLivello = function (b) {
    if (b.t === 'nucleo') {
      var n = C.nucleo[b.lvl + 1];
      return n ? { costo: n.costo, tempo: n.tempo } : null;
    }
    var def = C.edifici[b.t];
    if (b.lvl >= def.costi.length) return null;
    return { costo: def.costi[b.lvl], tempo: def.tempi[b.lvl] };
  };

  G.migliora = function (b) {
    var a = G.A();
    if (!b || b.cant) return { ok: false, perche: 'niente' };
    var p = G.prossimoLivello(b);
    if (!p) return { ok: false, perche: 'massimo' };
    if (b.t !== 'nucleo' && b.lvl >= G.livelloNucleo()) return { ok: false, perche: 'nucleo', livello: b.lvl + 1 };
    if (b.t === 'hangar' && b.nv === 1) return { ok: false, perche: 'niente' };
    if (!G.ha(a, p.costo)) return { ok: false, perche: 'costo', manca: G.manca(a, p.costo) };
    paga(a, p.costo);
    segnaSpesa(b, p.costo);
    b.cant = { t: 0, tot: p.tempo };
    return { ok: true };
  };

  /* Smonta un edificio: ti torna indietro tutto quello che hai speso */
  G.smonta = function (b) {
    var a = G.A();
    if (!b || b.t === 'nucleo') return { ok: false, perche: 'niente' };
    if (b.t === 'hangar' && b.nv) return { ok: false, perche: 'nave' };
    for (var r in b.spesa) a.ris[r] = (a.ris[r] || 0) + b.spesa[r];
    if ((b.t === 'fonderia' || b.t === 'officina') && b.on) {
      var rc = ricettaPerId(b.t, b.rid);       // restituisce anche il lavoro a metà
      for (var k in rc.da) a.ris[k] = (a.ris[k] || 0) + rc.da[k];
    }
    a.edifici.splice(a.edifici.indexOf(b), 1);
    // se spariscono dei letti, i coloni in più ripartono
    var letti = G.letti(a);
    if (a.pop > letti) a.pop = letti;
    for (var i = a.edifici.length - 1; i >= 0 && G.occupati(a) > a.pop; i--) {
      if (a.edifici[i].w > 0) a.edifici[i].w--;
    }
    return { ok: true };
  };

  G.assegna = function (b, su) {
    var a = G.A();
    var def = b && C.edifici[b.t];
    if (!def || !def.lavoratori || b.cant && b.lvl === 0) return { ok: false, perche: 'niente' };
    if (su) {
      if (b.w >= def.lavoratori) return { ok: false, perche: 'niente' };
      if (G.liberi(a) <= 0) return { ok: false, perche: 'coloni' };
      b.w++;
    } else if (b.w > 0) {
      b.w--;
    }
    return { ok: true };
  };

  G.scegliColtura = function (b, id) {
    var cr = C.colture[id];
    if (!b || b.t !== 'cupola' || !cr) return { ok: false, perche: 'niente' };
    if (cr.nucleo > G.livelloNucleo()) return { ok: false, perche: 'bloccato', livello: cr.nucleo };
    b.coltura = id;
    return { ok: true };
  };

  /* Raccolta a mano: prende tutto quello che è pronto e risemina */
  G.raccogli = function (b) {
    var a = G.A();
    if (!b || b.t !== 'cupola' || b.cant) return { ok: false, perche: 'niente' };
    var presi = 0;
    for (var i = 0; i < b.orti.length; i++) {
      var o = b.orti[i];
      if (G.ortoPronto(o)) {
        presi += C.colture[o.c].resa;
        o.c = null; o.t = 0;
        semina(a, b, o);
      }
    }
    if (!presi) return { ok: false, perche: 'acerbo' };
    G.prendi(a, 'cibo', presi, { manuale: true, x: b.x, y: b.y });
    return { ok: true, n: presi };
  };

  G.scegliRicetta = function (b, id) {
    if (!b || !C.ricette[b.t]) return { ok: false, perche: 'niente' };
    b.ric = ricettaPerId(b.t, id).id;
    return { ok: true };
  };

  /* "Fermati quando ne hai N": così il colono non consuma tutto il materiale.
     verso = +1 o -1 per scorrere la lista dei limiti (0 = nessun limite) */
  G.cambiaLimite = function (b, verso) {
    if (!b || !C.ricette[b.t]) return { ok: false, perche: 'niente' };
    var lista = C.limitiProduzione;
    var i = lista.indexOf(b.lim || 0);
    if (i < 0) i = lista.length - 1;
    i = Math.max(0, Math.min(lista.length - 1, i + verso));
    b.lim = lista[i];
    return { ok: true };
  };

  /* Avvia una lavorazione a mano (si possono mettere in fila) */
  G.avvia = function (b) {
    var a = G.A();
    if (!b || !C.ricette[b.t] || b.cant) return { ok: false, perche: 'niente' };
    var r = G.ricetta(b);
    var giaPrenotate = (b.q || 0);
    // controllo che ci sia materiale anche per quelle già in fila
    var serve = {};
    for (var k in r.da) serve[k] = r.da[k] * (giaPrenotate + 1);
    if (!G.ha(a, serve)) return { ok: false, perche: 'costo', manca: G.manca(a, serve) };
    if (giaPrenotate >= 9) return { ok: false, perche: 'coda' };
    b.q = giaPrenotate + 1;
    return { ok: true };
  };

  G.miglioraTrapano = function () {
    var a = G.casa();
    var pr = C.trapani[Z.state.trapano + 1];
    if (!pr) return { ok: false, perche: 'massimo' };
    if (!G.ha(a, pr.costo)) return { ok: false, perche: 'costo', manca: G.manca(a, pr.costo) };
    paga(a, pr.costo);
    Z.state.trapano++;
    Z.emit('trapano', { lvl: Z.state.trapano });
    return { ok: true };
  };

  G.costruisciNave = function (b) {
    var a = G.A();
    if (!b || b.t !== 'hangar' || b.cant || b.nv) return { ok: false, perche: 'niente' };
    var costo = C.navicella.costo;
    if (!G.ha(a, costo)) return { ok: false, perche: 'costo', manca: G.manca(a, costo) };
    paga(a, costo);
    b.nv = 1; b.np = 0;
    return { ok: true };
  };

  /* ------------------------------------------------------------
     OBIETTIVI
     ------------------------------------------------------------ */
  G.missione = function () {
    var st = Z.state;
    var m = C.missioni[st.missione];
    if (!m) return null;
    var a = G.casa();
    var ora = 0, i;
    switch (m.tipo) {
      case 'scavate': ora = st.stat.scavate; break;
      case 'edificio':
        for (i = 0; i < a.edifici.length; i++) {
          if (a.edifici[i].t === m.edificio && a.edifici[i].lvl >= (m.livello || 1)) ora++;
        }
        break;
      case 'totale': ora = st.tot[m.ris] || 0; break;
      case 'coloni': ora = a.pop; break;
      case 'lavoratori': ora = G.occupati(a); break;
      case 'trapano': ora = st.trapano; break;
      case 'nucleo': ora = G.livelloNucleo(); break;
      case 'nave': ora = st.nave ? 1 : 0; break;
    }
    // per trapano e nucleo conta "arrivare al livello n"
    var fatto = ora >= m.n;
    return { m: m, ora: Math.min(Math.floor(ora), m.n), n: m.n, fatto: fatto, indice: st.missione, totale: C.missioni.length };
  };

  G.ritira = function () {
    var info = G.missione();
    if (!info || !info.fatto) return { ok: false, perche: 'niente' };
    var a = G.casa();
    for (var r in info.m.premio) G.prendi(a, r, info.m.premio[r], { manuale: true });
    Z.state.missione++;
    Z.emit('missione', { fatta: info.m, premio: info.m.premio });
    return { ok: true };
  };

  /* ------------------------------------------------------------
     IL TEMPO CHE PASSA
     ------------------------------------------------------------ */
  G.tick = function (dt) {
    var st = Z.state;
    st.tempo += dt;
    for (var id in st.asteroidi) passo(st.asteroidi[id], dt);
  };

  function passo(a, dt) {
    lavoraCoda(a, dt);
    var bonus = G.bonus();
    var fame = a.fame ? C.coloni.rallentamentoFame : 1;
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i];
      if (b.cant) {
        b.cant.t += dt;
        if (b.cant.t >= b.cant.tot) finisci(a, b);
        continue;
      }
      switch (b.t) {
        case 'cupola': passoCupola(a, b, dt, bonus); break;
        case 'fonderia':
        case 'officina': passoMacchina(a, b, dt, bonus, fame); break;
        case 'trivella': passoTrivella(a, b, dt, bonus, fame); break;
        case 'hangar': passoHangar(a, b, dt); break;
      }
    }
    passoColoni(a, dt);
  }

  /* --- la coda di scavo: una roccia alla volta --- */
  function lavoraCoda(a, dt) {
    if (!a.coda.length) return;
    var it = a.coda[0];
    it.p += dt;
    if (it.p < G.tempoLavoro(a, it)) return;
    a.coda.shift();
    var cella = W.cella(a, it.x, it.y);
    if (!cella) return;
    if (it.k === 'estrai') {
      if (cella.v) G.prendi(a, cella.v, C.filone.resaManuale, { manuale: true, x: it.x, y: it.y });
      return;
    }
    if (cella.st === W.APERTA) return;
    var s = W.strato(a, it.y);
    cella.st = W.APERTA;
    Z.state.stat.scavate++;
    W.rivela(a, it.x, it.y);
    Z.emit('scavata', { x: it.x, y: it.y, strato: W.indiceStrato(a, it.y) });
    G.prendi(a, 'regolite', s.regolite, { manuale: true, x: it.x, y: it.y });
    if (cella.v) {
      G.prendi(a, cella.v, C.filone.resaScoperta, { manuale: true, x: it.x, y: it.y });
      Z.emit('filone', { x: it.x, y: it.y, ris: cella.v });
    } else if (cella.c) {
      G.prendi(a, cella.c, s.resaTasca, { manuale: true, x: it.x, y: it.y });
    }
    cella.c = null;
  }

  /* --- fine di una costruzione o di un miglioramento --- */
  function finisci(a, b) {
    b.cant = null;
    b.lvl++;
    var nuovo = b.lvl === 1;
    var def = C.edifici[b.t];
    if (b.t === 'cupola') {
      if (nuovo) { b.coltura = 'alga'; b.orti = []; }
      while (b.orti.length < def.orti[b.lvl - 1]) b.orti.push({ c: null, t: 0 });
    } else if (b.t === 'fonderia' || b.t === 'officina') {
      if (nuovo) { b.ric = C.ricette[b.t][0].id; b.q = 0; b.on = false; b.p = 0; b.rid = null; b.lim = def.limiteIniziale || 0; }
    } else if (b.t === 'trivella') {
      if (nuovo) b.p = 0;
    } else if (b.t === 'hangar') {
      if (nuovo) { b.nv = 0; b.np = 0; }
    }
    if (b.t === 'nucleo') Z.emit('nucleo', { lvl: b.lvl });
    else Z.emit('costruito', { b: b, nuovo: nuovo });
  }

  /* --- cupola --- */
  function semina(a, b, o) {
    var id = b.coltura || 'alga';
    var cr = C.colture[id];
    b.secca = false;
    if (!G.ha(a, cr.costo)) {
      b.secca = true;            // manca il ghiaccio: ripiego sulle alghe
      id = 'alga';
      cr = C.colture.alga;
      if (!G.ha(a, cr.costo)) return false;
    }
    paga(a, cr.costo);
    o.c = id; o.t = 0;
    return true;
  }

  function passoCupola(a, b, dt, bonus) {
    for (var i = 0; i < b.orti.length; i++) {
      var o = b.orti[i];
      if (!o.c) { semina(a, b, o); continue; }
      var cr = C.colture[o.c];
      if (o.t < cr.tempo) o.t += dt * bonus;
      if (o.t >= cr.tempo && b.w > 0) {
        // il colono raccoglie da solo (se c'è spazio)
        var presi = G.prendi(a, 'cibo', cr.resa, { x: b.x, y: b.y });
        if (presi > 0) { o.c = null; o.t = 0; semina(a, b, o); }
      }
    }
  }

  /* --- fonderia e officina --- */
  function passoMacchina(a, b, dt, bonus, fame) {
    var def = C.edifici[b.t];
    var auto = b.w > 0;
    if (!b.on) {
      if (!auto && !(b.q > 0)) { b.stato = 'ferma'; return; }
      var r = G.ricetta(b);
      if (!G.ha(a, r.da)) { b.stato = 'manca'; if (!auto) b.q = 0; return; }
      if (auto) {
        var cap = G.capienza(a), pieno = false, basta = false;
        for (var k in r.a) {
          if ((a.ris[k] || 0) >= cap) pieno = true;
          else if (b.lim > 0 && (a.ris[k] || 0) >= b.lim) basta = true;
        }
        if (pieno) { b.stato = 'piena'; return; }
        if (basta) { b.stato = 'basta'; return; }
      }
      paga(a, r.da);
      b.on = true; b.p = 0; b.rid = r.id;
      if (b.q > 0) b.q--;
    }
    b.stato = 'ok';
    var rc = ricettaPerId(b.t, b.rid);
    b.p += dt * def.velocita[b.lvl - 1] * bonus * (auto ? fame : 1);
    if (b.p >= rc.tempo) {
      b.on = false; b.p = 0;
      for (var o in rc.a) G.prendi(a, o, rc.a[o], { manuale: true, x: b.x, y: b.y });
    }
  }

  /* --- trivella --- */
  function passoTrivella(a, b, dt, bonus, fame) {
    if (!(b.w > 0)) { b.stato = 'ferma'; return; }
    var cella = W.cella(a, b.x, b.y);
    if (!cella || !cella.v) { b.stato = 'ferma'; return; }
    if ((a.ris[cella.v] || 0) >= G.capienza(a)) { b.stato = 'piena'; return; }
    b.stato = 'ok';
    b.p += dt * bonus * fame;
    var ciclo = C.edifici.trivella.ciclo[b.lvl - 1];
    if (b.p >= ciclo) {
      b.p -= ciclo;
      G.prendi(a, cella.v, 1, { x: b.x, y: b.y });
    }
  }

  /* --- hangar: costruzione della navicella --- */
  function passoHangar(a, b, dt) {
    if (b.nv !== 1) return;
    b.np += dt;
    if (b.np >= C.navicella.tempo) {
      b.nv = 2;
      Z.state.nave = true;
      Z.emit('nave', {});
    }
  }

  /* --- coloni: arrivano e mangiano --- */
  function passoColoni(a, dt) {
    var cc = C.coloni;
    if (a.pop < G.letti(a) && !a.fame && (a.ris.cibo || 0) >= cc.ciboMinimoArrivo) {
      a.arrivo += dt;
      if (a.arrivo >= cc.arrivoOgni) {
        a.arrivo = 0;
        a.pop++;
        Z.emit('colono', { pop: a.pop });
      }
    } else {
      a.arrivo = 0;
    }
    if (a.pop <= 0) { a.pasto = 0; return; }
    a.pasto += dt * a.pop / cc.ciboOgni;
    while (a.pasto >= 1) {
      a.pasto -= 1;
      if ((a.ris.cibo || 0) >= 1) {
        a.ris.cibo -= 1;
        if (a.fame) { a.fame = false; Z.emit('fame', { on: false }); }
      } else {
        if (!a.fame) { a.fame = true; Z.emit('fame', { on: true }); }
        a.pasto = 0;
        break;
      }
    }
  }

})(window.ZARS = window.ZARS || {});
