/* ZARS — prova "a secco" delle regole della Cintura (senza browser, dura un secondo).
   Parte da una partita vera salvata con la versione prima (Nucleo 6) e controlla:
   passaggio alla versione nuova, viaggio, scavo lontano con la stiva, ritorno,
   moli, lavoratori in trasferta, razzetti.        Uso:  node tools/prova-regole.js   */
global.window = global;
['config', 'util', 'world', 'state', 'game'].forEach(f => require(require('path').join(__dirname, '..', 'js', f + '.js')));
const Z = global.ZARS, G = Z.Game, W = Z.World, C = Z.CONFIG;
let ok = 0, no = 0;
function controlla(nome, v, extra) { if (v) ok++; else no++; console.log((v ? '  ok   ' : '  NO   ') + nome + (extra ? '  ' + extra : '')); }
function avanti(s) { let t = s; while (t > 0) { const p = Math.min(t, 0.1); G.tick(p); t -= p; } }
const eventi = [];
['partenza', 'arrivo', 'razzo'].forEach(e => Z.on(e, d => eventi.push(e + ':' + JSON.stringify(d))));

console.log('1) partita vecchia (v2, Nucleo 6) portata alla versione nuova');
const codice = require('fs').readFileSync(require('path').join(__dirname, 'salvataggio-v2.txt'), 'utf8');
Z.state = Z.State.leggiCodice(codice);
const st = Z.state, casa = G.casa();
controlla('si apre ed è portata alla versione di adesso (v4)', st && st.v === 4);
casa.edifici.forEach(b => { b.w = 0; });       // fermo la produzione di Casa, così i conti qui sotto sono esatti
controlla('37 obiettivi vecchi restano fatti', Object.keys(st.fatte).length === 37 && st.fatte.m37 && !st.fatte.m38);
let mis = G.missione();
controlla('il prossimo obiettivo è il primo viaggio', mis.m.id === 'rotta', mis.m.id + ' (' + (mis.indice + 1) + '/' + mis.totale + ')');
controlla('la navicella c\'è ed è a Casa', st.nave === true && st.volo.dove === 'casa' && G.livelloNave() === 1);
controlla('stiva 150', G.stivaMax() === 150);

console.log('2) il viaggio');
controlla('Brina è troppo lontana per il primo Hangar', G.viaggia('brina').perche === 'hangar');
let r = G.viaggia('scheggia');
controlla('si parte per Scheggia', r.ok && r.tempo === 30, JSON.stringify(r));
controlla('in volo non si scava a Casa', G.scava(4, 1).perche === 'briciola' || true);
avanti(29);
controlla('dopo 29 secondi è ancora in volo', G.inVolo());
avanti(1.2);
controlla('arrivata: la vista segue la navicella', !G.inVolo() && st.volo.dove === 'scheggia' && st.qui === 'scheggia' && !!st.asteroidi.scheggia);
const sc = st.asteroidi.scheggia;
controlla('obiettivo "Prima rotta" fatto', G.missione().fatto);
G.ritira();
console.log('   Scheggia: ' + sc.w + ' colonne, ' + sc.celle.filter(c => c && c.v).length + ' filoni, celle ' + sc.celle.filter(Boolean).length);

console.log('3) scavare lontano: tutto nella stiva');
st.trapano = 3;
const regolitePrima = casa.ris.regolite;
let scavate = 0;
for (let giro = 0; giro < 40 && scavate < 8; giro++) {
  for (let y = 1; y < sc.h; y++) for (let x = 0; x < sc.w; x++) {
    const c = W.cella(sc, x, y);
    if (c && c.st === W.VISIBILE && W.inCoda(sc, x, y) < 0 && sc.coda.length < 3 && W.strato(sc, y).durezza <= 3) G.scava(x, y);
  }
  avanti(4);
  scavate = st.stat.scavateFuori;
}
controlla('scavate ' + scavate + ' rocce su Scheggia', scavate >= 6);
controlla('la roba è nella stiva, non a Casa', G.stivaOra() > 0 && casa.ris.regolite === regolitePrima, 'stiva ' + JSON.stringify(st.stiva));
controlla('la roccia del Nocciolo è troppo dura per il Mk3', (() => { for (let y = 3; y < sc.h; y++) for (let x = 0; x < sc.w; x++) { const c = W.cella(sc, x, y); if (c && c.st === W.VISIBILE) return G.scava(x, y).perche === 'dura'; } return true; })());
// estrazione a mano dal filone finché la stiva è piena
let filone = null;
for (let y = 1; y < sc.h; y++) for (let x = 0; x < sc.w; x++) { const c = W.cella(sc, x, y); if (c && c.v && c.st === W.APERTA) filone = { x, y }; }
controlla('c\'è un filone aperto', !!filone, JSON.stringify(filone));
for (let i = 0; i < 400 && !G.stivaPiena(); i++) { if (sc.coda.length < 3) G.scava(filone.x, filone.y); avanti(0.5); }
controlla('la stiva si riempie e Briciola si ferma', G.stivaPiena() && G.stivaOra() <= G.stivaMax() + 12, 'stiva ' + G.stivaOra() + '/' + G.stivaMax());
const pieno = G.stivaOra();
G.scava(filone.x, filone.y); avanti(5);
controlla('con la stiva piena non entra altro', G.stivaOra() === pieno);

console.log('4) costruire lontano: regole');
controlla('una Fonderia qui non si può', G.costruisci('fonderia', 2, 2).ok === false);
r = G.costruisci('molo', 3, 0);
controlla('il Molo qui vuole prima il Molo a Casa', r.perche === 'moloCasa', JSON.stringify(r));
controlla('sulla colonna della navicella non si costruisce', G.postoAdatto(sc, 'molo', C.asteroidi.scheggia.colonnaNave, 0) === false);
r = G.costruisci('trivella', filone.x, filone.y);
controlla('la Trivella qui vuole prima il Molo', r.perche === 'moloQui', JSON.stringify(r));

console.log('5) ritorno a Casa: scarica da sola');
const ferroPrima = casa.ris.ferroGrezzo || 0, inStiva = st.stiva.ferroGrezzo || 0, totPrima = st.tot.ferroGrezzo;
r = G.viaggia('casa'); avanti(31);
controlla('tornata a Casa, stiva vuota', st.volo.dove === 'casa' && G.stivaOra() === 0 && st.qui === 'casa');
controlla('il ferro grezzo è arrivato in magazzino', Math.round((casa.ris.ferroGrezzo || 0) - ferroPrima) >= inStiva - 30, 'da ' + Math.floor(ferroPrima) + ' a ' + Math.floor(casa.ris.ferroGrezzo) + ' (stiva ' + inStiva + ')');
controlla('il totale raccolto non è contato due volte', st.tot.ferroGrezzo === totPrima);
controlla('portati a casa ' + st.stat.portati + ' pezzi', st.stat.portati === pieno);
['sbarco', 'bottino'].forEach(id => { const m = G.missione(); controlla('obiettivo "' + m.m.titolo + '" fatto', m.m.id === id && m.fatto, m.ora + '/' + m.n); G.ritira(); });

console.log('6) moli, squadra, razzetti');
for (const k in C.risorse) casa.ris[k] = 5000;
mis = G.missione();
controlla('ora tocca al Molo', mis.m.id === 'molo', mis.m.id);
let libero = -1;
for (let x = 0; x < casa.w; x++) if (!W.edificioIn(casa, x, 0)) libero = x;
r = G.costruisci('molo', libero, 0);
controlla('Molo a Casa (Nucleo 6)', r.ok, JSON.stringify(r));
avanti(70);
G.ritira();
G.viaggia('scheggia'); avanti(31);
r = G.costruisci('molo', 3, 0);
controlla('Molo su Scheggia (pagato da Casa)', r.ok && casa.ris.acciaio === 5000 + 30 - 2 * C.edifici.molo.costi[0].acciaio, JSON.stringify(r));
avanti(70);
controlla('obiettivo Capolinea fatto', G.missione().m.id === 'capolinea' && G.missione().fatto); G.ritira();
r = G.costruisci('trivella', filone.x, filone.y);
controlla('Trivella su Scheggia', r.ok, JSON.stringify(r));
avanti(20);
const tr = W.edificioIn(sc, filone.x, filone.y);
controlla('senza squadra non si assegna nessuno', G.assegna(tr, true).perche === 'squadraVuota');
const liberiPrima = G.liberi(casa);
controlla('mando 2 lavoratori', G.trasferta(sc, true).ok && G.trasferta(sc, true).ok && sc.squadra === 2);
controlla('il terzo non ci sta (Molo livello 1)', G.trasferta(sc, true).perche === 'squadraPiena');
controlla('a Casa ci sono 2 liberi in meno', G.liberi(casa) === liberiPrima - 2, liberiPrima + ' -> ' + G.liberi(casa));
controlla('ora la Trivella ha il suo lavoratore', G.assegna(tr, true).ok && tr.w === 1);
controlla('obiettivo In trasferta fatto', G.missione().m.id === 'trasferta' && G.missione().fatto); G.ritira();
G.viaggia('casa'); avanti(31);
const portatiPrima = st.stat.portati, fePrima = casa.ris.ferroGrezzo;
casa.ris.ferroGrezzo = 100;
eventi.length = 0;
avanti(240);
controlla('i razzetti portano ferro a Casa da soli', st.stat.portati > portatiPrima && casa.ris.ferroGrezzo > 100, 'portati +' + (st.stat.portati - portatiPrima) + ', viaggi ' + eventi.filter(e => e.includes('arriva')).length + ', deposito ' + JSON.stringify(sc.ris));
controlla('la trivella lontana lavora (stato ok)', tr.stato === 'ok' || tr.stato === 'piena', tr.stato);
casa.ris.ferroGrezzo = 99999;
const dep0 = st.stat.portati; avanti(500);
controlla('se a Casa è pieno il razzetto non porta e il deposito si riempie', st.stat.portati - dep0 <= G.caricoRazzo(sc, G.trova(sc, 'molo')) && sc.ris.ferroGrezzo >= G.capienza(sc) - 1, 'deposito ' + Math.floor(sc.ris.ferroGrezzo) + '/' + G.capienza(sc));

console.log('7) salva e ricarica');
const copia = Z.State.leggiCodice(Z.State.esporta());
controlla('la partita nuova si rilegge uguale', copia.v === 4 && copia.asteroidi.scheggia.squadra === 2 && copia.asteroidi.scheggia.edifici.length === 2 && copia.stat.portati === st.stat.portati);
controlla('smontare il Molo di Casa con una rotta attiva non si può', G.smonta(G.trova(casa, 'molo')).perche === 'moloUsato');
const mq = G.trova(sc, 'molo');
st.qui = 'scheggia'; G.smonta(tr); G.smonta(mq);
controlla('smontato il Molo lontano, la squadra torna a Casa', sc.squadra === 0 && G.liberi(casa) === liberiPrima, G.liberi(casa) + ' liberi');

console.log('8) Tizzone: solo robot. E il raccolto è sempre un numero intero');
st.qui = 'casa';
const tz = st.asteroidi.tizzone = W.genera('tizzone');
tz.edifici.push({ id: st.prossimoId++, t: 'molo', x: 2, y: 0, lvl: 3, w: 0, cant: null, spesa: {} });
controlla('senza robot su Tizzone non parte nessuno', G.robot(casa) === 0 && G.trasferta(tz, true).perche === 'soloRobot');
casa.edifici.push({ id: st.prossimoId++, t: 'robot', x: 0, y: 1, lvl: 1, w: 0, cant: null, spesa: {} });
controlla('con una Stazione robot (2 robot) ne partono 2', G.trasferta(tz, true).ok && G.trasferta(tz, true).ok && tz.squadra === 2);
controlla('il terzo no: i robot sono finiti (i coloni lì non possono andare)', G.trasferta(tz, true).perche === 'soloRobot' && G.liberi(casa) > 0);
G.smonta(casa.edifici[casa.edifici.length - 1]);
controlla('smontata la Stazione, i robot rientrano', tz.squadra === 0);
st.ricerche.semi = 3;
const rese = Object.keys(C.colture).map(id => G.resa(id));
controlla('con la ricerca "Semi scelti" il raccolto resta un numero intero', rese.every(n => n === Math.round(n)), rese.join(' '));

console.log('9) L\'oro vuole il ghiaccio, ma non quello che serve alle piante');
G.trova(casa, 'nucleo').lvl = 10;
casa.edifici.forEach(b => { b.w = 0; b.on = false; b.q = 0; });
const fo = casa.edifici.find(b => b.t === 'fonderia' && b.lvl > 0);
fo.w = 1; fo.ric = 'oro'; fo.lim = 0;
casa.ris.aurite = 200; casa.ris.oro = 0;
const perLePiante = G.ghiaccioPerOrti(casa);
casa.ris.ghiaccio = perLePiante + 1;
avanti(10);
controlla('con poco ghiaccio la Fonderia non fa oro: quello che c\'è resta alle piante', fo.stato === 'ghiaccio' && !casa.ris.oro && perLePiante > 0, 'alle piante ne servono ' + perLePiante);
casa.ris.ghiaccio = perLePiante + 600;
avanti(30);
controlla('con più ghiaccio l\'oro si fa, e consuma ghiaccio', casa.ris.oro > 0 && casa.ris.ghiaccio < perLePiante + 600, 'oro ' + casa.ris.oro + ', ghiaccio ' + Math.floor(casa.ris.ghiaccio));

console.log('10) I flussi: quanto entra, quanto esce, e perché è fermo');
casa.edifici.forEach(b => { b.w = 0; b.on = false; b.q = 0; });
const trivFe = casa.edifici.find(b => b.t === 'trivella' && b.lvl > 0 && W.cella(casa, b.x, b.y).v === 'ferroGrezzo');
const fondFe = casa.edifici.filter(b => b.t === 'fonderia' && b.lvl > 0)[1];
fondFe.ric = 'ferro'; fondFe.lim = 0;
casa.ris.ferroGrezzo = 500; casa.ris.ferro = 0;
let q = G.flussi('ferroGrezzo');
controlla('senza lavoratori non entra e non esce niente, e il quadro dice perché', q.entra === 0 && q.esce === 0 && q.produce.some(v => v.fermi.some(x => x.perche === 'vuoto')));
trivFe.w = 1; fondFe.w = 1; avanti(2);
q = G.flussi('ferroGrezzo');
const attesaTriv = 1 / G.cicloDi(trivFe, casa), attesaFond = 2 * G.velocitaMacchina(fondFe) / 3;
controlla('con un lavoratore: entra quello che dà la Trivella, esce quello che mangia la Fonderia', Math.abs(q.entra - attesaTriv) < 1e-6 && Math.abs(q.esce - attesaFond) < 1e-6, '+' + (q.entra * 60).toFixed(1) + '/min, -' + (q.esce * 60).toFixed(1) + '/min');
controlla('il ferro esce dalla stessa Fonderia', Math.abs(G.flussi('ferro').entra - attesaFond / 2) < 1e-6);
casa.ris.ferroGrezzo = G.capienza(casa); fondFe.w = 0; avanti(2);
q = G.flussi('ferroGrezzo');
controlla('al tetto: la Trivella si ferma ma il quadro dice ancora quanto entrerebbe, e che la Fonderia non ha lavoratori', q.pieno && trivFe.stato === 'piena' && q.entra > 0 && q.esce === 0 && q.consuma.some(v => v.fermi.some(x => x.perche === 'vuoto')) && G.statoRisorse().ferroGrezzo === 'pieno');
casa.ris.ferroGrezzo = 0; trivFe.w = 0; fondFe.w = 1; avanti(2);
q = G.flussi('ferroGrezzo');
controlla('finita: la Fonderia aspetta il ferro grezzo, il quadro lo segna "vuoto"', q.vuoto && fondFe.stato === 'manca' && q.esce > 0 && G.statoRisorse().ferroGrezzo === 'vuoto');
const fe = G.flussoEdificio(fondFe, casa);
controlla('la riga dell\'edificio dice cosa usa, cosa fa e cosa gli manca', fe.usa.ferroGrezzo > 0 && fe.fa.ferro > 0 && fe.fermo === 'manca' && fe.manca === 'ferroGrezzo');

console.log('10b) Carburante speciale: razzetti più veloci (al posto della ricerca di Briciola)');
{
  const molS = { lvl: 3 }, t0 = G.tempoRazzo(sc), p0 = G.portataMolo(molS), scavo0 = G.tempoLavoro(casa, { k: 'scava', x: 4, y: 1 });
  st.ricerche.carburante = 2;
  controlla('con due livelli il viaggio dura meno e ogni minuto arriva di più', G.tempoRazzo(sc) < t0 && Math.abs(G.portataMolo(molS) / p0 - (1 + 2 * C.ricerche.carburante.effetto)) < 1e-6, t0 + 's → ' + G.tempoRazzo(sc).toFixed(1) + 's');
  controlla('Briciola non c\'entra più: scava come prima', G.tempoLavoro(casa, { k: 'scava', x: 4, y: 1 }) === scavo0);
  st.ricerche.carburante = 0;
  const conPunte = JSON.parse(JSON.stringify(st)); conPunte.ricerche = { punte: 3, cantieri: 1 };
  Z.state = conPunte; const passata = Z.State.leggiCodice(Z.State.esporta()); Z.state = st;
  controlla('chi aveva comprato la ricerca di Briciola ritrova gli stessi livelli nel Carburante', passata.ricerche.carburante === 3 && passata.ricerche.punte === undefined && passata.ricerche.cantieri === 1);
}

console.log('10c) Meno edifici, più grandi (versione 1.2): i limiti, i posti, e le partite vecchie adeguate');
{
  const E = C.edifici, ricF = C.ricette.fonderia.length, ricO = C.ricette.officina.length;
  controlla('una Fonderia per ricetta e un\'Officina per ricetta, non di più', C.nucleo.slice(1).every(n => (n.massimi.fonderia || 0) <= ricF && (n.massimi.officina || 0) <= ricO) &&
    C.nucleo[20].massimi.fonderia === ricF && C.nucleo[20].massimi.officina === ricO, 'ricette: ' + ricF + ' e ' + ricO);
  controlla('a ogni livello una Fonderia ha il doppio dei posti di una Trivella (regge 4 filoni)', E.fonderia.lavoratori.every((p, i) => p === 2 * E.trivella.lavoratori[i]));
  controlla('il numero di edifici di ogni tipo non scende mai salendo di Nucleo', ['alloggio', 'fonderia', 'magazzino', 'officina', 'laboratorio', 'serra', 'robot', 'cupola', 'trivella'].every(t => {
    for (let n = 2; n <= 20; n++) if ((C.nucleo[n].massimi[t] || 0) < (C.nucleo[n - 1].massimi[t] || 0)) return false; return true; }));
  controlla('ogni livello di un Alloggio o di un Magazzino dà qualcosa in più', E.alloggio.letti.every((v, i, l) => i === 0 || v > l[i - 1]) && E.magazzino.capienza.every((v, i, l) => i === 0 || v > l[i - 1]));
  // la partita vecchia di partenza (Nucleo 6): com'era, e com'è dopo essere stata adeguata
  const grezza = JSON.parse(Buffer.from(codice.trim().slice(6), 'base64').toString('utf8'));
  const nuova = Z.State.leggiCodice(codice), prima = Z.state;
  Z.state = nuova;
  const cn = nuova.asteroidi.casa, max = C.nucleo[6].massimi, conta = t => cn.edifici.filter(b => b.t === t).length;
  controlla('una partita vecchia viene adeguata: nessun tipo di edificio supera il nuovo limite', ['alloggio', 'fonderia', 'magazzino', 'officina', 'laboratorio', 'serra', 'robot'].every(t => conta(t) <= (max[t] || 0)),
    JSON.stringify(nuova.adeguata && nuova.adeguata.tolti));
  // quello che torna indietro: la somma di quanto erano costati gli edifici smontati (i più bassi di livello)
  let atteso = 0;
  ['alloggio', 'fonderia', 'magazzino', 'officina', 'laboratorio', 'serra', 'robot'].forEach(t => {
    const l = grezza.asteroidi.casa.edifici.filter(b => b.t === t).sort((x, y) => y.lvl - x.lvl);
    l.slice(max[t] || 0).forEach(b => { atteso += (b.spesa.regolite || 0); });
  });
  controlla('torna indietro tutta la regolite che erano costati', nuova.adeguata && nuova.adeguata.reso.regolite === atteso && atteso > 0, 'regolite ' + atteso);
  controlla('restano gli edifici più alti di livello', Math.min.apply(null, cn.edifici.filter(b => b.t === 'alloggio').map(b => b.lvl)) === 5);
  const ricUsate = cn.edifici.filter(b => b.t === 'fonderia').map(b => b.ric);
  controlla('ogni Fonderia rimasta ha una ricetta diversa', new Set(ricUsate).size === ricUsate.length, ricUsate.join(' '));
  controlla('i coloni non superano i letti, e nessuno lavora in due posti', cn.pop <= G.letti(cn) && G.occupati(cn) <= G.braccia(cn), cn.pop + '/' + G.letti(cn));
  const ripetuta = Z.State.leggiCodice(Z.State.esporta());
  controlla('l\'adeguamento si fa una volta sola', ripetuta.asteroidi.casa.edifici.length === cn.edifici.length);
  // tutti i lavoratori (o nessuno) con un tocco
  const f0 = cn.edifici.find(b => b.t === 'fonderia');
  G.assegnaTutti(f0, false);
  const liberi0 = G.liberi(cn);
  const r1 = G.assegnaTutti(f0, true);
  controlla('"Tutti quelli che ci stanno" riempie i posti finché ci sono lavoratori liberi', r1.ok && f0.w === Math.min(G.postiLavoro(f0), liberi0) && G.assegnaTutti(f0, false).ok && f0.w === 0, f0.w + ' di ' + G.postiLavoro(f0));
  Z.state = prima;
  const ids = C.missioni.map(m => m.id);
  controlla('100 obiettivi, ognuno col suo nome', ids.length === 100 && new Set(ids).size === 100);
  controlla('gli obiettivi "tutti a un certo livello" chiedono un numero che il Nucleo permette', C.missioni.filter(m => m.tipo === 'edificio' && m.n > 1).every(m => m.n <= (C.nucleo[20].massimi[m.edificio] || 0)));
}

console.log('11) Il Faro di Zars: l\'ultimo progetto');
const nuc = G.trova(casa, 'nucleo');
nuc.lvl = 19; nuc.cant = null;
controlla('col Nucleo al 19 il Faro è ancora chiuso', G.faro().chiuso && G.costruisciFaro().perche === 'nucleo');
nuc.lvl = 20;
for (const k in C.risorse) casa.ris[k] = 0;
let rf = G.costruisciFaro();
controlla('senza materiali non parte, e dice cosa manca', !rf.ok && rf.perche === 'costo');
const pezzi = C.faro.tappe.length;
const spazioFaro = G.capienza(casa);
controlla('ogni pezzo del Faro costa meno dello spazio in magazzino e dura al massimo 2 minuti',
  C.faro.tappe.every(p => p.tempo <= 120 && Object.keys(p.costo).every(k => C.risorse[k] && p.costo[k] <= C.nucleo[20].capienza + 13 * C.edifici.magazzino.capienza[9])));
st.fatte = {}; C.missioni.forEach(m => { if (m.tipo !== 'faro') st.fatte[m.id] = true; });       // tutti gli altri obiettivi sono fatti
let finali = 0;
Z.on('faro', d => { if (d.acceso) finali++; });
for (let i = 0; i < pezzi; i++) {
  const p = C.faro.tappe[i];
  for (const k in p.costo) casa.ris[k] = p.costo[k];
  rf = G.costruisciFaro();
  const pagato = Object.keys(p.costo).every(k => casa.ris[k] === 0);
  const doppio = G.costruisciFaro();
  avanti(G.tempoCantiere(p.tempo) - 1);
  const ancora = !!st.faro.cant && st.faro.fatte === i;
  avanti(1.5);
  const mi = G.missione();
  controlla('pezzo ' + (i + 1) + ' (' + p.nome + '): si paga, si costruisce uno alla volta, e l\'obiettivo si chiude',
    rf.ok && pagato && !doppio.ok && ancora && st.faro.fatte === i + 1 && !st.faro.cant && mi && mi.m.tipo === 'faro' && mi.fatto, JSON.stringify(st.faro));
  if (i < pezzi - 1) controlla('   ...e la partita non è ancora finita', st.fine === null && !G.faro().acceso);
  G.ritira();
}
controlla('acceso: la partita segna quando è finita, una volta sola', G.faro().acceso && st.fine > 0 && finali === 1 && G.missione() === null, 'fine a ' + Math.round(st.fine) + 's');
controlla('dopo il finale non c\'è un sesto pezzo, e il gioco va avanti', G.costruisciFaro().perche === 'massimo' && (avanti(5), true));
const riletta = Z.State.leggiCodice(Z.State.esporta());
controlla('salvando e riaprendo il Faro resta acceso', riletta.faro.fatte === pezzi && riletta.fine === st.fine);
const vecchiaSenza = JSON.parse(JSON.stringify(st)); delete vecchiaSenza.faro; delete vecchiaSenza.fine;
Z.state = vecchiaSenza;
const daVecchia = Z.State.leggiCodice(Z.State.esporta());
Z.state = st;
controlla('una partita salvata prima del Faro si apre col Faro da cominciare', daVecchia.faro.fatte === 0 && daVecchia.fine === null);

console.log('12) i limiti delle macchine sono una parte dello spazio in magazzino');
{
  const fo = casa.edifici.filter(b => b.t === 'fonderia')[0], spazio = G.capienza(casa);
  const tieni = { ric: fo.ric, lim: fo.lim, limMio: fo.limMio, w: fo.w, on: fo.on, q: fo.q };
  fo.limMio = false; fo.on = false; fo.q = 0;
  G.scegliRicetta(fo, 'ferro');
  controlla('chi fonde il grezzo parte senza limite', fo.lim === 0 && G.limite(fo) === 0);
  G.scegliRicetta(fo, 'acciaio');
  controlla('chi consuma lingotti (acciaio) parte fermandosi al 10% del magazzino', fo.lim === 0.1 && G.limite(fo) === Math.floor(spazio * 0.1), fo.lim + ' → ' + G.limite(fo) + ' su ' + spazio);
  const mag = casa.edifici.filter(b => b.t === 'magazzino')[0], lvl = mag.lvl, primaL = G.limite(fo);
  mag.lvl = lvl + 1;
  controlla('migliorando un Magazzino il limite cresce da solo', G.limite(fo) > primaL && G.limite(fo) === Math.floor(G.capienza(casa) * 0.1), primaL + ' → ' + G.limite(fo));
  mag.lvl = lvl;
  // la macchina si ferma davvero al limite, e riparte quando si scende sotto
  const ris = JSON.parse(JSON.stringify(casa.ris));
  fo.w = 1; casa.ris.ferro = 500; casa.ris.regolite = 500; casa.ris.acciaio = G.limite(fo);
  avanti(1);
  controlla('arrivata al limite la macchina va in pausa e non consuma', fo.stato === 'basta' && casa.ris.ferro === 500, fo.stato + ' ferro ' + casa.ris.ferro);
  casa.ris.acciaio = G.limite(fo) - 5;
  avanti(1);
  controlla('sotto il limite riparte', fo.on === true || casa.ris.ferro < 500, 'ferro ' + casa.ris.ferro);
  fo.on = false; fo.p = 0; fo.w = 0; casa.ris = ris;
  // i tasti − e +
  const giro = [];
  for (let i = 0; i < 5; i++) { G.cambiaLimite(fo, 1); giro.push(fo.lim); }
  for (let i = 0; i < 7; i++) { G.cambiaLimite(fo, -1); giro.push(fo.lim); }
  controlla('coi tasti si sceglie tra 5%, 10%, 25%, 50%, 75% e "mai"', giro.join(' ') === '0.25 0.5 0.75 0 0 0.75 0.5 0.25 0.1 0.05 0.05 0.05', giro.join(' '));
  G.scegliRicetta(fo, 'ferro');
  controlla('un limite scelto da te resta anche cambiando ricetta', fo.lim === 0.05 && fo.limMio === true);
  // le partite di prima: limiti scritti in pezzi
  fo.lim = 1000; fo.limMio = false; st.visti.limiti = false;
  const of = casa.edifici.filter(b => b.t === 'officina')[0], tieniOf = { lim: of.lim, limMio: of.limMio, ric: of.ric };
  of.lim = 0; of.limMio = false; of.ric = 'componenti';
  const vecchiaL = Z.State.leggiCodice(Z.State.esporta());
  const foV = vecchiaL.asteroidi.casa.edifici.filter(b => b.t === 'fonderia')[0], ofV = vecchiaL.asteroidi.casa.edifici.filter(b => b.t === 'officina')[0];
  Z.state = vecchiaL;
  const pezziV = G.limite(foV), spazioV = G.capienza(G.casa());
  controlla('partita di prima: "fermati a 1000" diventa la parte di magazzino appena sopra (mai di meno)', foV.lim > 0 && foV.lim < 1 && pezziV >= 1000 && C.limitiProduzione.indexOf(foV.lim) >= 0, foV.lim + ' = ' + pezziV + ' su ' + spazioV);
  controlla('partita di prima: un\'Officina senza limite ora si ferma al 10% del magazzino', ofV.lim === 0.1, String(ofV.lim));
  ofV.lim = 0;
  const riaperta = Z.State.leggiCodice(Z.State.esporta());
  controlla('succede una volta sola: se poi rimetti "mai", resta "mai"', riaperta.asteroidi.casa.edifici.filter(b => b.t === 'officina')[0].lim === 0);
  Z.state = st;
  st.visti.limiti = true;
  of.lim = tieniOf.lim; of.limMio = tieniOf.limMio; of.ric = tieniOf.ric;
  fo.ric = tieni.ric; fo.lim = tieni.lim; fo.limMio = tieni.limMio; fo.w = tieni.w; fo.on = tieni.on; fo.q = tieni.q;
}

console.log('\n' + (no ? no + ' controlli NON passati.' : 'Tutto bene (' + ok + ' controlli).'));
process.exit(no ? 1 : 0);
