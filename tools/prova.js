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
  await stato(page, () => ZARS.debug.avanti(40));
  await tocca(page, 2, 0);
  controlla('toccando la Cupola si raccoglie il cibo', await stato(page, () => ZARS.Game.A().ris.cibo || 0) > 0);
  // i pannelli non devono uscire dallo schermo
  const largo = await page.evaluate(() => document.documentElement.scrollWidth);
  controlla('niente esce di lato', largo <= 390, '(' + largo + ' px)');

  console.log('\nSalvataggio');
  await page.locator('#btnMenu').tap();
  await page.waitForTimeout(300);
  await page.locator('[data-m="salva"]').tap();
  const prima = await stato(page, () => ({ s: ZARS.state.stat.scavate, m: ZARS.state.missione, e: ZARS.Game.A().edifici.length }));
  await page.reload();
  await page.waitForTimeout(600);
  const dopo = await stato(page, () => ({ s: ZARS.state.stat.scavate, m: ZARS.state.missione, e: ZARS.Game.A().edifici.length }));
  controlla('dopo aver ricaricato la partita è la stessa', JSON.stringify(prima) === JSON.stringify(dopo), JSON.stringify(dopo));
  controlla('e la presentazione non ricompare', !(await page.locator('#modal .carta').isVisible()));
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

  await browser.close();
  console.log(falliti ? '\n' + falliti + ' controlli NON passati.' : '\nTutto bene.');
  process.exit(falliti ? 1 : 0);
})();
