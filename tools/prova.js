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
const URL = process.env.ZARS_URL || 'http://localhost:8765/index.html';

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
  controlla('premio ritirato, obiettivo successivo', await stato(page, () => ZARS.state.missione) === 1);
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
  controlla('toccando la striscia si ritira il premio', await stato(page, () => ZARS.state.missione) === 2 && await page.locator('#btnTask.fatto').count() === 0);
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
  const prima = await stato(page, () => ({ s: ZARS.state.stat.scavate, m: ZARS.state.missione, e: ZARS.Game.A().edifici.length }));
  await page.reload();
  await page.waitForTimeout(600);
  const dopo = await stato(page, () => ({ s: ZARS.state.stat.scavate, m: ZARS.state.missione, e: ZARS.Game.A().edifici.length }));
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
  const imp = await stato(page, () => ({ s: ZARS.state.stat.scavate, m: ZARS.state.missione, e: ZARS.Game.A().edifici.length }));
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
  const vecchia = await stato(page, () => ({ v: ZARS.state.v, h: ZARS.Game.A().h, e: ZARS.Game.A().edifici.length, m: ZARS.state.missione, pop: ZARS.Game.A().pop }));
  controlla('si apre, tiene scavi ed edifici, e sotto c\'è la roccia nuova', vecchia.v === 2 && vecchia.h === 17 && vecchia.e === 6 && vecchia.m === 11, JSON.stringify(vecchia));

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
  controlla('la ricerca di Briciola non c\'è più nel Laboratorio', await page.locator('#panel [data-act="ricerca"][data-id="punte"]').count() === 0);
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

  await browser.close();
  console.log(falliti ? '\n' + falliti + ' controlli NON passati.' : '\nTutto bene.');
  process.exit(falliti ? 1 : 0);
})();
