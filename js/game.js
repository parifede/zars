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
  G.A = function () { return Z.state.asteroidi[Z.state.qui] || Z.state.asteroidi.casa; };     // l'asteroide che stai guardando
  G.casa = function () { return Z.state.asteroidi.casa; };
  G.eCasa = function (a) { return a.id === 'casa'; };
  /* l'asteroide su cui sta un edificio */
  G.dove = function (b) {
    var l = Z.state.asteroidi;
    for (var id in l) if (l[id].edifici.indexOf(b) >= 0) return l[id];
    return G.A();
  };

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
    var casa = a.id === 'casa';
    var c = casa ? G.datiNucleo().capienza : 0;
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i];
      if (b.lvl < 1) continue;
      if (b.t === 'magazzino') c += C.edifici.magazzino.capienza[b.lvl - 1];
      else if (b.t === 'molo' && !casa) c += C.edifici.molo.deposito[b.lvl - 1];      // lontano da Casa lo spazio è il deposito del Molo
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
  /* quanti edifici di un tipo si possono avere: a Casa lo decide il Nucleo, altrove l'asteroide */
  G.massimo = function (tipo, a) {
    a = a || G.A();
    if (a.id !== 'casa') return (C.asteroidi[a.id].massimi || {})[tipo] || 0;
    return (G.datiNucleo().massimi || {})[tipo] || 0;
  };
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
  /* coloni + robot: tutti quelli che possono lavorare. Sugli altri asteroidi lavora chi è in trasferta */
  G.braccia = function (a) { return a.id === 'casa' ? a.pop + G.robot(a) : (a.squadra || 0); };
  /* i lavoratori di Casa mandati in trasferta (in tutto) */
  G.inTrasferta = function () {
    var n = 0, l = Z.state.asteroidi;
    for (var id in l) if (id !== 'casa') n += l[id].squadra || 0;
    return n;
  };
  G.occupati = function (a) {
    var n = 0;
    for (var i = 0; i < a.edifici.length; i++) n += a.edifici[i].w || 0;
    if (a.id === 'casa') n += G.inTrasferta();          // chi è partito non è più libero a Casa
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
    var vel = G.trapano().velocita;
    if (it.k === 'estrai') return C.filone.tempoManuale * G.lentezza((W.cella(a, it.x, it.y) || {}).v) / (C.asteroidi[a.id].resa || 1) / vel;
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
  G.cicloDi = function (b, a) {
    var def = C.edifici[b.t];
    var lento = 1;
    if (b.t === 'trivella') { var qui = a || G.dove(b), cella = W.cella(qui, b.x, b.y); lento = G.lentezza(cella && cella.v) / (C.asteroidi[qui.id].resa || 1); }
    return def.ciclo[b.lvl - 1] * lento / (G.bonus() * Math.max(1, b.w || 0) * G.effetto(b.t === 'trivella' ? 'turbo' : 'archivio'));
  };

  G.haOrti = function (b) { return !!C.edifici[b.t].orti; };
  /* il ghiaccio che serve per riseminare tutti gli orti: le macchine non lo toccano */
  G.ghiaccioPerOrti = function (a) {
    var n = 0;
    for (var i = 0; i < a.edifici.length; i++) {
      var b = a.edifici[i];
      if (!b.orti || b.lvl < 1) continue;
      n += b.orti.length * ((C.colture[b.coltura || 'alga'].costo || {}).ghiaccio || 0);
    }
    return n;
  };
  G.resa = function (id) { return Math.round(C.colture[id].resa * G.effetto('semi')); };       // sempre un numero intero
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
    if (!opz.contato) conta(ris, n);
    if (opz.x != null) Z.emit('numerino', { ast: a.id, x: opz.x, y: opz.y, ris: ris, n: n });
    return n;
  };
  /* segna quanto hai raccolto in tutto (per gli obiettivi) e le risorse viste per la prima volta */
  function conta(ris, n) {
    var st = Z.state;
    st.tot[ris] = (st.tot[ris] || 0) + n;
    if (!st.scoperte[ris]) {
      st.scoperte[ris] = true;
      Z.emit('scoperta', { ris: ris });
    }
  }

  /* ------------------------------------------------------------
     LA NAVICELLA: porta Briciola da un asteroide all'altro.
     Lontano da Casa quello che Briciola scava finisce nella stiva;
     tornando a Casa la navicella scarica da sola.
     ------------------------------------------------------------ */
  G.hangar = function () { return G.trova(G.casa(), 'hangar'); };
  /* il livello della navicella (= quello dell'Hangar); 0 se non c'è ancora */
  G.livelloNave = function () {
    var h = G.hangar();
    return Z.state.nave && h ? Math.max(1, h.lvl) : 0;
  };
  G.inVolo = function () { return !!Z.state.volo.verso; };
  /* Briciola (e la navicella) sono qui, ferme? Solo allora si scava */
  G.briciolaQui = function (a) { var v = Z.state.volo; return !v.verso && v.dove === a.id; };
  G.stivaMax = function () { return C.edifici.hangar.stiva[Math.max(1, G.livelloNave()) - 1]; };
  G.stivaOra = function () {
    var n = 0, s = Z.state.stiva;
    for (var r in s) n += s[r];
    return n;
  };
  G.stivaPiena = function () { return G.stivaOra() >= G.stivaMax(); };
  function inStiva(a, ris, n, x, y) {
    var s = Z.state.stiva;
    s[ris] = (s[ris] || 0) + n;
    conta(ris, n);
    if (x != null) Z.emit('numerino', { ast: a.id, x: x, y: y, ris: ris, n: n });
  }
  /* quello che Briciola tira fuori: a Casa va in magazzino, altrove nella stiva */
  function bottino(a, ris, n, x, y) {
    if (a.id === 'casa') G.prendi(a, ris, n, { manuale: true, x: x, y: y });
    else inStiva(a, ris, n, x, y);
  }

  G.tempoViaggio = function (da, verso) {
    var d = Math.abs((C.asteroidi[da].distanza || 0) - (C.asteroidi[verso].distanza || 0));
    var motore = C.edifici.hangar.motore[Math.max(1, G.livelloNave()) - 1];
    return Math.max(C.navicella.viaggioMinimo, d / motore);
  };
  /* si può andare su quell'asteroide? */
  G.raggiungibile = function (id) {
    var cfg = C.asteroidi[id];
    if (!cfg) return { ok: false, perche: 'niente' };
    if (!Z.state.nave) return { ok: false, perche: 'senzaNave' };
    if ((cfg.hangar || 1) > G.livelloNave()) return { ok: false, perche: 'hangar', livello: cfg.hangar };
    return { ok: true };
  };
  G.viaggia = function (id) {
    var st = Z.state, v = st.volo;
    var r = G.raggiungibile(id);
    if (!r.ok) return r;
    if (v.verso) return { ok: false, perche: 'inVolo' };
    if (id === v.dove) return { ok: false, perche: 'niente' };
    v.da = v.dove; v.verso = id; v.t = 0; v.tot = G.tempoViaggio(v.dove, id);
    Z.emit('partenza', { da: v.da, verso: id, tempo: v.tot });
    return { ok: true, tempo: v.tot };
  };
  /* guardare un asteroide dove sei già stato (la navicella non si muove) */
  G.guarda = function (id) {
    if (!Z.state.asteroidi[id]) return { ok: false, perche: 'niente' };
    Z.state.qui = id;
    Z.emit('vista', { dove: id });
    return { ok: true };
  };
  function passoVolo(dt) {
    var st = Z.state, v = st.volo;
    if (!v.verso) return;
    v.t += dt;
    if (v.t < v.tot) return;
    var id = v.verso, nuovo = false, scaricato = 0;
    v.dove = id; v.verso = null; v.da = null; v.t = 0; v.tot = 0;
    st.stat.viaggi++;
    if (!st.asteroidi[id]) { st.asteroidi[id] = W.genera(id); nuovo = true; }
    if (id === 'casa') {
      var casa = G.casa();
      for (var r in st.stiva) {
        var n = st.stiva[r];
        if (n > 0) { G.prendi(casa, r, n, { manuale: true, contato: true }); scaricato += n; }
      }
      st.stiva = {};
      st.stat.portati += scaricato;
    }
    st.qui = id;                       // la vista segue la navicella
    Z.emit('arrivo', { dove: id, nuovo: nuovo, scaricato: scaricato });
  }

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
        Z.emit('numerino', { ast: a.id, x: b.x, y: b.y, ris: s.ris, n: Math.floor(s.n) });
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
    if (!G.briciolaQui(a)) return { ok: false, perche: 'briciola', dove: Z.state.volo.verso || Z.state.volo.dove, inVolo: G.inVolo() };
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
  /* quali edifici si possono mettere su questo asteroide (a Casa tutti) */
  G.permesso = function (a, tipo) {
    return a.id === 'casa' || !!(C.asteroidi[a.id].massimi || {})[tipo];
  };
  G.rotteUsate = function () {
    var n = 0, l = Z.state.asteroidi;
    for (var id in l) if (id !== 'casa' && G.trova(l[id], 'molo')) n++;
    return n;
  };
  /* Lontano da Casa: prima il Molo a Casa, poi il Molo lì (con la navicella sul posto), poi il resto.
     Ritorna null se va tutto bene, altrimenti il motivo.                                          */
  G.regoleFuori = function (a, tipo) {
    var casa = G.casa(), mc = G.trova(casa, 'molo'), mq = G.trova(a, 'molo');
    if (G.massimo('molo', casa) <= 0) return { ok: false, perche: 'bloccato', livello: G.sbloccoA('molo') };
    if (tipo === 'molo') {
      if (!mc || mc.lvl < 1) return { ok: false, perche: 'moloCasa' };
      var rotte = C.edifici.molo.rotte[mc.lvl - 1];
      if (G.rotteUsate() >= rotte) return { ok: false, perche: 'rotte', max: rotte };
      if (!G.briciolaQui(a)) return { ok: false, perche: 'serveNave' };
    } else if (!mq || mq.lvl < 1) return { ok: false, perche: 'moloQui' };
    return null;
  };

  G.postoAdatto = function (a, tipo, x, y) {
    var def = C.edifici[tipo];
    var cella = W.cella(a, x, y);
    if (!cella || W.edificioIn(a, x, y)) return false;
    if (!G.permesso(a, tipo)) return false;
    if (y === 0 && x === C.asteroidi[a.id].colonnaNave) return false;        // lì atterra la navicella
    if (def.dove === 'superficie') return y === 0;
    if (y === 0 || cella.st !== W.APERTA) return false;
    if (def.dove === 'filone') return !!cella.v;
    return !cella.v;
  };

  G.costruisci = function (tipo, x, y) {
    var a = G.A(), banca = G.casa();          // tutto si paga dal magazzino di Casa
    var def = C.edifici[tipo];
    if (!def || tipo === 'nucleo') return { ok: false, perche: 'niente' };
    if (!G.postoAdatto(a, tipo, x, y)) return { ok: false, perche: 'posto' };
    var max = G.massimo(tipo, a);
    if (max <= 0) return { ok: false, perche: 'bloccato', livello: G.sbloccoA(tipo) };
    if (G.conta(a, tipo) >= max) return { ok: false, perche: a.id === 'casa' ? 'limite' : 'limiteQui', max: max };
    if (a.id !== 'casa') {
      var no = G.regoleFuori(a, tipo);
      if (no) return no;
    }
    var costo = def.costi[0];
    if (!G.ha(banca, costo)) return nonBasta(banca, costo);
    paga(banca, costo);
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

  /* il livello del Nucleo che serve per portare un edificio al livello dopo */
  G.nucleoPer = function (b) {
    var def = C.edifici[b.t];
    if (def && def.nucleo) return def.nucleo[b.lvl] || 99;
    return b.lvl + 1;
  };
  G.migliora = function (b) {
    var a = G.casa();                         // tutto si paga dal magazzino di Casa
    if (!b || b.cant) return { ok: false, perche: 'niente' };
    var p = G.prossimoLivello(b);
    if (!p) return { ok: false, perche: 'massimo' };
    if (b.t !== 'nucleo' && G.nucleoPer(b) > G.livelloNucleo()) return { ok: false, perche: 'nucleo', livello: G.nucleoPer(b) };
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
    // a Casa non bastano ancora? allora rientra chi è in trasferta
    if (a.id === 'casa') {
      var l = Z.state.asteroidi;
      for (var id in l) {
        if (id === 'casa') continue;
        while (l[id].squadra > 0 && G.occupati(a) > G.braccia(a)) { l[id].squadra--; sistemaLavoratori(l[id]); }
      }
      // meno robot di quelli partiti (una Stazione smontata)? Rientrano quelli di troppo
      for (var id2 in l) {
        if (id2 === 'casa' || !C.asteroidi[id2].soloRobot) continue;
        while (l[id2].squadra > 0 && G.robotFuori() > G.robot(a)) { l[id2].squadra--; sistemaLavoratori(l[id2]); }
      }
    }
  }

  /* I lavoratori in trasferta: dal Molo di un asteroide lontano ne chiami (o rimandi a Casa) uno alla volta.
     Può partire chiunque sia libero a Casa, colono o robot.                                              */
  /* i robot mandati sugli asteroidi dove i coloni non possono stare */
  G.soloRobot = function (a) { return !!C.asteroidi[a.id].soloRobot; };
  G.robotFuori = function () {
    var n = 0, l = Z.state.asteroidi;
    for (var id in l) if (id !== 'casa' && C.asteroidi[id].soloRobot) n += l[id].squadra || 0;
    return n;
  };
  /* quanti robot potrebbero ancora partire */
  G.robotPronti = function () { return Math.max(0, Math.min(G.liberi(G.casa()), G.robot(G.casa()) - G.robotFuori())); };
  G.squadraMax = function (a) {
    var m = G.trova(a, 'molo');
    return a.id !== 'casa' && m && m.lvl > 0 ? C.edifici.molo.squadra[m.lvl - 1] : 0;
  };
  G.trasferta = function (a, su) {
    if (!a || a.id === 'casa') return { ok: false, perche: 'niente' };
    var max = G.squadraMax(a);
    if (!max) return { ok: false, perche: 'moloQui' };
    if (su) {
      if ((a.squadra || 0) >= max) return { ok: false, perche: 'squadraPiena', max: max };
      if (G.soloRobot(a) && G.robotFuori() >= G.robot(G.casa())) return { ok: false, perche: 'soloRobot' };
      if (G.liberi(G.casa()) <= 0) return { ok: false, perche: 'coloni' };
      a.squadra = (a.squadra || 0) + 1;
    } else if (a.squadra > 0) {
      a.squadra--;
      sistemaLavoratori(a);
    }
    return { ok: true };
  };

  /* Smonta un edificio: ti torna indietro tutto quello che hai speso */
  G.smonta = function (b) {
    if (!b || b.t === 'nucleo') return { ok: false, perche: 'niente' };
    var a = G.dove(b), banca = G.casa();
    if (b.t === 'hangar' && b.nv) return { ok: false, perche: 'nave' };
    if (b.t === 'molo' && a.id === 'casa' && G.rotteUsate() > 0) return { ok: false, perche: 'moloUsato' };
    for (var r in b.spesa) banca.ris[r] = (banca.ris[r] || 0) + b.spesa[r];
    if (C.ricette[b.t] && b.on) {
      var rc = ricettaPerId(b.t, b.rid);       // restituisce anche il lavoro a metà
      for (var k in rc.da) a.ris[k] = (a.ris[k] || 0) + rc.da[k];
    }
    if (b.t === 'molo' && a.id !== 'casa') {   // senza Molo tutti a Casa, con quello che c'era nel deposito e sul razzetto
      a.squadra = 0;
      for (var q in a.ris) { banca.ris[q] = (banca.ris[q] || 0) + a.ris[q]; }
      a.ris = {};
      if (b.rz) for (var z in b.rz.c) banca.ris[z] = (banca.ris[z] || 0) + b.rz.c[z];
    }
    a.edifici.splice(a.edifici.indexOf(b), 1);
    delete somme[b.id];
    memoSpazio = null;
    // se spariscono dei letti, i coloni in più ripartono
    if (a.id === 'casa') {
      var letti = G.letti(a);
      if (a.pop > letti) a.pop = letti;
    }
    sistemaLavoratori(a);
    return { ok: true };
  };

  /* (per le partite salvate prima della 1.2) Ora il gioco vuole meno edifici, più grandi. Smonta quelli di troppo
     (i più bassi di livello) ridando tutto quello che erano costati, e mette una Fonderia e un'Officina su ogni ricetta.
     Ritorna { quanti, tolti: { tipo: n }, reso: { risorsa: n } }                                                    */
  G.adegua = function () {
    var a = G.casa(), tolti = {}, reso = {}, quanti = 0, prima = {}, r;
    for (r in a.ris) prima[r] = a.ris[r];
    ['fonderia', 'officina', 'alloggio', 'magazzino', 'laboratorio', 'serra', 'robot'].forEach(function (t) {
      var max = G.massimo(t, a);
      var l = a.edifici.filter(function (b) { return b.t === t; }).sort(function (p, q) { return q.lvl - p.lvl; });
      for (var i = max; i < l.length; i++) if (G.smonta(l[i]).ok) { tolti[t] = (tolti[t] || 0) + 1; quanti++; }
    });
    for (r in a.ris) if ((a.ris[r] || 0) > (prima[r] || 0) + 0.5) reso[r] = Math.round(a.ris[r] - (prima[r] || 0));
    ['fonderia', 'officina'].forEach(function (t) {      // chi faceva un doppione passa a una ricetta rimasta scoperta
      var ric = C.ricette[t].filter(G.ricettaSbloccata), usate = {}, doppi = [];
      a.edifici.forEach(function (b) {
        if (b.t !== t || b.lvl < 1) return;
        if (!usate[b.ric]) usate[b.ric] = true; else doppi.push(b);
      });
      doppi.forEach(function (b) {
        for (var i = 0; i < ric.length; i++) if (!usate[ric[i].id]) { usate[ric[i].id] = true; b.ric = ric[i].id; break; }
      });
    });
    var letti = G.letti(a);
    if (a.pop > letti) a.pop = letti;
    sistemaLavoratori(a);
    return { quanti: quanti, tolti: tolti, reso: reso };
  };
  /* (per le partite di prima della 1.2.1) i limiti delle macchine scritti in pezzi diventano parti di magazzino */
  G.limitiInParti = function () {
    var st = Z.state, a = G.casa(), cap = G.capienza(a), n = 0, unaVolta = !st.visti.limiti;
    a.edifici.forEach(function (b) {
      if (!C.ricette[b.t]) return;
      if ((b.lim || 0) >= 1) { b.lim = G.limiteInParti(b.lim, cap); b.limMio = true; n++; }
      else if (unaVolta && !b.limMio && !(b.lim > 0) && b.lvl > 0) {
        // una volta sola: chi consumava lingotti o pezzi senza nessun limite prende quello della sua ricetta (il 10% del magazzino)
        var r = G.ricetta(b);
        if (r && r.limite) { b.lim = r.limite; n++; }
      }
    });
    st.visti.limiti = true;
    return n;
  };
  /* tutti i lavoratori che ci stanno (o nessuno) in un edificio, con un tocco solo */
  G.assegnaTutti = function (b, su) {
    var prima = b ? (b.w || 0) : 0, r = G.assegna(b, su);
    if (!r.ok) return r;
    if (!su) { b.w = 0; return prima > 0 ? { ok: true, n: prima } : { ok: false, perche: 'niente' }; }
    while (G.assegna(b, true).ok) { /* avanti finché ci sono posti e lavoratori liberi */ }
    return { ok: true, n: b.w - prima };
  };

  G.assegna = function (b, su) {
    var def = b && C.edifici[b.t];
    if (!def || !def.lavoratori || b.cant && b.lvl === 0) return { ok: false, perche: 'niente' };
    var a = G.dove(b);
    if (su) {
      if (b.w >= G.postiLavoro(b)) return { ok: false, perche: 'niente' };
      if (G.liberi(a) <= 0) return { ok: false, perche: a.id === 'casa' ? 'coloni' : 'squadraVuota' };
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
    if (!b || !G.haOrti(b) || b.cant || !b.orti) return { ok: false, perche: 'niente' };
    var a = G.dove(b);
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
    if (!b.limMio) b.lim = r.limite || 0;        // finché non lo tocchi tu, il limite è quello giusto per la ricetta
    return { ok: true };
  };

  /* "Fermati quando ne hai N": così il colono non consuma tutto il materiale.
     verso = +1 o -1 per scorrere la lista dei limiti (0 = nessun limite) */
  /* A quanti pezzi si ferma una macchina. Il limite è una parte dello spazio in magazzino (0.25 = un quarto),
     così cresce da solo con Nucleo e Magazzini. 0 = nessun limite.
     (Un numero da 1 in su vale come pezzi: lo usa il giocatore automatico, e le partite di prima della 1.2.1.) */
  G.limite = function (b) {
    var l = b.lim || 0;
    if (l <= 0) return 0;
    if (l >= 1) return l;
    return Math.max(1, Math.floor(G.capienza(G.dove(b)) * l));
  };
  /* la parte di magazzino più vicina (per eccesso) a un limite scritto in pezzi; 0 = nessun limite */
  G.limiteInParti = function (pezzi, spazio) {
    var lista = C.limitiProduzione, parte = pezzi / Math.max(1, spazio);
    for (var i = 0; i < lista.length; i++) if (lista[i] > 0 && lista[i] >= parte) return lista[i];
    return 0;
  };
  G.cambiaLimite = function (b, verso) {
    if (!b || !C.ricette[b.t]) return { ok: false, perche: 'niente' };
    var lista = C.limitiProduzione;
    if ((b.lim || 0) >= 1) b.lim = G.limiteInParti(b.lim, G.capienza(G.dove(b)));        // un vecchio limite in pezzi
    var i = lista.indexOf(b.lim || 0);
    if (i < 0) i = lista.length - 1;
    i = Math.max(0, Math.min(lista.length - 1, i + verso));
    b.lim = lista[i];
    b.limMio = true;                             // l'hai scelto tu: cambiando ricetta resta questo
    return { ok: true };
  };

  /* Avvia una lavorazione a mano (si possono mettere in fila) */
  G.avvia = function (b) {
    if (!b || !C.ricette[b.t] || b.cant) return { ok: false, perche: 'niente' };
    var a = G.dove(b);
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
    var a = G.casa();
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
    var a = G.casa();
    if (!b || b.t !== 'hangar' || b.cant || b.nv) return { ok: false, perche: 'niente' };
    var costo = C.navicella.costo;
    if (!G.ha(a, costo)) return nonBasta(a, costo);
    paga(a, costo);
    b.nv = 1; b.np = 0;
    return { ok: true };
  };

  /* ------------------------------------------------------------
     IL FARO DI ZARS: l'ultimo progetto, un pezzo alla volta
     ------------------------------------------------------------ */
  /* { fatte, cant, prossima (il pezzo che viene dopo, o null), acceso, chiuso (manca ancora il Nucleo) } */
  G.faro = function () {
    var f = Z.state.faro, t = C.faro.tappe;
    return {
      fatte: f.fatte, cant: f.cant, tappe: t.length,
      prossima: f.fatte < t.length ? t[f.fatte] : null,
      acceso: f.fatte >= t.length,
      chiuso: G.livelloNucleo() < C.faro.nucleo
    };
  };
  G.costruisciFaro = function () {
    var a = G.casa(), f = G.faro();
    if (f.chiuso) return { ok: false, perche: 'nucleo', livello: C.faro.nucleo };
    if (!f.prossima) return { ok: false, perche: 'massimo' };
    if (f.cant) return { ok: false, perche: 'niente' };
    if (!G.ha(a, f.prossima.costo)) return nonBasta(a, f.prossima.costo);
    paga(a, f.prossima.costo);
    Z.state.faro.cant = { t: 0, tot: G.tempoCantiere(f.prossima.tempo) };
    return { ok: true };
  };
  function passoFaro(dt) {
    var st = Z.state, f = st.faro;
    if (!f.cant) return;
    f.cant.t += dt;
    if (f.cant.t < f.cant.tot) return;
    f.cant = null;
    f.fatte++;
    var acceso = f.fatte >= C.faro.tappe.length;
    if (acceso && st.fine == null) st.fine = st.tempo;
    Z.emit('faro', { tappa: f.fatte, acceso: acceso });
  }

  /* ------------------------------------------------------------
     OBIETTIVI
     ------------------------------------------------------------ */
  G.missione = function () {
    var st = Z.state, i, m = null, fatteFin = 0;
    for (i = 0; i < C.missioni.length; i++) {            // la prima, nell'ordine della lista, non ancora fatta
      if (st.fatte[C.missioni[i].id]) fatteFin++;
      else if (!m) m = C.missioni[i];
    }
    if (!m) return null;
    var a = G.casa();
    var ora = 0;
    switch (m.tipo) {
      case 'scavate': ora = st.stat.scavate; break;
      case 'edificio':
        var qui = m.dove ? st.asteroidi[m.dove] : a;
        for (i = 0; qui && i < qui.edifici.length; i++) {
          if (qui.edifici[i].t === m.edificio && qui.edifici[i].lvl >= (m.livello || 1)) ora++;
        }
        break;
      case 'viaggi': ora = st.stat.viaggi; break;
      case 'scavateFuori': ora = st.stat.scavateFuori; break;
      case 'portati': ora = st.stat.portati; break;
      case 'squadra': ora = G.inTrasferta(); break;
      case 'visitati': ora = Object.keys(st.asteroidi).length - 1; break;
      case 'totale': ora = st.tot[m.ris] || 0; break;
      case 'coloni': ora = a.pop; break;
      case 'lavoratori': ora = G.occupati(a); break;
      case 'trapano': ora = st.trapano; break;
      case 'nucleo': ora = G.livelloNucleo(); break;
      case 'nave': ora = st.nave ? 1 : 0; break;
      case 'ricerche': ora = G.totaleRicerche(); break;
      case 'faro': ora = st.faro.fatte; break;
    }
    var fatto = ora >= m.n;
    return { m: m, ora: Math.min(Math.floor(ora), m.n), n: m.n, fatto: fatto, indice: fatteFin, totale: C.missioni.length };
  };

  G.ritira = function () {
    var info = G.missione();
    if (!info || !info.fatto) return { ok: false, perche: 'niente' };
    var a = G.casa();
    for (var r in info.m.premio) G.prendi(a, r, info.m.premio[r], { manuale: true });
    Z.state.fatte[info.m.id] = true;
    Z.emit('missione', { fatta: info.m, premio: info.m.premio });
    return { ok: true };
  };

  /* ------------------------------------------------------------
     I FLUSSI: quanto entra e quanto esce, e per colpa di chi.
     Tutto "al secondo" (l'interfaccia lo mostra al minuto).
     ------------------------------------------------------------ */
  /* Cosa fa un edificio a pieno ritmo con i lavoratori che ha adesso:
     { fa: {risorsa: n}, usa: {risorsa: n}, fermo: null | 'vuoto' | 'cantiere' | 'manca' | 'piena' | 'basta' | 'ghiaccio',
       manca: la risorsa che gli manca (se fermo === 'manca'), aMano: true se si raccoglie solo a mano }          */
  G.flussoEdificio = function (b, a) {
    a = a || G.dove(b);
    var f = { fa: {}, usa: {}, fermo: null, manca: null, aMano: false };
    if (!b || b.lvl < 1) return f;
    var def = C.edifici[b.t], k, r, giri;
    var fame = a.fame ? C.coloni.rallentamentoFame : 1;
    switch (b.t) {
      case 'trivella':
        var cella = W.cella(a, b.x, b.y);
        if (cella && cella.v) f.fa[cella.v] = b.w > 0 ? fame / G.cicloDi(b, a) : 0;
        break;
      case 'laboratorio':
        f.fa.dati = b.w > 0 ? fame / G.cicloDi(b, a) : 0;
        break;
      case 'fonderia':
      case 'officina':
        r = G.ricetta(b);
        giri = b.w > 0 ? G.velocitaMacchina(b) * fame / r.tempo : 0;
        for (k in r.a) f.fa[k] = r.a[k] * giri;
        for (k in r.da) f.usa[k] = r.da[k] * giri;
        if (b.w > 0 && b.stato === 'manca') {
          for (k in r.da) if ((a.ris[k] || 0) < r.da[k]) { f.manca = k; break; }
          if (!f.manca) for (k in r.da) { f.manca = k; break; }
        }
        break;
      case 'cupola':
      case 'serra':
        if (b.orti && b.orti.length) {
          var id = G.colturaPermessa(b, b.coltura || 'alga') ? (b.coltura || 'alga') : G.colturaMigliore(b);
          if (b.secca) id = 'alga';                                    // senza ghiaccio sta seminando alghe
          var cr = C.colture[id];
          giri = b.orti.length / cr.tempo;
          f.fa.cibo = giri * G.resa(id);
          for (k in cr.costo) f.usa[k] = giri * cr.costo[k];
          f.aMano = !(b.w > 0);
        }
        break;
    }
    if (b.cant) f.fermo = 'cantiere';
    else if (def.lavoratori && !(b.w > 0) && !def.orti) f.fermo = 'vuoto';
    else if (!def.orti && b.stato && b.stato !== 'ok' && b.stato !== 'ferma') f.fermo = b.stato;
    return f;
  };

  /* quanto può portare a Casa, di ogni risorsa, il razzetto di un asteroide lontano (al secondo) */
  G.portataRazzo = function (a) {
    var m = G.trova(a, 'molo'), mc = G.trova(G.casa(), 'molo'), r = { cosa: {}, trivelle: 0, razzo: 0, fermo: null };
    if (!m || m.lvl < 1) return r;
    var tot = 0, i, k;
    for (i = 0; i < a.edifici.length; i++) {
      var f = G.flussoEdificio(a.edifici[i], a);
      if (f.fermo === 'cantiere' || f.fermo === 'vuoto') continue;
      for (k in f.fa) { r.cosa[k] = (r.cosa[k] || 0) + f.fa[k]; tot += f.fa[k]; }
    }
    r.trivelle = tot;
    r.razzo = G.portataMolo(m);
    if (tot > r.razzo && tot > 0) for (k in r.cosa) r.cosa[k] *= r.razzo / tot;      // il razzetto è più piccolo di quello che esce dalle trivelle
    if (!mc || mc.lvl < 1) r.fermo = 'moloCasa';
    else if (m.cant) r.fermo = 'cantiere';
    return r;
  };

  /* Il quadro di una risorsa a Casa:
     { ho, spazio, entra, esce, pieno, vuoto, produce: [voci], consuma: [voci] }
     Ogni voce: { nome, n (quanti), quanto (al secondo, solo quelli che vanno), fermi: [{ n, perche, manca }] }
     "entra" conta anche chi è fermo solo perché questa risorsa è al tetto; "esce" anche chi è fermo
     solo perché questa risorsa manca: così i due numeri dicono quello che succederebbe se scorresse.  */
  G.flussi = function (ris) {
    var casa = G.casa(), cap = G.capienza(casa), ho = casa.ris[ris] || 0;
    var q = { ris: ris, ho: ho, spazio: cap, entra: 0, esce: 0, produce: [], consuma: [] };
    var gruppi = {};
    function voce(lista, chiave, nome, quanto, fermo, manca, conta) {
      var v = gruppi[chiave];
      if (!v) { v = gruppi[chiave] = { nome: nome, n: 0, quanto: 0, fermi: [] }; lista.push(v); }
      v.n++;
      if (!fermo) v.quanto += quanto;
      else {
        var gia = null;
        for (var j = 0; j < v.fermi.length; j++) if (v.fermi[j].perche === fermo && v.fermi[j].manca === manca) gia = v.fermi[j];
        if (gia) gia.n++; else v.fermi.push({ n: 1, perche: fermo, manca: manca || null });
      }
      return conta ? quanto : 0;
    }
    var i, b, f, nome;
    for (i = 0; i < casa.edifici.length; i++) {
      b = casa.edifici[i];
      f = G.flussoEdificio(b, casa);
      nome = C.edifici[b.t] ? C.edifici[b.t].nome : b.t;
      if (C.ricette[b.t] && b.lvl > 0) nome += ' · ' + G.ricetta(b).nome;
      if (f.fa[ris] != null) {
        // fermo solo perché questa risorsa è al tetto (o al suo limite)? allora "entrerebbe"
        var pienaQui = f.fermo === 'piena';
        q.entra += voce(q.produce, 'p|' + nome, nome, f.fa[ris], f.aMano ? 'aMano' : f.fermo, f.manca, !f.fermo && !f.aMano || pienaQui);
      }
      if (f.usa[ris] != null) {
        var mancaQui = f.fermo === 'manca' && f.manca === ris;
        q.esce += voce(q.consuma, 'c|' + nome, nome, f.usa[ris], f.fermo, f.manca, !f.fermo || mancaQui);
      }
    }
    // i razzetti dagli altri asteroidi
    var l = Z.state.asteroidi;
    for (var id in l) {
      if (id === 'casa') continue;
      var pr = G.portataRazzo(l[id]);
      if (pr.cosa[ris]) q.entra += voce(q.produce, 'r|' + id, 'Razzetto da ' + C.asteroidi[id].nome, pr.cosa[ris], pr.fermo, null, !pr.fermo);
    }
    // i coloni mangiano
    if (ris === 'cibo' && casa.pop > 0) {
      var appetito = Math.max(0.2, 1 - (C.ricerche.razioni ? C.ricerche.razioni.effetto : 0) * G.ricerca('razioni'));
      q.esce += voce(q.consuma, 'coloni', 'Coloni', casa.pop * appetito / C.coloni.ciboOgni, null, null, true);
    }
    q.pieno = ho >= cap - 0.001;
    q.vuoto = q.consuma.some(function (v) { return v.fermi.some(function (x) { return x.perche === 'manca' && x.manca === ris; }); }) ||
      (ris === 'cibo' && casa.fame);
    return q;
  };

  /* quali risorse sono ferme al tetto o a zero, per colorare la barra in alto: { risorsa: 'pieno' | 'vuoto' } */
  G.statoRisorse = function () {
    var casa = G.casa(), cap = G.capienza(casa), s = {}, i, k;
    for (k in casa.ris) if (casa.ris[k] >= cap - 0.001) s[k] = 'pieno';
    for (i = 0; i < casa.edifici.length; i++) {
      var b = casa.edifici[i];
      if (!C.ricette[b.t] || !(b.w > 0) || b.stato !== 'manca' || b.cant) continue;
      var r = G.ricetta(b);
      for (k in r.da) if ((casa.ris[k] || 0) < r.da[k]) { s[k] = 'vuoto'; break; }
    }
    if (casa.fame) s.cibo = 'vuoto';
    return s;
  };

  /* ------------------------------------------------------------
     IL TEMPO CHE PASSA
     ------------------------------------------------------------ */
  G.tick = function (dt) {
    var st = Z.state;
    st.tempo += dt;
    passoVolo(dt);
    passoFaro(dt);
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
        case 'molo': passoMolo(a, b, dt); break;
      }
    }
    passoColoni(a, dt);
    mostraSomme(a, dt);
    memoSpazio = null;
  }

  /* --- la coda di scavo: una roccia alla volta --- */
  function lavoraCoda(a, dt) {
    if (!a.coda.length) return;
    if (!G.briciolaQui(a)) return;                          // Briciola è da un'altra parte
    if (a.id !== 'casa' && G.stivaPiena()) return;          // lontano da Casa: con la stiva piena si ferma
    var it = a.coda[0];
    it.p += dt;
    if (it.p < G.tempoLavoro(a, it)) return;
    a.coda.shift();
    var cella = W.cella(a, it.x, it.y);
    if (!cella) return;
    if (it.k === 'estrai') {
      if (cella.v) bottino(a, cella.v, G.trapano().estrae || 1, it.x, it.y);
      return;
    }
    if (cella.st === W.APERTA) return;
    var s = W.strato(a, it.y);
    cella.st = W.APERTA;
    Z.state.stat.scavate++;
    if (a.id !== 'casa') Z.state.stat.scavateFuori++;
    W.rivela(a, it.x, it.y);
    Z.emit('scavata', { ast: a.id, x: it.x, y: it.y, strato: W.indiceStrato(a, it.y) });
    bottino(a, 'regolite', s.regolite, it.x, it.y);
    if (cella.v) {
      bottino(a, cella.v, C.filone.resaScoperta, it.x, it.y);
      Z.emit('filone', { ast: a.id, x: it.x, y: it.y, ris: cella.v });
    } else if (cella.c) {
      bottino(a, cella.c, s.resaTasca, it.x, it.y);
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
      if (nuovo) { b.ric = C.ricette[b.t][0].id; b.q = 0; b.on = false; b.p = 0; b.rid = null; b.lim = C.ricette[b.t][0].limite || def.limiteIniziale || 0; }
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
    var eraSecca = b.secca;
    b.secca = false;
    if (!G.ha(a, cr.costo)) {
      b.secca = true;            // manca il ghiaccio: ripiego sulle alghe
      if (!eraSecca) Z.emit('secca', { ast: a.id });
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
        if (auto && r.da.ghiaccio && (a.ris.ghiaccio || 0) < r.da.ghiaccio + G.ghiaccioPerOrti(a)) { b.stato = 'ghiaccio'; return; }      // quel ghiaccio è delle piante
        if (auto) {
          var cap = G.capienza(a), pieno = false, basta = false, lim = G.limite(b);
          for (var k in r.a) {
            if ((a.ris[k] || 0) >= cap) pieno = true;
            else if (lim > 0 && (a.ris[k] || 0) >= lim) basta = true;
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
    var ciclo = G.cicloDi(b, a) / fame;
    b.p += dt;
    if (b.p >= ciclo) {
      var n = Math.floor(b.p / ciclo);
      b.p -= n * ciclo;
      somma(b, cella.v, G.prendi(a, cella.v, n));
    }
  }

  /* --- il Molo di un asteroide lontano: il razzetto carica, vola a Casa, scarica e torna --- */
  G.tempoRazzo = function (a) { return Math.max(3, (C.asteroidi[a.id].distanza || 0) / C.razzetti.velocita / G.effetto('carburante')); };       // la ricerca "Carburante speciale" accorcia il viaggio
  /* quanti pezzi al secondo riesce a portare il razzetto di un Molo lontano (conta il bonus del Nucleo, come per le trivelle) */
  G.portataMolo = function (b) { return b.lvl > 0 ? C.edifici.molo.portata[b.lvl - 1] / 60 * G.bonus() * G.effetto('carburante') : 0; };
  /* e quindi quanti ne carica a ogni viaggio: più l'asteroide è lontano, più il razzetto è grande */
  G.caricoRazzo = function (a, b) { return Math.round(G.portataMolo(b) * (2 * G.tempoRazzo(a) + C.razzetti.sosta)); };
  function passoMolo(a, b, dt) {
    if (a.id === 'casa') return;
    var casa = G.casa(), mc = G.trova(casa, 'molo');
    var rz = b.rz || (b.rz = { f: 'carica', t: 0, c: {} });
    if (!mc || mc.lvl < 1) { b.stato = 'fermo'; return; }          // senza Molo a Casa non sa dove andare
    var tratta = G.tempoRazzo(a), r, n;
    rz.t += dt;
    if (rz.f === 'carica') {
      b.stato = 'ok';
      if (rz.t < C.razzetti.sosta) return;
      // carica solo quello che a Casa ha ancora posto, un po' di tutto
      var posto = G.capienza(casa), porta = G.caricoRazzo(a, b), pronto = 0, lista = [];
      for (r in a.ris) {
        n = Math.floor(a.ris[r]);
        if (n >= 1 && (casa.ris[r] || 0) < posto) { lista.push(r); pronto += n; }
      }
      if (pronto < 1) { b.stato = 'vuoto'; return; }
      if (pronto < porta && rz.t < C.razzetti.sosta + C.razzetti.attesa) return;      // aspetta ancora un po' per partire più pieno
      var quota = Math.min(1, porta / pronto), preso = 0;
      rz.c = {};
      for (var i = 0; i < lista.length; i++) {
        n = Math.floor(Math.floor(a.ris[lista[i]]) * quota);
        if (n < 1) continue;
        a.ris[lista[i]] -= n; rz.c[lista[i]] = n; preso += n;
      }
      if (preso < 1) return;
      rz.f = 'andata'; rz.t = 0;
      Z.emit('razzo', { ast: a.id, fase: 'parte', carico: preso });
    } else if (rz.f === 'andata') {
      b.stato = 'ok';
      if (rz.t < tratta) return;
      var tot = 0;
      for (r in rz.c) { G.prendi(casa, r, rz.c[r], { manuale: true, contato: true, x: mc.x, y: mc.y }); tot += rz.c[r]; }
      Z.state.stat.portati += tot;
      Z.emit('razzo', { ast: a.id, fase: 'arriva', carico: tot, cosa: rz.c });
      rz.c = {}; rz.f = 'ritorno'; rz.t = 0;
    } else {
      b.stato = 'ok';
      if (rz.t < tratta) return;
      rz.f = 'carica'; rz.t = 0;
    }
  }

  /* --- laboratorio: i coloni producono Dati --- */
  function passoLaboratorio(a, b, dt, bonus, fame) {
    if (!(b.w > 0)) { b.stato = 'ferma'; return; }
    if ((a.ris.dati || 0) >= G.capienza(a)) { b.stato = 'piena'; return; }
    b.stato = 'ok';
    var ciclo = G.cicloDi(b, a) / fame;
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
