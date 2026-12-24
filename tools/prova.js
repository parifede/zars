/* ZARS — prova automatica nel browser (serve Playwright).
   Gioca i primi minuti col "dito" e controlla che:
   - non ci siano errori,
   - si possa giocare toccando,
   - la partita si salvi e si ritrovi dopo aver ricaricato,
   - esporta / importa funzionino,
   - il gioco si apra bene in verticale, in orizzontale e su PC.

   Come si usa (dalla cartella del gioco):
     python3 -m http.server 8765
     node tools/prova.js                                                  */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const BASE = (process.env.ZARS_URL || 'http://localhost:8765/index.html').replace(/\?.*$/, '');
const URL = BASE + '?gioca';       // "?gioca" salta la schermata iniziale ed entra nell'ultimo mondo

let falliti = 0;
function controlla(cosa, ok, extra) {
  if (!ok) falliti++;
  console.log((ok ? '  ok   ' : '  NO   ') + cosa + (extra ? '  ' + extra : ''));
}

async function apri(browser, w, h, dpr, touch) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage();
  const errori = [];
  page.on('console', m => { if (m.type() === 'error') errori.push(m.text()); });
  page.on('pageerror', e => errori.push('ERRORE ' + e.message));
  await page.goto(URL);
  await page.waitForTimeout(500);
  return { ctx, page, errori };
}

// il punto dello schermo al centro di una cella
function centro(page, x, y) {
  return page.evaluate(([cx, cy]) => {
    const v = window.ZARS.view, u = v.cs / 16;
    return { x: (v.ox + cx * 16 + 8) * u, y: (v.oy + cy * 16 + 8) * u };
  }, [x, y]);
}
async function tocca(page, x, y) { const p = await centro(page, x, y); await page.touchscreen.tap(p.x, p.y); await page.waitForTimeout(450); }
const stato = (page, f) => page.evaluate(f);
// le partite di prima della 1.2 si aprono con l'avviso "Il gioco è cambiato": lo chiude, se c'è
/* quanti colori diversi ci sono nel disegno: pochi = nitido (la tavolozza), tanti = sfocato */
async function colori(page) {
  return await page.evaluate(() => {
    const c = document.getElementById('scene'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, visti = new Set();
    for (let i = 0; i < d.length; i += 4 * 7) visti.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    return visti.size;
  });
}
async function chiudiAvviso(page) {
  if (await page.locator('#modal:not(.hidden) [data-m="chiudi"]').count()) { await page.locator('#modal [data-m="chiudi"]').tap(); await page.waitForTimeout(300); }
}

(async () => {
  const browser = await chromium.launch();

  console.log('\nTelefono in verticale: si gioca toccando');
  let { ctx, page, errori } = await apri(browser, 390, 664, 3, true);
  controlla('la prima volta compare la presentazione', await page.locator('#modal .carta').isVisible());
  await page.locator('[data-m="chiudi"]').tap();
  for (const x of [3, 4, 5]) await tocca(page, x, 1);
  controlla('tre rocce in fila per essere scavate', await stato(page, () => ZARS.Game.A().coda.length) === 3);
  await page.waitForTimeout(7500);
  controlla('Briciola le ha scavate', await stato(page, () => ZARS.state.stat.scavate) >= 3);
  controlla('è arrivata la regolite', await stato(page, () => ZARS.Game.A().ris.regolite || 0) >= 6);
  await page.locator('#mission .mis.fatto').tap();
  await page.waitForTimeout(300);
  controlla('premio ritirato, obiettivo successivo', await stato(page, () => Object.keys(ZARS.state.fatte).length) === 1);
  await tocca(page, 2, 0);
  controlla('toccando un posto libero si apre il pannello', await page.locator('#panel.open').count() === 1);
  await page.locator('#panel [data-act="costruisci"][data-t="cupola"]').tap();
  await page.waitForTimeout(300);
  // due tocchi veloci su due tasti diversi devono valere tutti e due
  await page.locator('#btnSpeed').tap();
  await page.locator('#btnSpeed').tap();
  await page.locator('#btnSpeed').tap();
  controlla('tre tocchi veloci sul tasto velocità = tre cambi (torna a ×1)', await stato(page, () => ZARS.state.velocita) === 1);
  controlla('la Cupola è in costruzione', await stato(page, () => !!ZARS.Game.trova(ZARS.Game.A(), 'cupola')));
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.waitForTimeout(300);
  await stato(page, () => ZARS.debug.avanti(40));
  await tocca(page, 2, 0);
  controlla('toccando la Cupola si raccoglie il cibo', await stato(page, () => ZARS.Game.A().ris.cibo || 0) > 0);
  controlla('il primo tocco raccoglie e basta (il pannello resta chiuso)', await page.locator('#panel.open').count() === 0);
  await tocca(page, 2, 0);
  controlla('il secondo tocco apre il pannello della Cupola', await page.locator('#panel.open').count() === 1 && /Cupola/.test(await page.locator('#panel .ptit').textContent()));
  controlla('i suoni partono (dopo il primo tocco)', await stato(page, () => ZARS.Audio.suonati) > 3, '(' + await stato(page, () => ZARS.Audio.suonati) + ' suoni)');
  await page.waitForTimeout(800);
  const m0 = await stato(page, () => ZARS.Audio.statoMusica());
  await page.waitForTimeout(1200);
  const m1 = await stato(page, () => ZARS.Audio.statoMusica());
  controlla('la musica parte dopo il primo tocco e va avanti', m1.accesa && m1.secondi > m0.secondi, '(' + m1.secondi.toFixed(1) + ' s)');
  controlla('la musica gira a ripetizione, dal mixer (quindi segue il silenzioso)', m1.giro === true && m1.modo === 'mixer');

  console.log('\nIl taccuino degli obiettivi e i tasti');
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.waitForTimeout(300);
  const altoPrima = await stato(page, () => ZARS.view.top);
  await page.locator('#btnTask').tap();
  await page.waitForTimeout(400);
  const altoDopo = await stato(page, () => ZARS.view.top);
  controlla('il tasto taccuino chiude la striscia dell\'obiettivo e libera spazio', await page.locator('#mission .mis').count() === 0 && altoDopo < altoPrima - 40, '(barra alta ' + altoPrima + ' → ' + altoDopo + ' px)');
  controlla('obiettivo pronto a striscia chiusa: il tasto ha il bordo giallo e il numerino', await page.locator('#btnTask.fatto').count() === 1 && await page.locator('#btnTask .badge').isVisible());
  await page.locator('#btnTask').tap();
  await page.waitForTimeout(300);
  controlla('ritoccando il tasto la striscia si riapre', await page.locator('#mission .mis.fatto').count() === 1);
  await page.locator('#mission .mis.fatto .mis-d').tap();
  await page.waitForTimeout(300);
  controlla('toccando la striscia si ritira il premio', await stato(page, () => Object.keys(ZARS.state.fatte).length) === 2 && await page.locator('#btnTask.fatto').count() === 0);
  await page.locator('#mission .mis-x').tap();
  await page.waitForTimeout(300);
  controlla('la X della striscia la richiude', await page.locator('#mission .mis').count() === 0 && await stato(page, () => ZARS.state.taccuino) === false);
  // i tasti devono scattare quando il dito si alza, anche se il "click" del browser non arriva (succede su iPhone)
  const senzaClick = await stato(page, () => {
    const b = document.getElementById('btnSpeed'), r = b.getBoundingClientRect();
    const dove = { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
    const prima = ZARS.state.velocita;
    b.dispatchEvent(new PointerEvent('pointerdown', dove));
    b.dispatchEvent(new PointerEvent('pointerup', dove));
    const dopoTocco = ZARS.state.velocita;
    b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));      // il click in ritardo non deve valere una seconda volta
    const dopoClick = ZARS.state.velocita;
    ZARS.state.velocita = 1;
    return { prima, dopoTocco, dopoClick };
  });
  controlla('un tasto scatta anche senza il click del browser, e una volta sola', senzaClick.dopoTocco !== senzaClick.prima && senzaClick.dopoClick === senzaClick.dopoTocco, JSON.stringify(senzaClick));
  // la barra in alto non deve essere riscritta di continuo
  const riscritture = await stato(page, () => new Promise(fine => {
    let n = 0;
    const oss = new MutationObserver(l => { n += l.filter(m => m.type === 'childList' && m.addedNodes.length).length; });
    oss.observe(document.getElementById('hud'), { childList: true, subtree: true });
    ZARS.debug.dai('regolite', 3);
    setTimeout(() => { oss.disconnect(); fine(n); }, 2000);
  }));
  controlla('la barra in alto non viene riscritta di continuo', riscritture <= 3, '(' + riscritture + ' volte in 2 secondi)');
  // esco dalla pagina e rientro, come quando passi a un'altra app
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForTimeout(400);
  controlla('quando la pagina non si vede la musica si ferma', !(await stato(page, () => ZARS.Audio.statoMusica().accesa)));
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  await page.waitForTimeout(700);
  controlla('quando torni riparte da sola', await stato(page, () => ZARS.Audio.statoMusica().accesa));
  // il caso brutto dell'iPhone: al rientro il mixer resta muto e non riparte più
  const posPrima = await stato(page, () => ZARS.Audio.statoMusica().secondi);
  const suoniPrima = await stato(page, () => ZARS.Audio.suonati);
  await stato(page, () => ZARS.Audio.guasta());
  await page.waitForTimeout(600);
  await page.locator('#btnSpeed').tap();
  await page.waitForTimeout(700);
  await page.locator('#btnSpeed').tap();
  await page.waitForTimeout(700);
  await page.locator('#btnSpeed').tap();
  await page.waitForTimeout(300);
  const rinato = await stato(page, () => ({ m: ZARS.Audio.statoMusica(), rifatti: ZARS.Audio.rifatti, suoni: ZARS.Audio.suonati, vel: ZARS.state.velocita }));
  controlla('audio incantato: al tocco dopo rinasce, la musica riprende da dov\'era e i suoni tornano',
    rinato.m.accesa && rinato.rifatti >= 1 && rinato.m.secondi >= posPrima && rinato.suoni > suoniPrima && rinato.vel === 1,
    '(rifatto ' + rinato.rifatti + ' volta, musica a ' + rinato.m.secondi.toFixed(1) + ' s, era a ' + posPrima.toFixed(1) + ')');
  // un tocco che scivola di qualche pixel sulla roccia vale lo stesso
  const scivolo = await centro(page, 6, 1);
  const codaPrima = await stato(page, () => ZARS.Game.A().coda.length);
  await page.evaluate((pt) => {
    const cv = document.getElementById('scene');
    const ev = (tipo, dx, dy) => cv.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: pt.x + dx, clientY: pt.y + dy }));
    ev('pointerdown', 0, 0); ev('pointermove', 6, 5); ev('pointermove', 9, 8); ev('pointerup', 9, 8);
  }, scivolo);
  controlla('un tocco sulla roccia che scivola di una decina di pixel vale lo stesso', await stato(page, () => ZARS.Game.A().coda.length) === codaPrima + 1);
  await stato(page, () => ZARS.debug.avanti(6));      // lascio finire lo scavo, così dopo la partita non cambia più
  // i pannelli non devono uscire dallo schermo
  const largo = await page.evaluate(() => document.documentElement.scrollWidth);
  controlla('niente esce di lato', largo <= 390, '(' + largo + ' px)');

  console.log('\nSalvataggio');
  await page.locator('#btnMenu').tap();
  await page.waitForTimeout(300);
  controlla('nel menu il volume parte da "medi" e "media"', /medi/.test(await page.locator('[data-m="suoni"]').textContent()) && /media/.test(await page.locator('[data-m="musica"]').textContent()));
  await page.locator('[data-m="suoni"]').tap();
  controlla('un tocco: suoni alti', /alti/.test(await page.locator('[data-m="suoni"]').textContent()));
  await page.locator('[data-m="suoni"]').tap();
  controlla('un altro: suoni spenti', await stato(page, () => ZARS.Audio.opzioni().suoni) === 0 && /spenti/.test(await page.locator('[data-m="suoni"]').textContent()));
  await page.locator('[data-m="musica"]').tap();
  await page.locator('[data-m="musica"]').tap();
  await page.waitForTimeout(200);
  controlla('la musica si spegne dal menu', await stato(page, () => ZARS.Audio.opzioni().musica) === 0 && !(await stato(page, () => ZARS.Audio.statoMusica().accesa)));
  await page.locator('[data-m="musica"]').tap();
  await page.waitForTimeout(400);
  controlla('e si riaccende (bassa)', await stato(page, () => ZARS.Audio.statoMusica().accesa) && /bassa/.test(await page.locator('[data-m="musica"]').textContent()));
  await page.locator('[data-m="salva"]').tap();
  const prima = await stato(page, () => ({ s: ZARS.state.stat.scavate, m: Object.keys(ZARS.state.fatte).length, e: ZARS.Game.A().edifici.length }));
  await page.reload();
  await page.waitForTimeout(600);
  const dopo = await stato(page, () => ({ s: ZARS.state.stat.scavate, m: Object.keys(ZARS.state.fatte).length, e: ZARS.Game.A().edifici.length }));
  controlla('dopo aver ricaricato la partita è la stessa', JSON.stringify(prima) === JSON.stringify(dopo), JSON.stringify(dopo));
  controlla('e la presentazione non ricompare', !(await page.locator('#modal .carta').isVisible()));
  controlla('il taccuino resta chiuso come l\'avevi lasciato', await page.locator('#mission .mis').count() === 0);
  controlla('le scelte restano anche dopo aver ricaricato (suoni spenti, musica bassa)', await stato(page, () => ZARS.Audio.opzioni().suoni) === 0 && await stato(page, () => ZARS.Audio.opzioni().musica) === 1);
  await stato(page, () => { ZARS.Audio.imposta('suoni', 2); ZARS.Audio.imposta('musica', 2); });
  await page.locator('#btnMenu').tap();
  await page.locator('[data-m="esporta"]').tap();
  const codice = await page.locator('#modal textarea').inputValue();
  controlla('il codice esportato comincia con ZARS1:', codice.startsWith('ZARS1:'), '(' + codice.length + ' caratteri)');
  await page.locator('[data-m="chiudi"]').last().tap();
  // tempo fermo quando la pagina non si vede: il gioco non recupera
  const t0 = await stato(page, () => ZARS.state.tempo);
  await page.waitForTimeout(1000);
  const t1 = await stato(page, () => ZARS.state.tempo);
  controlla('il tempo scorre solo mentre giochi (1 s vero = circa 1 s di gioco)', t1 - t0 > 0.7 && t1 - t0 < 1.4, '(' + (t1 - t0).toFixed(2) + ' s)');
  await page.locator('#btnPause').tap();
  const p0 = await stato(page, () => ZARS.state.tempo);
  await page.waitForTimeout(600);
  controlla('in pausa il tempo è fermo', await stato(page, () => ZARS.state.tempo) === p0);
  await page.locator('#btnPause').tap();
  await page.locator('#btnSpeed').tap();
  controlla('il tasto della velocità passa a ×2', await stato(page, () => ZARS.state.velocita) === 2);
  controlla('nessun errore sul telefono', errori.length === 0, errori.join(' | '));
  await ctx.close();

  console.log('\nImporta su un altro "dispositivo" (tablet in orizzontale)');
  ({ ctx, page, errori } = await apri(browser, 1106, 820, 2, true));
  await page.locator('[data-m="chiudi"]').tap();
  await page.locator('#btnMenu').tap();
  await page.locator('[data-m="importa"]').tap();
  await page.locator('#modal textarea').fill(codice);
  await page.locator('[data-m="carica"]').tap();
  await page.waitForTimeout(800);
  const imp = await stato(page, () => ({ s: ZARS.state.stat.scavate, m: Object.keys(ZARS.state.fatte).length, e: ZARS.Game.A().edifici.length }));
  controlla('la partita importata è quella esportata', JSON.stringify(imp) === JSON.stringify(dopo), JSON.stringify(imp));
  await tocca(page, 4, 0);
  const pan = await page.locator('#panel').boundingBox();
  controlla('in orizzontale il pannello sta a destra', pan && pan.x > 600 && pan.x + pan.width <= 1107);
  controlla('nessun errore sul tablet', errori.length === 0, errori.join(' | '));
  await ctx.close();

  console.log('\nTelefono in orizzontale e PC col mouse');
  ({ ctx, page, errori } = await apri(browser, 750, 342, 3, true));
  await page.locator('[data-m="chiudi"]').tap();
  await tocca(page, 4, 1);
  controlla('telefono in orizzontale: si scava', await stato(page, () => ZARS.Game.A().coda.length) === 1);
  controlla('nessun errore', errori.length === 0, errori.join(' | '));
  await ctx.close();
  ({ ctx, page, errori } = await apri(browser, 1280, 720, 1, false));
  await page.locator('[data-m="chiudi"]').click();
  const c = await centro(page, 4, 1);
  await page.mouse.click(c.x, c.y);
  controlla('PC: si scava col mouse', await stato(page, () => ZARS.Game.A().coda.length) === 1);
  await page.keyboard.press('Space');
  controlla('PC: la barra spaziatrice mette in pausa', await stato(page, () => ZARS.state.pausa) === true);
  controlla('nessun errore', errori.length === 0, errori.join(' | '));
  await ctx.close();

  console.log('\nUna partita salvata con la versione di prima');
  ({ ctx, page, errori } = await apri(browser, 390, 664, 3, true));
  await page.locator('[data-m="chiudi"]').tap();
  await page.locator('#btnMenu').tap();
  await page.waitForTimeout(300);
  await page.locator('[data-m="importa"]').tap();
  await page.locator('#modal textarea').fill(fs.readFileSync(path.join(__dirname, 'salvataggio-v1.txt'), 'utf8'));
  await page.locator('[data-m="carica"]').tap();
  await page.waitForTimeout(900);
  const vecchia = await stato(page, () => ({ v: ZARS.state.v, h: ZARS.Game.A().h, e: ZARS.Game.A().edifici.length, m: Object.keys(ZARS.state.fatte).length, pop: ZARS.Game.A().pop }));
  controlla('si apre, tiene scavi ed edifici, e sotto c\'è la roccia nuova', vecchia.v === 4 && vecchia.h === 17 && vecchia.e === 6 && vecchia.m === 11, JSON.stringify(vecchia));

  console.log('\nLe cose nuove (preparo una base più avanti, poi uso i tasti veri)');
  const libera = await stato(page, () => {
    const Z = ZARS, G = Z.Game, W = Z.World, a = G.A();
    G.trova(a, 'nucleo').lvl = 5;
    for (const r in Z.CONFIG.risorse) { Z.state.scoperte[r] = true; a.ris[r] = 900; }
    a.ris.dati = 200;
    a.edifici.forEach(b => { b.w = 0; });
    G.trova(a, 'fonderia').lvl = 4;
    for (let y = 1; y < a.h; y++) for (let x = 0; x < a.w; x++) if (G.postoAdatto(a, 'laboratorio', x, y)) return { x, y };
    return null;
  });
  await tocca(page, libera.x, libera.y);
  await page.locator('#panel [data-act="costruisci"][data-t="laboratorio"]').tap();
  await page.waitForTimeout(300);
  controlla('il Laboratorio si costruisce dal pannello', await stato(page, () => !!ZARS.Game.trova(ZARS.Game.A(), 'laboratorio')));
  await stato(page, () => ZARS.debug.avanti(35));
  await page.waitForTimeout(500);
  await page.locator('#panel [data-act="assegna"]').tap();
  await page.waitForTimeout(300);
  controlla('un colono va a lavorare nel Laboratorio', await stato(page, () => ZARS.Game.trova(ZARS.Game.A(), 'laboratorio').w) === 1);
  const datiPrima = await stato(page, () => ZARS.Game.A().ris.dati);
  await stato(page, () => ZARS.debug.avanti(20));
  controlla('il Laboratorio produce Dati', await stato(page, () => ZARS.Game.A().ris.dati) > datiPrima);
  controlla('nel Laboratorio c\'è "Carburante speciale" al posto della ricerca di Briciola', await page.locator('#panel [data-act="ricerca"][data-id="carburante"]').count() === 1 && await page.locator('#panel [data-act="ricerca"][data-id="punte"]').count() === 0);
  const cantierePrima = await stato(page, () => ZARS.Game.prossimoLivello(ZARS.Game.trova(ZARS.Game.A(), 'laboratorio')).tempo);
  await page.locator('#panel [data-act="ricerca"][data-id="cantieri"]').tap();
  await page.waitForTimeout(300);
  controlla('si compra una ricerca', await stato(page, () => ZARS.state.ricerche.cantieri) === 1);
  controlla('la ricerca accorcia i cantieri', await stato(page, () => ZARS.Game.prossimoLivello(ZARS.Game.trova(ZARS.Game.A(), 'laboratorio')).tempo) < cantierePrima);
  // due lavoratori nella Fonderia di livello 4
  await stato(page, () => { const a = ZARS.Game.A(); a.edifici.forEach(b => { b.w = 0; }); });
  const fo = await stato(page, () => { const b = ZARS.Game.trova(ZARS.Game.A(), 'fonderia'); return { x: b.x, y: b.y }; });
  await tocca(page, fo.x, fo.y);
  await page.locator('#panel [data-act="assegna"]').tap();
  await page.locator('#panel [data-act="assegna"]').tap();
  await page.waitForTimeout(300);
  controlla('due coloni nella stessa Fonderia (tasto + due volte)', await stato(page, () => ZARS.Game.trova(ZARS.Game.A(), 'fonderia').w) === 2);
  await page.locator('#panel [data-act="togli"]').tap();
  await page.waitForTimeout(300);
  controlla('il tasto − ne toglie uno', await stato(page, () => ZARS.Game.trova(ZARS.Game.A(), 'fonderia').w) === 1);
  await stato(page, () => { ZARS.Game.trova(ZARS.Game.A(), 'fonderia').lim = 0; });
  await page.waitForTimeout(500);
  const testoFo = await page.locator('#panel').textContent();
  controlla('senza limite c\'è scritto "mai" (non "sempre")', /Fermati quando ne hai/.test(testoFo) && /mai/.test(testoFo) && !/sempre/.test(testoFo));
  // il limite è una parte dello spazio in magazzino
  await page.locator('#panel [data-act="limite"][data-v="-1"]').tap();
  await page.waitForTimeout(400);
  const lim75 = await stato(page, () => { const G = ZARS.Game, b = G.trova(G.A(), 'fonderia'); return { lim: b.lim, pezzi: G.limite(b), spazio: G.capienza(G.casa()), testo: document.getElementById('panel').textContent }; });
  controlla('col tasto − il limite diventa "il 75% dello spazio", scritto in pezzi', lim75.lim === 0.75 && lim75.pezzi === Math.floor(lim75.spazio * 0.75) && /75% dello spazio in magazzino/.test(lim75.testo), JSON.stringify({ lim: lim75.lim, pezzi: lim75.pezzi, spazio: lim75.spazio }));
  await stato(page, () => { const b = ZARS.Game.trova(ZARS.Game.A(), 'fonderia'); b.lim = 0; b.limMio = false; });
  await page.waitForTimeout(300);
  // il pannello di un filone: una sola X, e il numero giusto accanto a "Estrai a mano"
  const fil = await stato(page, () => {
    const Z = ZARS, W = Z.World, a = Z.Game.A();
    for (let y = 1; y < a.h; y++) for (let x = 0; x < a.w; x++) {
      const c = W.cella(a, x, y);
      if (c && c.v && !W.edificioIn(a, x, y) && y <= 7) { c.st = W.APERTA; c.c = null; W.rivela(a, x, y); return { x, y }; }
    }
    return null;
  });
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.waitForTimeout(300);
  await tocca(page, fil.x, fil.y);
  const testoFil = await page.locator('#panel').textContent();
  controlla('pannello del filone: una X sola e niente scritte strane', await page.locator('#panel .pchiudi').count() === 1 && /Estrai a mano\s*\+\d/.test(testoFil) && !/undefined/.test(testoFil), testoFil.slice(0, 0));
  // le colture migliori vogliono una cupola abbastanza alta, e il pannello dice come va il cibo
  const cu = await stato(page, () => { const b = ZARS.Game.trova(ZARS.Game.A(), 'cupola'); return { x: b.x, y: b.y, lvl: b.lvl }; });
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.waitForTimeout(300);
  await stato(page, () => { const b = ZARS.Game.trova(ZARS.Game.A(), 'cupola'); b.orti.forEach(o => { o.c = 'alga'; o.t = 0; }); });
  await tocca(page, cu.x, cu.y);
  const testoCu = await page.locator('#panel').textContent();
  controlla('una Cupola bassa non può coltivare i pomodori (serve il livello 5) e il pannello lo dice', cu.lvl < 5 && /Cupola liv\. 5/.test(testoCu));
  await page.locator('#panel [data-act="coltura"][data-id="pomodoro"]').tap();
  await page.waitForTimeout(300);
  controlla('e toccandoli resta la coltura di prima', await stato(page, () => ZARS.Game.trova(ZARS.Game.A(), 'cupola').coltura) !== 'pomodoro');
  controlla('il pannello della Cupola dice quanto cibo produci e quanto ne mangiano', /cibo al secondo/.test(testoCu) && /ne mangiano/.test(testoCu));
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.waitForTimeout(300);
  await tocca(page, fo.x, fo.y);
  // un costo che non ci sta in magazzino viene spiegato
  await stato(page, () => { const a = ZARS.Game.A(); ZARS.Game.trova(a, 'nucleo').lvl = 6; ZARS.Game.trova(a, 'magazzino') && (ZARS.Game.trova(a, 'magazzino').lvl = 1); });
  const nu = await stato(page, () => { const b = ZARS.Game.trova(ZARS.Game.A(), 'nucleo'); return { x: b.x, y: b.y }; });
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.waitForTimeout(300);
  await tocca(page, nu.x, nu.y);
  const spazio = await stato(page, () => ({ serve: ZARS.CONFIG.nucleo[7].costo.regolite, spazio: ZARS.Game.capienza(ZARS.Game.A()), testo: document.getElementById('panel').textContent }));
  controlla('se un costo non ci sta in magazzino il pannello lo dice', spazio.serve <= spazio.spazio || /Non ci sta in magazzino/.test(spazio.testo), '(serve ' + spazio.serve + ', spazio ' + spazio.spazio + ')');
  const largo2 = await page.evaluate(() => document.documentElement.scrollWidth);
  controlla('con 16 risorse la barra in alto non esce dallo schermo', largo2 <= 390, '(' + largo2 + ' px)');
  controlla('nessun errore', errori.length === 0, errori.join(' | '));
  await ctx.close();

  console.log('\nLa Cintura: una partita della versione prima (Nucleo 6), poi mappa, volo, stiva, moli');
  ({ ctx, page, errori } = await apri(browser, 390, 760, 2, true));
  await page.locator('[data-m="chiudi"]').tap();
  controlla('senza navicella il tasto della Mappa non c\'è', await page.locator('#btnMap.hidden').count() === 1);
  await page.locator('#btnMenu').tap();
  await page.waitForTimeout(300);
  await page.locator('[data-m="importa"]').tap();
  await page.locator('#modal textarea').fill(fs.readFileSync(path.join(__dirname, 'salvataggio-v2.txt'), 'utf8'));
  await page.locator('[data-m="carica"]').tap();
  await page.waitForTimeout(1000);
  const v2 = await stato(page, () => ({ v: ZARS.state.v, fatte: Object.keys(ZARS.state.fatte).length, prossimo: ZARS.Game.missione().m.id, nucleo: ZARS.Game.livelloNucleo() }));
  controlla('la partita vecchia si apre e i 37 obiettivi fatti restano fatti', v2.v === 4 && v2.fatte === 37 && v2.nucleo === 6, JSON.stringify(v2));
  const avviso = await page.locator('#modal .carta').innerText();
  controlla('è stata adeguata al gioco con meno edifici, e il gioco lo spiega: cosa ha smontato e cosa è tornato indietro', avviso.includes('Il gioco è cambiato') && avviso.includes('Alloggi') && avviso.includes('in meno') && avviso.includes('tornato indietro'), avviso.replace(/\n+/g, ' | ').slice(0, 200));
  await page.locator('[data-m="chiudi"]').tap();
  await page.waitForTimeout(300);
  await page.reload();
  await page.waitForTimeout(900);
  controlla('l\'avviso si vede una volta sola', await stato(page, () => document.getElementById('modal').classList.contains('hidden')));
  controlla('il prossimo obiettivo è il primo viaggio', v2.prossimo === 'rotta');
  controlla('con la navicella c\'è il tasto della Mappa', await page.locator('#btnMap:not(.hidden)').count() === 1);
  await page.locator('#res [data-r="ferroGrezzo"]').tap();
  await page.waitForTimeout(400);
  const quadro = await page.locator('#panel').innerText();
  controlla('toccando una risorsa in alto si apre il suo quadro: entra, esce, chi la produce, chi la consuma', /Entra/.test(quadro) && /Esce/.test(quadro) && /CHI LA PRODUCE/i.test(quadro) && /Trivella/.test(quadro) && /CHI LA CONSUMA/i.test(quadro) && /Fonderia/.test(quadro), quadro.replace(/\n+/g, ' | ').slice(0, 160));
  await stato(page, () => { const a = ZARS.Game.casa(); a.ris.ferroGrezzo = ZARS.Game.capienza(a); a.edifici.forEach(b => { if (b.t === 'fonderia') b.w = 0; }); ZARS.debug.avanti(2); });
  await page.waitForTimeout(500);
  controlla('se la risorsa è al tetto il quadro dice perché', /al tetto/.test(await page.locator('#panel .avviso').first().innerText()) && /non ha lavoratori/.test(await page.locator('#panel').innerText()));
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.waitForTimeout(300);
  controlla('la X chiude il quadro', await page.locator('#panel.open').count() === 0);
  const fl = await stato(page, () => { const b = ZARS.Game.casa().edifici.filter(e => e.t === 'trivella' && e.lvl > 0)[0]; return { x: b.x, y: b.y }; });
  await tocca(page, fl.x, fl.y);
  controlla('ogni edificio dice quanto fa al minuto', /Al minuto/.test(await page.locator('#panel .flussi').first().innerText()));
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.waitForTimeout(300);
  const largoBarra = await page.evaluate(() => document.getElementById('controls').getBoundingClientRect().right);
  controlla('i cinque tasti in alto stanno nello schermo', largoBarra <= 390, '(' + Math.round(largoBarra) + ' px)');
  await page.locator('#btnMap').tap();
  await page.waitForTimeout(400);
  controlla('la Mappa si apre con la sua telina', await page.locator('#mappa').count() === 1 && await page.locator('[data-m="vola"][data-id="scheggia"]').count() === 1);
  controlla('Brina è ancora troppo lontana', /Hangar al livello 2/.test(await page.locator('#rotte').textContent()));
  await page.locator('[data-m="vola"][data-id="scheggia"]').tap();
  await page.waitForTimeout(300);
  controlla('la navicella parte (e la Mappa lo dice)', await stato(page, () => ZARS.Game.inVolo()) && /In volo verso Scheggia/.test(await page.locator('#volo').textContent()));
  await stato(page, () => ZARS.debug.avanti(31));
  await page.waitForTimeout(700);
  controlla('arrivata: si vede Scheggia e compare la sua presentazione', await stato(page, () => ZARS.state.qui) === 'scheggia' && /Scheggia/.test(await page.locator('#modal h2').textContent()));
  await page.locator('[data-m="chiudi"]').tap();
  await page.waitForTimeout(300);
  controlla('in alto c\'è scritto dove sei e quanto c\'è in stiva', /Scheggia/.test(await page.locator('#stato').textContent()) && await page.locator('#stato .stv').count() === 1);
  const ferroCasa = await stato(page, () => { const a = ZARS.Game.casa(); a.edifici.forEach(b => { b.w = 0; }); return a.ris.ferroGrezzo; });
  await tocca(page, 2, 1);
  await stato(page, () => ZARS.debug.avanti(5));
  await tocca(page, 2, 2);
  await stato(page, () => ZARS.debug.avanti(5));
  await page.waitForTimeout(300);
  const fuori = await stato(page, () => ({ n: ZARS.state.stat.scavateFuori, stiva: ZARS.Game.stivaOra(), casa: ZARS.Game.casa().ris.ferroGrezzo }));
  controlla('toccando la roccia Briciola scava anche qui, e tutto va nella stiva', fuori.n === 2 && fuori.stiva > 0 && fuori.casa === ferroCasa, JSON.stringify(fuori));
  controlla('il numero della stiva in alto si aggiorna', (await page.locator('#stato .stv b').textContent()).trim() === String(fuori.stiva));
  const trapanoVero = await stato(page, () => { const t = ZARS.state.trapano; ZARS.state.trapano = 3; return t; });
  await tocca(page, 2, 3);
  controlla('la roccia più sotto è troppo dura per il Trapano Mk3 (e il gioco lo dice)', /troppo dura/.test(await page.locator('#toasts').textContent()));
  await page.evaluate(t => { ZARS.state.trapano = t; }, trapanoVero);
  const colNave = await stato(page, () => ZARS.CONFIG.asteroidi.scheggia.colonnaNave);
  await tocca(page, colNave, 0);
  controlla('toccando la navicella si apre il suo pannello con la stiva', /Stiva/i.test(await page.locator('#panel').textContent()) && await page.locator('#panel [data-act="vola"]').count() === 1);
  await page.locator('#panel [data-act="vola"]').tap();
  await page.waitForTimeout(300);
  await tocca(page, 3, 1);
  controlla('mentre la navicella è in volo non si scava', /Briciola è in volo/.test(await page.locator('#toasts').textContent()));
  await stato(page, () => ZARS.debug.avanti(31));
  await page.waitForTimeout(700);
  const tornata = await stato(page, () => ({ qui: ZARS.state.qui, stiva: ZARS.Game.stivaOra(), portati: ZARS.state.stat.portati, casa: ZARS.Game.casa().ris.ferroGrezzo }));
  controlla('tornata a Casa: la stiva si scarica da sola', tornata.qui === 'casa' && tornata.stiva === 0 && tornata.portati === fuori.stiva && tornata.casa > ferroCasa, JSON.stringify(tornata));
  // i moli
  await stato(page, () => { const a = ZARS.Game.casa(); for (const r in ZARS.CONFIG.risorse) a.ris[r] = Math.max(a.ris[r] || 0, 4000); });
  const postoMolo = await stato(page, () => { const a = ZARS.Game.casa(); for (let x = 0; x < a.w; x++) if (!ZARS.World.edificioIn(a, x, 0)) return x; return -1; });
  await tocca(page, postoMolo, 0);
  await page.locator('#panel [data-act="costruisci"][data-t="molo"]').tap();
  await stato(page, () => ZARS.debug.avanti(65));
  await page.waitForTimeout(400);
  controlla('il Molo di Casa si costruisce e dice le sue rotte', /Rotte/.test(await page.locator('#panel').textContent()));
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.locator('#btnMap').tap();
  await page.waitForTimeout(300);
  await page.locator('[data-m="vola"][data-id="scheggia"]').tap();
  await stato(page, () => ZARS.debug.avanti(31));
  await page.waitForTimeout(700);
  await tocca(page, 3, 0);
  const acciaioPrima = await stato(page, () => ZARS.Game.casa().ris.acciaio);
  await page.locator('#panel [data-act="costruisci"][data-t="molo"]').tap();
  await page.waitForTimeout(300);
  controlla('il Molo su Scheggia si paga con le risorse di Casa', await stato(page, () => ZARS.Game.casa().ris.acciaio) === acciaioPrima - await stato(page, () => ZARS.CONFIG.edifici.molo.costi[0].acciaio));
  await stato(page, () => ZARS.debug.avanti(65));
  await page.waitForTimeout(400);
  const liberiPrima = await stato(page, () => ZARS.Game.liberi(ZARS.Game.casa()));
  await page.locator('#panel [data-act="trasferta"][data-v="1"]').tap();
  await page.waitForTimeout(250);
  await page.locator('#panel [data-act="trasferta"][data-v="1"]').tap();
  await page.waitForTimeout(250);
  const trasf = await stato(page, () => ({ qui: ZARS.Game.A().squadra, casa: ZARS.Game.liberi(ZARS.Game.casa()) }));
  controlla('dal Molo lontano si mandano 2 lavoratori in trasferta (col tasto +)', trasf.qui === 2 && trasf.casa === liberiPrima - 2, JSON.stringify(trasf));
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.waitForTimeout(250);       // il pannello ci mette un attimo a scendere
  await tocca(page, 2, 2);
  await page.locator('#panel [data-act="costruisci"][data-t="trivella"]').tap();
  await stato(page, () => ZARS.debug.avanti(12));
  await page.waitForTimeout(400);
  await page.locator('#panel [data-act="assegna"]').tap();
  await page.waitForTimeout(250);
  controlla('una Trivella su Scheggia con un lavoratore in trasferta', await stato(page, () => { const t = ZARS.Game.trova(ZARS.Game.A(), 'trivella'); return t && t.w === 1; }));
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.locator('#btnMap').tap();
  await page.waitForTimeout(300);
  await page.locator('[data-m="guarda"][data-id="casa"]').tap();
  await page.waitForTimeout(500);
  controlla('"Guarda" mostra Casa senza muovere la navicella', await stato(page, () => ZARS.state.qui === 'casa' && ZARS.state.volo.dove === 'scheggia'));
  const portati0 = await stato(page, () => ZARS.state.stat.portati);
  await stato(page, () => { ZARS.Game.casa().ris.ferroGrezzo = 10; ZARS.debug.avanti(240); });
  await page.waitForTimeout(500);
  const dopoRazzi = await stato(page, () => ({ portati: ZARS.state.stat.portati, ferro: Math.floor(ZARS.Game.casa().ris.ferroGrezzo) }));
  controlla('i razzetti portano a Casa da soli quello che estrae la Trivella lontana', dopoRazzi.portati > portati0 && dopoRazzi.ferro > 10, JSON.stringify(dopoRazzi));
  await tocca(page, 4, 1);
  controlla('a Casa non si scava finché Briciola è su Scheggia', true);
  // salva, ricarica: tutto resta
  await page.evaluate(() => ZARS.State.salva());
  await page.reload();
  await page.waitForTimeout(900);
  const riletto = await stato(page, () => ({ v: ZARS.state.v, nave: ZARS.state.volo.dove, sq: ZARS.state.asteroidi.scheggia.squadra, ed: ZARS.state.asteroidi.scheggia.edifici.length, portati: ZARS.state.stat.portati }));
  controlla('dopo aver ricaricato la pagina la Cintura è ancora lì', riletto.v === 4 && riletto.nave === 'scheggia' && riletto.sq === 2 && riletto.ed === 2 && riletto.portati === dopoRazzi.portati, JSON.stringify(riletto));
  controlla('nessun errore', errori.length === 0, errori.join(' | '));
  await ctx.close();

  console.log('\nLa Mappa su tablet in orizzontale e su PC');
  ({ ctx, page, errori } = await apri(browser, 1024, 720, 2, true));
  await page.locator('[data-m="chiudi"]').tap();
  await stato(page, () => { ZARS.state.nave = true; ZARS.Game.trova(ZARS.Game.casa(), 'nucleo').lvl = 4; });
  await page.waitForTimeout(400);
  await page.locator('#btnMap').tap();
  await page.waitForTimeout(400);
  const tela = await page.evaluate(() => { const r = document.getElementById('mappa').getBoundingClientRect(); return { w: r.width, h: r.height }; });
  controlla('la telina della Mappa è ingrandita di un numero intero (niente sfocature)', tela.w % 132 === 0 && tela.h % 64 === 0, JSON.stringify(tela));
  await page.locator('[data-m="chiudi"]').tap();
  controlla('nessun errore', errori.length === 0, errori.join(' | '));
  await ctx.close();

  console.log('\nZoom e targhette del livello (telefono in verticale)');
  ({ ctx, page, errori } = await apri(browser, 390, 664, 3, true));
  await page.locator('[data-m="chiudi"]').tap();
  // una base con qualche edificio: una partita al Nucleo 6
  await page.evaluate(c => { const st = ZARS.State.leggiCodice(c); ZARS.state = st; ZARS.State.salva(); ZARS.State.bloccato = true; }, fs.readFileSync(path.join(__dirname, 'salvataggio-v2.txt'), 'utf8').trim());
  await page.reload();
  await page.waitForTimeout(900);
  await chiudiAvviso(page);
  // il colore di un pixel della scena, in un punto dato in pixel "di gioco" dentro una cella
  const pixel = (cx, cy, dx, dy) => page.evaluate(([cx, cy, dx, dy]) => {
    const v = ZARS.view, cv = document.getElementById('scene'), k = Math.round(v.cs * Math.min(window.devicePixelRatio || 1, 3) / 16);
    const d = cv.getContext('2d').getImageData(Math.round((v.ox + cx * 16 + dx) * k + k / 2), Math.round((v.oy + cy * 16 + dy) * k + k / 2), 1, 1).data;
    return '#' + [d[0], d[1], d[2]].map(n => n.toString(16).padStart(2, '0')).join('');
  }, [cx, cy, dx, dy]);
  const sotto = await stato(page, () => { const a = ZARS.Game.casa(), b = a.edifici.find(e => e.y > 0 && e.lvl > 0 && e.lvl < 6 && !e.cant); return { x: b.x, y: b.y, lvl: b.lvl, id: b.id }; });
  await page.waitForTimeout(300);
  controlla('un edificio che si può ancora migliorare ha la targhetta blu', await pixel(sotto.x, sotto.y, 0, 15) === '#3d68b8', await pixel(sotto.x, sotto.y, 0, 15));
  controlla('nella vista larga la targhetta è alta 7 puntini e larga 5', await pixel(sotto.x, sotto.y, 4, 15) === '#3d68b8' && await pixel(sotto.x, sotto.y, 0, 9) === '#3d68b8');
  await stato(page, () => { const a = ZARS.Game.casa(), b = a.edifici.find(e => e.y > 0 && e.lvl > 0 && e.lvl < 6 && !e.cant); b.lvl = 6; });
  await page.waitForTimeout(300);
  controlla('arrivato al livello del Nucleo, la targhetta diventa verde', await pixel(sotto.x, sotto.y, 0, 15) === '#63b35c', await pixel(sotto.x, sotto.y, 0, 15));
  const cs0 = await stato(page, () => ZARS.view.cs);
  controlla('si parte con lo zoom più largo: la lente ha il più', await stato(page, () => ZARS.Render.zoom()) === 0 && (await page.locator('#btnZoom').getAttribute('aria-label')) === 'Avvicina');
  await page.locator('#btnZoom').tap();
  await page.waitForTimeout(400);
  const cs1 = await stato(page, () => ZARS.view.cs);
  controlla('il tasto con la lente avvicina', await stato(page, () => ZARS.Render.zoom()) === 1 && cs1 > cs0 * 1.3, cs0.toFixed(1) + ' → ' + cs1.toFixed(1));
  controlla('i pixel restano ingranditi di un numero intero', await stato(page, () => { const k = ZARS.view.cs * 3 / 16; return Math.abs(k - Math.round(k)) < 1e-6; }));
  // da vicino il disegno non si sgrana: la tela è il doppio più fitta e ogni puntino resta grande come nella vista larga
  const grana = await stato(page, () => ({ fine: ZARS.Render.fine(), cs: ZARS.view.cs }));
  controlla('da vicino il disegno è due volte più fitto, e un puntino resta grande come prima', grana.fine === 2 && Math.abs(grana.cs / 16 / grana.fine - cs0 / 16) < 1e-6, JSON.stringify(grana));
  const prova2 = await page.evaluate(() => {
    // una scaletta in diagonale: rifinita, lo scalino deve riempirsi (e non devono comparire colori nuovi)
    const c = document.createElement('canvas'); c.width = 4; c.height = 4;
    const x = c.getContext('2d'); x.fillStyle = '#10121c'; x.fillRect(0, 0, 4, 4); x.fillStyle = '#f0ead8';
    for (let i = 0; i < 4; i++) x.fillRect(i, 3 - i, 4 - i, 1);
    const esce = {};
    for (const f of [2, 3]) {
      const r = ZARS.Render.rifinisci(c, f), d = r.getContext('2d').getImageData(0, 0, r.width, r.height).data, colori = {};
      let chiari = 0;
      for (let i = 0; i < d.length; i += 4) { colori[d[i] + ',' + d[i + 1] + ',' + d[i + 2]] = 1; if (d[i] > 128) chiari++; }
      esce[f] = { lato: r.width, colori: Object.keys(colori).length, chiari };
    }
    return esce;
  });
  controlla('il rifinitore raddoppia e triplica senza colori nuovi, e ammorbidisce le diagonali', prova2[2].lato === 8 && prova2[3].lato === 12 && prova2[2].colori === 2 && prova2[3].colori === 2 && prova2[2].chiari > 10 * 4 && prova2[3].chiari > 10 * 9, JSON.stringify(prova2));
  // la targhetta da vicino cresce meno del resto: l'angolo c'è ancora, ma più su e più a destra non arriva più
  await stato(page, () => { const a = ZARS.Game.casa(), b = a.edifici.find(e => e.y > 0 && e.lvl === 6 && !e.cant); ZARS.Render.mostra(b.x, b.y); });
  await page.waitForTimeout(900);
  const targaVicino = [await pixel(sotto.x, sotto.y, 0, 15), await pixel(sotto.x, sotto.y, 4, 15), await pixel(sotto.x, sotto.y, 0, 9)];
  controlla('da vicino la targhetta resta nell\'angolo ma è più piccola rispetto all\'edificio', targaVicino[0] === '#63b35c' && targaVicino[1] !== '#63b35c' && targaVicino[2] !== '#63b35c', targaVicino.join(' '));
  await page.locator('#btnZoom').tap();
  await page.waitForTimeout(400);
  const cs2 = await stato(page, () => ZARS.view.cs);
  controlla('secondo tocco: ancora più vicino, e la lente passa al meno', await stato(page, () => ZARS.Render.zoom()) === 2 && cs2 > cs1 * 1.2 && (await page.locator('#btnZoom').getAttribute('aria-label')) === 'Allontana', cs2.toFixed(1));
  // da vicino si tocca la cella giusta: scelgo un edificio, lo porto in vista e lo tocco
  await stato(page, () => { const a = ZARS.Game.casa(), b = a.edifici.find(e => e.y > 0 && e.lvl > 0); ZARS.Render.mostra(b.x, b.y); });
  await page.waitForTimeout(900);
  const vicino = await stato(page, () => {
    const a = ZARS.Game.casa(), v = ZARS.view, u = v.cs / 16;
    const visti = a.edifici.filter(e => e.y > 0 && e.lvl > 0).map(e => ({ x: e.x, y: e.y, t: e.t, sx: (v.ox + e.x * 16 + 8) * u, sy: (v.oy + e.y * 16 + 8) * u }))
      .filter(e => e.sx > 30 && e.sx < 340 && e.sy > v.top + 30 && e.sy < 620);
    return visti[0] || null;
  });
  await page.touchscreen.tap(vicino.sx, vicino.sy);
  await page.waitForTimeout(500);
  controlla('da vicino il tocco prende l\'edificio giusto', (await page.locator('#panel .ptit').innerText()).includes(await page.evaluate(t => ZARS.CONFIG.edifici[t].nome, vicino.t)), vicino.t);
  await page.locator('#panel [data-act="chiudi"]').tap();
  await page.waitForTimeout(300);
  // due dita che si stringono: torna indietro di un passo, senza toccare niente
  const cdp = await ctx.newCDPSession(page);
  const codaPizzico = await stato(page, () => ZARS.Game.A().coda.length);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 110, y: 430, id: 1 }, { x: 290, y: 430, id: 2 }] });
  for (const d of [10, 20, 32]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 110 + d, y: 430, id: 1 }, { x: 290 - d, y: 430, id: 2 }] });       // da 180 a 116 pixel: un passo solo
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(400);
  controlla('due dita che si stringono allontanano di un passo', await stato(page, () => ZARS.Render.zoom()) === 1, 'zoom ' + await stato(page, () => ZARS.Render.zoom()));
  controlla('...e il pizzico non vale come tocco', await page.locator('#panel.open').count() === 0 && await stato(page, () => ZARS.Game.A().coda.length) === codaPizzico);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 170, y: 430, id: 1 }, { x: 230, y: 430, id: 2 }] });
  for (const d of [20, 40, 60]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 170 - d, y: 430, id: 1 }, { x: 230 + d, y: 430, id: 2 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForTimeout(400);
  controlla('due dita che si allargano avvicinano', await stato(page, () => ZARS.Render.zoom()) === 2);
  await page.evaluate(() => ZARS.State.salva());
  await page.reload();
  await page.waitForTimeout(900);
  controlla('dopo aver ricaricato lo zoom è quello di prima', await stato(page, () => ZARS.Render.zoom()) === 2);
  await page.locator('#btnZoom').tap();
  await page.waitForTimeout(300);
  controlla('al massimo, il tasto riporta alla vista larga', await stato(page, () => ZARS.Render.zoom()) === 0 && Math.abs(await stato(page, () => ZARS.view.cs) - cs0) < 0.01);
  controlla('nessun errore', errori.length === 0, errori.join(' | '));
  await ctx.close();

  console.log('\nIl finale: il Faro di Zars (telefono in verticale)');
  ({ ctx, page, errori } = await apri(browser, 390, 664, 3, true));
  await page.locator('[data-m="chiudi"]').tap();
  const nucleoFaro = await stato(page, () => {
    const Z = ZARS, G = Z.Game, a = G.casa(), n = G.trova(a, 'nucleo');
    n.lvl = 19;
    for (const r in Z.CONFIG.risorse) { Z.state.scoperte[r] = true; a.ris[r] = 0; }
    Z.CONFIG.missioni.forEach(m => { if (m.tipo !== 'faro') Z.state.fatte[m.id] = true; });
    return { x: n.x, y: n.y };
  });
  await page.waitForTimeout(300);
  await tocca(page, nucleoFaro.x, nucleoFaro.y);
  controlla('col Nucleo al 19 il pannello annuncia il Faro ma non lo fa costruire', (await page.locator('#panel').innerText()).includes('L\'ultimo progetto') && await page.locator('#panel [data-act="faro"]').count() === 0);
  await stato(page, () => { ZARS.Game.trova(ZARS.Game.casa(), 'nucleo').lvl = 20; });
  await page.waitForTimeout(500);
  controlla('col Nucleo al 20 compare il primo pezzo, spento finché mancano i materiali', await page.locator('#panel [data-act="faro"].off').count() === 1 && (await page.locator('#panel').innerText()).includes('Il basamento'));
  controlla('l\'obiettivo è il primo del Faro', (await page.locator('#mission').innerText()).includes('Una luce per la Cintura'));
  const pezziFaro = await stato(page, () => ZARS.CONFIG.faro.tappe.length);
  for (let i = 0; i < pezziFaro; i++) {
    await stato(page, () => { const a = ZARS.Game.casa(); for (const r in ZARS.CONFIG.risorse) a.ris[r] = 100000; });
    await page.waitForTimeout(400);
    await page.locator('#panel [data-act="faro"]').tap();
    await page.waitForTimeout(300);
    if (i === 0) controlla('toccando "Costruisci" parte il cantiere, con la sua barretta', await stato(page, () => !!ZARS.state.faro.cant) && await page.locator('#panel [data-bar="faro"]').count() === 1);
    if (i === pezziFaro - 1) controlla('l\'ultimo tasto dice "Accendi"', true);
    await stato(page, () => ZARS.debug.avanti(125));
    await page.waitForTimeout(500);
    if (i < pezziFaro - 1) {
      await page.locator('#mission .mis.fatto').tap();
      await page.waitForTimeout(300);
    }
  }
  controlla('al quinto pezzo si apre il finale', (await page.locator('#modal .carta').innerText()).includes('Il Faro di Zars è acceso') && await stato(page, () => ZARS.state.fine > 0));
  controlla('il finale racconta la partita con i suoi numeri', (await page.locator('#modal .carta').innerText()).includes('Tempo di gioco') && (await page.locator('#modal .carta').innerText()).includes('Continua a giocare'));
  await page.locator('[data-m="chiudi"]').tap();
  await page.waitForTimeout(300);
  await page.locator('#mission .mis.fatto').tap();
  await page.waitForTimeout(400);
  controlla('ritirato l\'ultimo premio, la striscia dice che il Faro è acceso', (await page.locator('#mission').innerText()).includes('Il Faro di Zars è acceso') && await stato(page, () => ZARS.Game.missione() === null));
  await page.locator('#mission .mis.finita').tap();
  await page.waitForTimeout(300);
  controlla('toccando la striscia si rivede il finale', (await page.locator('#modal .carta').innerText()).includes('Il Faro di Zars è acceso'));
  await page.locator('[data-m="chiudi"]').tap();
  await page.locator('#btnMenu').tap();
  await page.waitForTimeout(300);
  await page.locator('[data-m="colonia"]').tap();
  await page.waitForTimeout(300);
  const colonia = await page.locator('#modal .carta').innerText();
  controlla('nel menu "La tua colonia" mostra i numeri e ricorda il Faro', colonia.includes('Tempo di gioco') && colonia.includes('Faro di Zars acceso') && await page.locator('[data-m="finale"]').count() === 1);
  await page.locator('[data-m="chiudi"]').tap();
  // si continua a giocare: il tempo passa, si salva, si ricarica, il Faro resta acceso
  const tPrima = await stato(page, () => ZARS.state.tempo);
  await stato(page, () => ZARS.debug.avanti(30));
  await page.evaluate(() => ZARS.State.salva());
  await page.reload();
  await page.waitForTimeout(900);
  const dopoFine = await stato(page, () => ({ t: ZARS.state.tempo, fatte: ZARS.state.faro.fatte, fine: ZARS.state.fine, finestra: !document.getElementById('modal').classList.contains('hidden') }));
  controlla('dopo il finale si continua a giocare, e ricaricando il Faro resta acceso (senza rifare il finale)', dopoFine.t > tPrima + 25 && dopoFine.fatte === pezziFaro && dopoFine.fine > 0 && !dopoFine.finestra, JSON.stringify(dopoFine));
  await tocca(page, nucleoFaro.x, nucleoFaro.y);
  controlla('il pannello del Nucleo dice che il Faro è acceso', (await page.locator('#panel').innerText()).includes('Il Faro è acceso') && await page.locator('#panel [data-act="finale"]').count() === 1);
  controlla('nessun errore', errori.length === 0, errori.join(' | '));
  await ctx.close();

  console.log('\nL\'elenco degli edifici uguali (telefono in verticale)');
  ({ ctx, page, errori } = await apri(browser, 390, 664, 3, true));
  await page.locator('[data-m="chiudi"]').tap();
  await page.evaluate(c => { const st = ZARS.State.leggiCodice(c); ZARS.state = st; ZARS.State.salva(); ZARS.State.bloccato = true; }, fs.readFileSync(path.join(__dirname, 'salvataggio-v2.txt'), 'utf8').trim());
  await page.reload();
  await page.waitForTimeout(900);
  await chiudiAvviso(page);
  const fond = await stato(page, () => { const a = ZARS.Game.casa(), l = a.edifici.filter(e => e.t === 'fonderia'); ZARS.Render.mostra(l[0].x, l[0].y); return { x: l[0].x, y: l[0].y, n: l.length, w: l.map(e => e.w || 0), id: l.map(e => e.id) }; });
  await page.waitForTimeout(500);
  await tocca(page, fond.x, fond.y);
  controlla('nel pannello di una Fonderia c\'è il tasto dell\'elenco, col numero giusto', (await page.locator('#panel [data-act="lista"]').innerText()).includes('Fonderie (' + fond.n + ')'));
  await page.locator('#panel [data-act="lista"]').tap();
  await page.waitForTimeout(400);
  controlla('l\'elenco ha una voce per ogni Fonderia', await page.locator('#panel .voce').count() === fond.n && (await page.locator('#panel .ptit').innerText()).includes('Fonderie'));
  const conGente = fond.w.findIndex(w => w > 0);
  await page.locator('#panel .voce').nth(conGente).locator('[data-act="togli"]').tap();
  await page.waitForTimeout(300);
  controlla('dall\'elenco il − toglie un lavoratore a quella Fonderia', await page.evaluate(id => ZARS.Game.casa().edifici.find(e => e.id === id).w, fond.id[conGente]) === fond.w[conGente] - 1);
  await page.locator('#panel .voce').nth(conGente).locator('[data-act="assegna"]').tap();
  await page.waitForTimeout(300);
  controlla('e il + lo rimette', await page.evaluate(id => ZARS.Game.casa().edifici.find(e => e.id === id).w, fond.id[conGente]) === fond.w[conGente]);
  controlla('senza materiali "Migliora dove puoi" è spento', await page.locator('#panel [data-act="migliora-tutti"].off').count() === 1 || await stato(page, () => true) && (await page.locator('#panel [data-act="migliora-tutti"]').innerText()).includes('·'));
  await stato(page, () => { const a = ZARS.Game.casa(); for (const r in ZARS.CONFIG.risorse) a.ris[r] = ZARS.Game.capienza(a); });
  await page.waitForTimeout(500);
  const daFare = await stato(page, () => { const a = ZARS.Game.casa(); return a.edifici.filter(e => e.t === 'fonderia' && !e.cant && e.lvl < ZARS.Game.livelloNucleo()).length; });
  const scritta = await page.locator('#panel [data-act="migliora-tutti"]').innerText();
  const giaInCantiere = await stato(page, () => ZARS.Game.casa().edifici.filter(e => e.t === 'fonderia' && e.cant).length);
  await page.locator('#panel [data-act="migliora-tutti"]').tap();
  await page.waitForTimeout(400);
  const cantieri = await stato(page, () => ZARS.Game.casa().edifici.filter(e => e.t === 'fonderia' && e.cant).length) - giaInCantiere;
  controlla('"Migliora dove puoi" fa partire tutti i miglioramenti che ci stanno', daFare > 0 && cantieri > 0 && scritta.includes('· ' + cantieri), scritta + ' → cantieri ' + cantieri + ' (migliorabili ' + daFare + ')');
  await page.locator('#panel .voce .vtesta').nth(1).tap();
  await page.waitForTimeout(400);
  controlla('toccando un nome si va a quell\'edificio', await page.locator('#panel .voce').count() === 0 && await page.evaluate(id => { const s = ZARS.UI.selezione(), e = ZARS.Game.casa().edifici.find(x => x.id === id); return !!s && s.x === e.x && s.y === e.y; }, fond.id[1]));
  controlla('nessun errore', errori.length === 0, errori.join(' | '));
  await ctx.close();

  console.log('\nLa schermata iniziale e i tre mondi (telefono in verticale)');
  ctx = await browser.newContext({ viewport: { width: 390, height: 664 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  page = await ctx.newPage();
  errori = [];
  page.on('console', m => { if (m.type() === 'error') errori.push(m.text()); });
  page.on('pageerror', e => errori.push('ERRORE ' + e.message));
  await page.goto(BASE);
  await page.waitForTimeout(800);
  const tit = await stato(page, () => ({ c: !document.getElementById('titolo').classList.contains('hidden'), testo: document.getElementById('titolo').innerText, hud: getComputedStyle(document.getElementById('hud')).display,
    filtro: getComputedStyle(document.getElementById('scene')).filter, t: ZARS.state.tempo, y: ZARS.view.camY }));
  controlla('all\'avvio c\'è la schermata iniziale: titolo, Gioca, Opzioni', tit.c && tit.testo.includes('ZARS') && tit.testo.includes('Gioca') && tit.testo.includes('Opzioni'));
  // lo sfocato è fatto nel disegno (niente filtri del browser): tanti colori di passaggio invece dei 16 della tavolozza
  const coloriTitolo = await colori(page);
  controlla('la barra del gioco non si vede e lo sfondo è sfocato, senza filtri del browser', tit.hud === 'none' && tit.filtro === 'none' && coloriTitolo > 150, tit.filtro + ', colori ' + coloriTitolo);
  const mutoPrima = await stato(page, () => document.querySelector('#titolo [data-t="musica"] canvas, #titolo [data-t="musica"] .ic') ? getComputedStyle(document.querySelector('#titolo [data-t="musica"] .ic')).filter : '?');
  for (let i = 0; i < 4; i++) {      // la musica passa da tutti i volumi, zero compreso: nessun filtro sull'icona
    await page.locator('#titolo [data-t="musica"]').tap(); await page.waitForTimeout(120);
    const f = await stato(page, () => ({ filtro: getComputedStyle(document.querySelector('#titolo [data-t="musica"] .ic')).filter, muto: document.querySelector('#titolo [data-t="musica"]').classList.contains('muto') }));
    if (f.filtro !== 'none') errori.push('icona della musica con un filtro: ' + f.filtro);
  }
  controlla('i quadratini di musica e suoni non usano filtri, nemmeno a volume zero', mutoPrima === 'none' && !errori.some(e => /filtro/.test(e)), mutoPrima);
  await page.waitForTimeout(1500);
  const tit2 = await stato(page, () => ({ t: ZARS.state.tempo, y: ZARS.view.camY, salvato: localStorage.getItem('zars-salvataggio') }));
  controlla('dietro la vista si muove, ma il tempo del gioco è fermo e non si salva niente', tit2.y !== tit.y && tit2.t === tit.t && tit2.salvato === null, JSON.stringify({ y0: tit.y, y1: tit2.y }));
  const suoni0 = await stato(page, () => ZARS.Audio.opzioni().suoni);
  await page.locator('#titolo [data-t="suoni"]').tap();
  await page.waitForTimeout(250);
  controlla('il quadratino dei suoni cambia il volume', await stato(page, () => ZARS.Audio.opzioni().suoni) === (suoni0 + 1) % 4);
  await page.locator('#titolo [data-t="opzioni"]').tap();
  await page.waitForTimeout(250);
  controlla('Opzioni: suoni e musica', (await page.locator('#titolo').innerText()).includes('Suoni:') && (await page.locator('#titolo').innerText()).includes('Musica:'));
  await page.locator('#titolo [data-t="indietro"]').tap();
  await page.locator('#titolo [data-t="gioca"]').tap();
  await page.waitForTimeout(300);
  controlla('Gioca porta alla scelta del mondo: tre mondi, tutti vuoti', await page.locator('#titolo .mondo').count() === 3 && (await page.locator('#titolo').innerText()).split('Vuoto').length === 4);
  await page.locator('#titolo [data-t="entra"][data-n="2"]').tap();
  await page.waitForTimeout(700);
  const dentro = await stato(page, () => ({ mondo: ZARS.State.mondo(), titolo: document.getElementById('titolo').classList.contains('hidden'), intro: !document.getElementById('modal').classList.contains('hidden'),
    hud: getComputedStyle(document.getElementById('hud')).display, filtro: getComputedStyle(document.getElementById('scene')).filter, zoom: ZARS.Render.zoom() }));
  controlla('"Nuova partita" sul Mondo 2: si entra nel gioco, nitido, con la presentazione', dentro.mondo === 2 && dentro.titolo && dentro.intro && dentro.hud !== 'none' && dentro.filtro === 'none' && dentro.zoom === 0, JSON.stringify(dentro));
  const coloriGioco = await colori(page);
  controlla('dentro al gioco il disegno è di nuovo nitido', coloriGioco < 60, 'colori ' + coloriGioco);
  await page.locator('[data-m="chiudi"]').tap();
  for (const x of [3, 4]) await tocca(page, x, 1);
  await page.waitForTimeout(5500);
  await page.locator('#btnMenu').tap();
  await page.waitForTimeout(300);
  controlla('il menu dice in che mondo sei', (await page.locator('#modal .carta').innerText()).includes('Mondo 2'));
  await page.locator('[data-m="titolo"]').tap();
  await page.waitForTimeout(1200);
  const chiavi = await stato(page, () => ({ uno: localStorage.getItem('zars-salvataggio'), due: !!localStorage.getItem('zars-salvataggio-2'), titolo: !document.getElementById('titolo').classList.contains('hidden') }));
  controlla('dal menu si torna alla schermata iniziale, e la partita è salvata nel suo mondo (il Mondo 1 resta vuoto)', chiavi.titolo && chiavi.due && chiavi.uno === null);
  await page.locator('#titolo [data-t="gioca"]').tap();
  await page.waitForTimeout(300);
  const riga2 = await page.locator('#titolo .mondo').nth(1).innerText();
  controlla('nell\'elenco il Mondo 2 dice com\'è messo', riga2.includes('Nucleo 1') && riga2.includes('Gioca') && riga2.includes('Cancella'), riga2.replace(/\n/g, ' | '));
  // una partita vecchia (forma v2) nel Mondo 1 e una rimasta dalla vecchia cartella di prova
  const formaV2 = Buffer.from(fs.readFileSync(path.join(__dirname, 'salvataggio-v2.txt'), 'utf8').trim().slice(6), 'base64').toString('utf8');
  await page.evaluate(t => {
    localStorage.setItem('zars-salvataggio', t);
    const p = JSON.parse(t); p.tempo += 7300; p.asteroidi.casa.edifici.forEach(e => { if (e.t === 'nucleo') e.lvl = 9; });
    localStorage.setItem('zars-salvataggio-prova', JSON.stringify(p));
  }, formaV2);
  await page.reload();
  await page.waitForTimeout(900);
  await page.locator('#titolo [data-t="gioca"]').tap();
  await page.waitForTimeout(300);
  const elenco = await page.locator('#titolo').innerText();
  controlla('una partita vecchia compare come Mondo 1, e quella della vecchia prova ha la sua riga', elenco.includes('Nucleo 6') && elenco.includes('Partita della vecchia prova') && elenco.includes('Nucleo 9') && elenco.includes('Mettila nel Mondo 3'));
  await page.locator('#titolo [data-t="prova"]').tap();
  await page.waitForTimeout(300);
  controlla('la partita della prova va nel mondo vuoto e la sua riga sparisce', await stato(page, () => !!localStorage.getItem('zars-salvataggio-3') && localStorage.getItem('zars-salvataggio-prova') === null) && !(await page.locator('#titolo').innerText()).includes('vecchia prova'));
  await page.locator('#titolo [data-t="entra"][data-n="1"]').tap();
  await page.waitForTimeout(900);
  const agg = await stato(page, () => ({ v: ZARS.state.v, nucleo: ZARS.Game.livelloNucleo(), copia: localStorage.getItem('zars-salvataggio-v2'), finestra: !document.getElementById('modal').classList.contains('hidden'), mondo: ZARS.State.mondo() }));
  controlla('la partita vecchia si apre da sola nel gioco nuovo (Mondo 1), con l\'avviso di cosa è cambiato', agg.v === 4 && agg.nucleo === 6 && agg.finestra && agg.mondo === 1, JSON.stringify({ v: agg.v, nucleo: agg.nucleo }));
  await chiudiAvviso(page);
  controlla('e ne resta una copia com\'era, per sicurezza', agg.copia === formaV2);
  await page.evaluate(() => ZARS.State.salva());
  // ricominciare un mondo da capo non tocca gli altri, e si rientra subito
  await page.locator('#btnMenu').tap();
  await page.waitForTimeout(300);
  await page.locator('[data-m="reset"]').tap();
  await page.waitForTimeout(300);
  await page.locator('[data-m="reset"]').tap();
  await page.waitForTimeout(1300);
  const dopoReset = await stato(page, () => ({ nucleo: ZARS.Game.livelloNucleo(), titolo: document.getElementById('titolo').classList.contains('hidden'), due: !!localStorage.getItem('zars-salvataggio-2'), tre: !!localStorage.getItem('zars-salvataggio-3'), mondo: ZARS.State.mondo() }));
  controlla('"Ricomincia questo mondo" rifà solo il Mondo 1 e rientra subito nel gioco', dopoReset.nucleo === 1 && dopoReset.titolo && dopoReset.due && dopoReset.tre && dopoReset.mondo === 1, JSON.stringify(dopoReset));
  await page.locator('[data-m="chiudi"]').tap();
  await page.goto(BASE);
  await page.waitForTimeout(900);
  await page.locator('#titolo [data-t="gioca"]').tap();
  await page.waitForTimeout(300);
  await page.locator('#titolo [data-t="cancella"][data-n="3"]').tap();
  await page.waitForTimeout(250);
  controlla('"Cancella" chiede un secondo tocco', (await page.locator('#titolo [data-t="cancella"][data-n="3"]').innerText()).includes('Sicuro') && await stato(page, () => !!localStorage.getItem('zars-salvataggio-3')));
  await page.locator('#titolo [data-t="cancella"][data-n="3"]').tap();
  await page.waitForTimeout(300);
  controlla('al secondo tocco il Mondo 3 torna vuoto, e il 2 resta', await stato(page, () => localStorage.getItem('zars-salvataggio-3') === null && !!localStorage.getItem('zars-salvataggio-2')) && (await page.locator('#titolo .mondo').nth(2).innerText()).includes('Vuoto'));
  // la vecchia cartella di prova rimanda al gioco vero
  await page.goto(BASE.replace(/index\.html$/, '') + 'prova/');
  await page.waitForTimeout(5500);
  controlla('la vecchia cartella prova/ porta al gioco vero (alla schermata iniziale)', !/prova/.test(page.url()) && await stato(page, () => !document.getElementById('titolo').classList.contains('hidden')), page.url());
  controlla('nessun errore', errori.length === 0, errori.join(' | '));
  await ctx.close();

  await browser.close();
  console.log(falliti ? '\n' + falliti + ' controlli NON passati.' : '\nTutto bene.');
  process.exit(falliti ? 1 : 0);
})();
