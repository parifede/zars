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
  G.datiNucleo = function () { return C.nucleo[Math.min(G.livelloNucleo(), C.nucleo.length - 1)]; };
  G.bonus = function () { return G.datiNucleo().bonus || 1; };

  /* --- ricerche --- */
  G.ricerca = function (id) { return (Z.state.ricerche || {})[id] || 0; };
  /* di quanto moltiplica una ricerca (1 = niente, 1.3 = +30%) */
  G.effetto = function (id) {
    var r = C.ricerche[id];
    return r ? 1 + r.effetto * G.ricerca(id) : 1;
  };
  G.totaleRicerche = function () {
    var n = 0;
    for (var id in C.ricerche) n += G.ricerca(id);
    return n;
  };
  /* il livello di ricerca più alto che il tuo Laboratorio permette */
  G.livelloRicercaMax = function () {
    var a = G.casa(), lab = 0, n = 0;
    for (var i = 0; i < a.edifici.length; i++) if (a.edifici[i].t === 'laboratorio') lab = Math.max(lab, a.edifici[i].lvl);
    for (var k = 0; k < C.laboratorioPerLivello.length; k++) if (lab >= C.laboratorioPerLivello[k]) n = k + 1;
    return n;
  };
  G.costoRicerca = function (id) {
    var r = C.ricerche[id];
    return r ? r.costi[G.ricerca(id)] || null : null;
  };

  /* Spazio per ogni risorsa */
  var memoSpazio = null;       // durante un "passo" lo spazio si calcola una volta sola
  G.capienza = function (a) {
    if (memoSpazio && memoSpazio.a === a) return memoSpazio.v;
    var c = G.datiNucleo().capienza;
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i];
      if (b.t === 'magazzino' && b.lvl > 0) c += C.edifici.magazzino.capienza[b.lvl - 1];
    }
    return Math.round(c * G.effetto('scaffali'));
  };
  /* Le risorse di un costo che NON ci stanno in magazzino (serve più spazio) */
  G.spazioManca = function (a, costo) {
    var l = [], cap = G.capienza(a);
    for (var r in costo) if (costo[r] > cap) l.push({ ris: r, n: costo[r], spazio: cap });
    return l;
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
  /* i robot operai (non mangiano) */
  G.robot = function (a) {
    var n = 0;
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i];
      if (b.t === 'robot' && b.lvl > 0) n += C.edifici.robot.robot[b.lvl - 1];
    }
    return n;
  };
  /* coloni + robot: tutti quelli che possono lavorare */
  G.braccia = function (a) { return a.pop + G.robot(a); };
  G.occupati = function (a) {
    var n = 0;
    for (var i = 0; i < a.edifici.length; i++) n += a.edifici[i].w || 0;
    return n;
  };
  G.liberi = function (a) { return G.braccia(a) - G.occupati(a); };
  /* quanti lavoratori può avere un edificio al suo livello */
  G.postiLavoro = function (b) {
    var l = C.edifici[b.t].lavoratori;
    if (!l || b.lvl < 1) return 0;
    return typeof l === 'number' ? l : l[Math.min(b.lvl, l.length) - 1];
  };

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
  function nonBasta(a, costo) {
    return { ok: false, perche: 'costo', manca: G.manca(a, costo), spazio: G.spazioManca(a, costo) };
  }

  G.trapano = function () { return C.trapani[Z.state.trapano]; };
  /* quanti secondi dura un cantiere (costruire o migliorare), contando la ricerca "Cantieri rapidi" */
  G.tempoCantiere = function (sec) { return Math.max(1, Math.round(sec / G.effetto('cantieri'))); };

  /* Quanti secondi serve per finire un lavoro in coda */
  G.lentezza = function (ris) { return (C.filone.lentezza || {})[ris] || 1; };
  G.tempoLavoro = function (a, it) {
    var vel = G.trapano().velocita * G.effetto('punte');      // 'punte' = ricerca che tornerà con gli altri asteroidi (per ora vale 1)
    if (it.k === 'estrai') return C.filone.tempoManuale * G.lentezza((W.cella(a, it.x, it.y) || {}).v) / vel;
    return W.strato(a, it.y).tempoScavo / vel;
  };

  G.ricettaSbloccata = function (r) { return (r.nucleo || 1) <= G.livelloNucleo(); };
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
  /* quanto va veloce una macchina (fonderia, officina) in questo momento */
  G.velocitaMacchina = function (b) {
    var def = C.edifici[b.t];
    return def.velocita[b.lvl - 1] * G.bonus() * Math.max(1, b.w || 0) * G.effetto(b.t === 'fonderia' ? 'forni' : 'montaggio');
  };
  /* ogni quanti secondi una trivella (o un laboratorio) dà 1 pezzo */
  G.cicloDi = function (b) {
    var def = C.edifici[b.t];
    var lento = 1;
    if (b.t === 'trivella') { var cella = W.cella(G.A(), b.x, b.y); lento = G.lentezza(cella && cella.v); }
    return def.ciclo[b.lvl - 1] * lento / (G.bonus() * Math.max(1, b.w || 0) * G.effetto(b.t === 'trivella' ? 'turbo' : 'archivio'));
  };

  G.haOrti = function (b) { return !!C.edifici[b.t].orti; };
  G.resa = function (id) { return C.colture[id].resa * G.effetto('semi'); };
  G.ortoPronto = function (o) { return !!o.c && o.t >= C.colture[o.c].tempo; };
  G.ortiPronti = function (b) {
    var n = 0;
    if (!b.orti) return 0;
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

  /* I "+3" che volano sopra gli edifici: non ne mostro uno per pezzo
     (sarebbe un formicaio), ma li sommo e ne mostro uno ogni tanto.  */
  var OGNI = 4;                // secondi tra un "+N" e l'altro, per ogni edificio
  var somme = {};
  function somma(b, ris, n) {
    var s = somme[b.id] || (somme[b.id] = { n: 0, t: OGNI * ((b.id * 7) % 10) / 10, ris: ris });
    if (s.ris !== ris) { s.n = 0; s.ris = ris; }
    s.n += n;
  }
  function mostraSomme(a, dt) {
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i], s = somme[b.id];
      if (!s) continue;
      s.t += dt;
      if (s.n >= 1 && s.t >= OGNI) {
        Z.emit('numerino', { x: b.x, y: b.y, ris: s.ris, n: Math.floor(s.n) });
        s.n -= Math.floor(s.n); s.t = 0;
      }
    }
  }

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
    if (!G.ha(a, costo)) return nonBasta(a, costo);
    paga(a, costo);
    var b = {
      id: Z.state.prossimoId++, t: tipo, x: x, y: y,
      lvl: 0, w: 0, cant: { t: 0, tot: G.tempoCantiere(def.tempi[0]) }, spesa: {}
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
      return n ? { costo: n.costo, tempo: G.tempoCantiere(n.tempo) } : null;
    }
    var def = C.edifici[b.t];
    if (b.lvl >= def.costi.length) return null;
    return { costo: def.costi[b.lvl], tempo: G.tempoCantiere(def.tempi[b.lvl]) };
  };

  G.migliora = function (b) {
    var a = G.A();
    if (!b || b.cant) return { ok: false, perche: 'niente' };
    var p = G.prossimoLivello(b);
    if (!p) return { ok: false, perche: 'massimo' };
    if (b.t !== 'nucleo' && b.lvl >= G.livelloNucleo()) return { ok: false, perche: 'nucleo', livello: b.lvl + 1 };
    if (b.t === 'hangar' && b.nv === 1) return { ok: false, perche: 'niente' };
    if (!G.ha(a, p.costo)) return nonBasta(a, p.costo);
    paga(a, p.costo);
    segnaSpesa(b, p.costo);
    b.cant = { t: 0, tot: p.tempo };
    return { ok: true };
  };

  /* se ci sono più lavoratori assegnati che braccia, ne tolgo dagli ultimi edifici */
  function sistemaLavoratori(a) {
    var i;
    for (i = 0; i < a.edifici.length; i++) {
      var posti = a.edifici[i].cant && a.edifici[i].lvl === 0 ? 0 : G.postiLavoro(a.edifici[i]);
      if ((a.edifici[i].w || 0) > posti) a.edifici[i].w = posti;
    }
    for (i = a.edifici.length - 1; i >= 0 && G.occupati(a) > G.braccia(a); i--) {
      while (a.edifici[i].w > 0 && G.occupati(a) > G.braccia(a)) a.edifici[i].w--;
    }
  }

  /* Smonta un edificio: ti torna indietro tutto quello che hai speso */
  G.smonta = function (b) {
    var a = G.A();
    if (!b || b.t === 'nucleo') return { ok: false, perche: 'niente' };
    if (b.t === 'hangar' && b.nv) return { ok: false, perche: 'nave' };
    for (var r in b.spesa) a.ris[r] = (a.ris[r] || 0) + b.spesa[r];
    if (C.ricette[b.t] && b.on) {
      var rc = ricettaPerId(b.t, b.rid);       // restituisce anche il lavoro a metà
      for (var k in rc.da) a.ris[k] = (a.ris[k] || 0) + rc.da[k];
    }
    a.edifici.splice(a.edifici.indexOf(b), 1);
    delete somme[b.id];
    memoSpazio = null;
    // se spariscono dei letti, i coloni in più ripartono
    var letti = G.letti(a);
    if (a.pop > letti) a.pop = letti;
    sistemaLavoratori(a);
    return { ok: true };
  };

  G.assegna = function (b, su) {
    var a = G.A();
    var def = b && C.edifici[b.t];
    if (!def || !def.lavoratori || b.cant && b.lvl === 0) return { ok: false, perche: 'niente' };
    if (su) {
      if (b.w >= G.postiLavoro(b)) return { ok: false, perche: 'niente' };
      if (G.liberi(a) <= 0) return { ok: false, perche: 'coloni' };
      b.w++;
    } else if (b.w > 0) {
      b.w--;
    }
    return { ok: true };
  };

  /* Una coltura si può piantare se il Nucleo l'ha sbloccata E la cupola (o serra) è abbastanza alta */
  G.colturaPermessa = function (b, id) {
    var cr = C.colture[id];
    return !!cr && cr.nucleo <= G.livelloNucleo() && (cr.livello || 1) <= Math.max(1, b.lvl);
  };
  /* la più nutriente tra quelle che questo edificio può coltivare */
  G.colturaMigliore = function (b) {
    var meglio = 'alga', voto = 0;
    for (var id in C.colture) {
      var v = C.colture[id].resa / C.colture[id].tempo;
      if (G.colturaPermessa(b, id) && v > voto) { voto = v; meglio = id; }
    }
    return meglio;
  };
  /* Il bilancio del cibo: quanto ne possono dare cupole e serre con quello che
     stanno coltivando, e quanto ne mangiano i coloni (tutto al secondo).       */
  G.bilancioCibo = function (a) {
    var produce = 0;
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i];
      if (!G.haOrti(b) || b.lvl < 1 || !b.orti) continue;
      var id = G.colturaPermessa(b, b.coltura || 'alga') ? (b.coltura || 'alga') : G.colturaMigliore(b);
      produce += b.orti.length * G.resa(id) / C.colture[id].tempo;
    }
    var appetito = Math.max(0.2, 1 - (C.ricerche.razioni ? C.ricerche.razioni.effetto : 0) * G.ricerca('razioni'));
    return { produce: produce, mangiano: a.pop * appetito / C.coloni.ciboOgni };
  };
  G.scegliColtura = function (b, id) {
    var cr = C.colture[id];
    if (!b || !G.haOrti(b) || !cr) return { ok: false, perche: 'niente' };
    if (cr.nucleo > G.livelloNucleo()) return { ok: false, perche: 'bloccato', livello: cr.nucleo };
    if ((cr.livello || 1) > b.lvl) return { ok: false, perche: 'cupola', livello: cr.livello, coltura: cr.nome, edificio: C.edifici[b.t].nome };
    b.coltura = id;
    return { ok: true };
  };

  /* Raccolta a mano: prende tutto quello che è pronto e risemina */
  G.raccogli = function (b) {
    var a = G.A();
    if (!b || !G.haOrti(b) || b.cant || !b.orti) return { ok: false, perche: 'niente' };
    var presi = 0;
    for (var i = 0; i < b.orti.length; i++) {
      var o = b.orti[i];
      if (G.ortoPronto(o)) {
        presi += G.resa(o.c);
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
    var r = ricettaPerId(b.t, id);
    if (!G.ricettaSbloccata(r)) return { ok: false, perche: 'bloccato', livello: r.nucleo };
    b.ric = r.id;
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
    if (!G.ha(a, serve)) return { ok: false, perche: 'costo', manca: G.manca(a, serve), spazio: [] };
    if (giaPrenotate >= 9) return { ok: false, perche: 'coda' };
    b.q = giaPrenotate + 1;
    return { ok: true };
  };

  G.miglioraTrapano = function () {
    var a = G.casa();
    var pr = C.trapani[Z.state.trapano + 1];
    if (!pr) return { ok: false, perche: 'massimo' };
    if ((pr.nucleo || 1) > G.livelloNucleo()) return { ok: false, perche: 'nucleo', livello: pr.nucleo };
    if (!G.ha(a, pr.costo)) return nonBasta(a, pr.costo);
    paga(a, pr.costo);
    Z.state.trapano++;
    Z.emit('trapano', { lvl: Z.state.trapano });
    return { ok: true };
  };

  G.compraRicerca = function (id) {
    var a = G.A();
    var r = C.ricerche[id];
    if (!r) return { ok: false, perche: 'niente' };
    var lvl = G.ricerca(id);
    if (lvl >= r.costi.length) return { ok: false, perche: 'massimo' };
    if (lvl >= G.livelloRicercaMax()) return { ok: false, perche: 'laboratorio', livello: C.laboratorioPerLivello[lvl] };
    var costo = r.costi[lvl];
    if (!G.ha(a, costo)) return nonBasta(a, costo);
    paga(a, costo);
    if (!Z.state.ricerche) Z.state.ricerche = {};
    Z.state.ricerche[id] = lvl + 1;
    memoSpazio = null;
    Z.emit('ricerca', { id: id, lvl: lvl + 1 });
    return { ok: true };
  };

  G.costruisciNave = function (b) {
    var a = G.A();
    if (!b || b.t !== 'hangar' || b.cant || b.nv) return { ok: false, perche: 'niente' };
    var costo = C.navicella.costo;
    if (!G.ha(a, costo)) return nonBasta(a, costo);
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
      case 'ricerche': ora = G.totaleRicerche(); break;
    }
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
    memoSpazio = null;
    memoSpazio = { a: a, v: G.capienza(a) };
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
        case 'cupola':
        case 'serra': passoOrti(a, b, dt, bonus, fame); break;
        case 'fonderia':
        case 'officina': passoMacchina(a, b, dt, bonus, fame); break;
        case 'trivella': passoTrivella(a, b, dt, bonus, fame); break;
        case 'laboratorio': passoLaboratorio(a, b, dt, bonus, fame); break;
        case 'hangar': passoHangar(a, b, dt); break;
      }
    }
    passoColoni(a, dt);
    mostraSomme(a, dt);
    memoSpazio = null;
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
      if (cella.v) G.prendi(a, cella.v, G.trapano().estrae || 1, { manuale: true, x: it.x, y: it.y });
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
    if (def.orti) {
      if (nuovo) { b.coltura = 'alga'; b.orti = []; }
      while (b.orti.length < def.orti[b.lvl - 1]) b.orti.push({ c: null, t: 0 });
    } else if (C.ricette[b.t]) {
      if (nuovo) { b.ric = C.ricette[b.t][0].id; b.q = 0; b.on = false; b.p = 0; b.rid = null; b.lim = def.limiteIniziale || 0; }
    } else if (b.t === 'trivella' || b.t === 'laboratorio') {
      if (nuovo) b.p = 0;
    } else if (b.t === 'hangar') {
      if (nuovo) { b.nv = 0; b.np = 0; }
    }
    memoSpazio = null;
    memoSpazio = { a: a, v: G.capienza(a) };
    if (b.t === 'nucleo') Z.emit('nucleo', { lvl: b.lvl });
    else Z.emit('costruito', { b: b, nuovo: nuovo });
  }

  /* --- cupola e serra --- */
  function semina(a, b, o) {
    var id = b.coltura || 'alga';
    if (!G.colturaPermessa(b, id)) { id = G.colturaMigliore(b); b.coltura = id; }      // partite vecchie: ripiego sulla migliore permessa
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

  function passoOrti(a, b, dt, bonus, fame) {
    // le piante crescono sempre alla stessa velocità: non contano né il bonus del Nucleo né la fame dei coloni
    var cresce = dt;
    for (var i = 0; i < b.orti.length; i++) {
      var o = b.orti[i];
      if (!o.c) { semina(a, b, o); continue; }
      var cr = C.colture[o.c];
      if (o.t < cr.tempo) o.t += cresce;
      if (o.t >= cr.tempo && b.w > 0) {
        // il colono raccoglie da solo (se c'è spazio)
        var presi = G.prendi(a, 'cibo', G.resa(o.c));
        if (presi > 0) { somma(b, 'cibo', presi); o.c = null; o.t = 0; semina(a, b, o); }
      }
    }
  }

  /* --- fonderia e officina --- */
  function passoMacchina(a, b, dt, bonus, fame) {
    var auto = b.w > 0;
    var lavoro = dt * G.velocitaMacchina(b) * (auto ? fame : 1);
    for (var giro = 0; giro < 40; giro++) {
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
      var manca = rc.tempo - b.p;
      if (lavoro < manca) { b.p += lavoro; return; }
      lavoro -= manca;
      b.on = false; b.p = 0;
      for (var o in rc.a) { G.prendi(a, o, rc.a[o], { manuale: true }); somma(b, o, rc.a[o]); }
    }
  }

  /* --- trivella --- */
  function passoTrivella(a, b, dt, bonus, fame) {
    if (!(b.w > 0)) { b.stato = 'ferma'; return; }
    var cella = W.cella(a, b.x, b.y);
    if (!cella || !cella.v) { b.stato = 'ferma'; return; }
    if ((a.ris[cella.v] || 0) >= G.capienza(a)) { b.stato = 'piena'; return; }
    b.stato = 'ok';
    var ciclo = G.cicloDi(b) / fame;
    b.p += dt;
    if (b.p >= ciclo) {
      var n = Math.floor(b.p / ciclo);
      b.p -= n * ciclo;
      somma(b, cella.v, G.prendi(a, cella.v, n));
    }
  }

  /* --- laboratorio: i coloni producono Dati --- */
  function passoLaboratorio(a, b, dt, bonus, fame) {
    if (!(b.w > 0)) { b.stato = 'ferma'; return; }
    if ((a.ris.dati || 0) >= G.capienza(a)) { b.stato = 'piena'; return; }
    b.stato = 'ok';
    var ciclo = G.cicloDi(b) / fame;
    b.p += dt;
    if (b.p >= ciclo) {
      var n = Math.floor(b.p / ciclo);
      b.p -= n * ciclo;
      somma(b, 'dati', G.prendi(a, 'dati', n));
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
    var appetito = Math.max(0.2, 1 - (C.ricerche.razioni ? C.ricerche.razioni.effetto : 0) * G.ricerca('razioni'));
    a.pasto += dt * a.pop * appetito / cc.ciboOgni;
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
