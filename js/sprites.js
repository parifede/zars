/* ZARS — GLI SPRITE: i disegnini in pixel art.
   Ogni sprite è una lista di righe; ogni carattere è un pixel
   (vedi le lettere dei colori in js/palette.js, "." = trasparente).
   Per cambiare un disegno basta cambiare le lettere qui sotto.        */
(function (Z) {
  'use strict';

  var S = Z.Sprites = {};
  var dati = {};      // nome -> righe
  var tele = {};      // nome -> tela pronta
  var urls = {};

  function def(nome, righe) {
    var w = righe[0].length;
    for (var i = 0; i < righe.length; i++) {
      if (righe[i].length !== w) throw new Error('Sprite "' + nome + '": la riga ' + i + ' è lunga ' + righe[i].length + ' invece di ' + w);
    }
    dati[nome] = righe;
  }
  /* una copia di uno sprite con qualche riga diversa (per le animazioni) */
  function varia(nome, da, cambi) {
    var r = dati[da].slice();
    for (var k in cambi) r[+k] = cambi[k];
    def(nome, r);
  }
  /* una copia con i colori scambiati: { 'L': '4', 'M': 'd' ... } */
  function tinta(nome, da, mappa) {
    def(nome, dati[da].map(function (riga) {
      return riga.replace(/./g, function (ch) { return mappa[ch] || ch; });
    }));
  }
  S.def = def;
  S.nomi = function () { return Object.keys(dati); };
  S.righe = function (nome) { return dati[nome]; };

  /* Ritorna lo sprite come piccola tela (1 pixel disegnato = 1 pixel) */
  S.get = function (nome) {
    if (tele[nome]) return tele[nome];
    var righe = dati[nome];
    if (!righe) return null;
    var c = document.createElement('canvas');
    c.width = righe[0].length; c.height = righe.length;
    var x = c.getContext('2d');
    for (var r = 0; r < righe.length; r++) {
      for (var q = 0; q < righe[r].length; q++) {
        var col = Z.PAL_CODICE[righe[r].charAt(q)];
        if (col) { x.fillStyle = col; x.fillRect(q, r, 1, 1); }
      }
    }
    tele[nome] = c;
    return c;
  };

  /* Lo sprite con un bordino scuro intorno (per leggerlo sopra a qualsiasi cosa) */
  var bordati = {};
  S.contorno = function (nome) {
    if (bordati[nome]) return bordati[nome];
    var s = S.get(nome);
    if (!s) return null;
    var c = document.createElement('canvas');
    c.width = s.width + 2; c.height = s.height + 2;
    var x = c.getContext('2d');
    var passi = [[0, 1], [2, 1], [1, 0], [1, 2]];
    for (var i = 0; i < 4; i++) x.drawImage(s, passi[i][0], passi[i][1]);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = Z.PAL.notte; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'source-over';
    x.drawImage(s, 1, 1);
    bordati[nome] = c;
    return c;
  };

  /* Lo sprite ingrandito come immagine per i pannelli (senza sfocare) */
  S.url = function (nome, scala) {
    scala = scala || 4;
    var chiave = nome + '@' + scala;
    if (urls[chiave]) return urls[chiave];
    var s = S.get(nome);
    if (!s) return '';
    var c = document.createElement('canvas');
    c.width = s.width * scala; c.height = s.height * scala;
    var x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(s, 0, 0, c.width, c.height);
    urls[chiave] = c.toDataURL();
    return urls[chiave];
  };

  /* ---------------------------------------------------------------
     BRICIOLA, il robottino (occhi, fiamma e trapano sono a parte)
     --------------------------------------------------------------- */
  def('briciola', [
    '....8.....',
    '....3.....',
    '.00000000.',
    '0444444430',
    '0411111130',
    '0411111130',
    '0411111130',
    '0444444430',
    '0488444330',
    '.00000000.'
  ]);
  def('briciola-fiamma-a', ['.d....d.', '.d....d.', '........']);
  def('briciola-fiamma-b', ['.d....d.', '.4....4.', '.d....d.']);
  def('briciola-punta-a', ['33...', '343..', '.434.', '..343', '...33']);
  def('briciola-punta-b', ['33...', '334..', '.343.', '..433', '...34']);

  /* ---------------------------------------------------------------
     IL NUCLEO: base, anelli della torre, cupolino con l'antenna
     --------------------------------------------------------------- */
  def('nucleo-base', [
    '..000000000000..',
    '.04444444444430.',
    '.04444444444430.',
    '.08888888888880.',
    '.04444444444430.',
    '.04dd4400449930.',
    '.04dd4411449930.',
    '.04444411444430.',
    '.04444411444430.',
    '0033333333333300'
  ]);
  def('nucleo-anello', [
    '...0000000000...',
    '...0444444430...',
    '...0499499430...',
    '...0444444430...'
  ]);
  def('nucleo-anello2', [
    '...0000000000...',
    '...0333333320...',
    '...0344994320...',
    '...0333333320...'
  ]);
  def('nucleo-cima', [
    '.......3........',
    '.......3........',
    '.......3........',
    '.....000000.....',
    '....0d4dddd0....',
    '...0d4dddddd0...',
    '...0dddddddd0...'
  ]);
  def('parabola', [
    '3....',
    '33...',
    '.338.',
    '.33..',
    '..3..',
    '..3..'
  ]);
  def('pannello-sole', [
    '0000000',
    '0ededed',
    '0dedede',
    '0000000'
  ]);

  /* ---------------------------------------------------------------
     EDIFICI DI SUPERFICIE
     --------------------------------------------------------------- */
  // la cupola (le piantine si disegnano sopra, in base alla crescita)
  def('cupola', [
    '................',
    '................',
    '.....000000.....',
    '...00dddddd00...',
    '..0dd111111dd0..',
    '.0d4111111111d0.',
    '.0d4111111111d0.',
    '0d411111111111d0',
    '0d111111111111d0',
    '0d111111111111d0',
    '0d111111111111d0',
    '0d111111111111d0',
    '0d777777777777d0',
    '0333333883333330',
    '0322222222222230',
    '0000000000000000'
  ]);
  // l'hangar: traliccio con la lucina e pista a strisce
  def('hangar', [
    '..b.............',
    '..3.............',
    '.333............',
    '..3.............',
    '.323............',
    '..3.............',
    '.333............',
    '..3.............',
    '.323............',
    '..3.............',
    '.333............',
    '..3.............',
    '.323............',
    '..3.............',
    '9009900990099009',
    '3333333333333333'
  ]);
  varia('hangar-b', 'hangar', { 0: '..1.............' });
  def('navicella', [
    '...44...',
    '..4443..',
    '..4443..',
    '.444443.',
    '.4dd443.',
    '.4dd443.',
    '.444443.',
    '.888888.',
    '.444443.',
    '.444443.',
    '84444438',
    '88422388',
    '8..22..8'
  ]);

  /* ---------------------------------------------------------------
     EDIFICI SOTTERRANEI (stanno dentro una grotta di 16x16)
     --------------------------------------------------------------- */
  // alloggio: letto a castello, lampada, piantina
  def('alloggio', [
    '................',
    '................',
    '.3.......3......',
    '.3.......3..99..',
    '.344eeeee3.9999.',
    '.333333333..33..',
    '.3.......3......',
    '.3.......3......',
    '.3.......3..b...',
    '.344aaaaa3.bbb..',
    '.333333333..b...',
    '.3.......3.888..',
    '.3.......3.888..',
    '.3.......3..8...',
    '2222222222222222',
    '1111111111111111'
  ]);
  // fonderia: fornace panciuta col camino
  def('fonderia', [
    '......0000......',
    '......0220......',
    '......0220......',
    '....00022000....',
    '...0333333330...',
    '..033333333330..',
    '..032222222230..',
    '.03200000000230.',
    '.03201111110230.',
    '.03201171110230.',
    '.03207117170230.',
    '.03200000000230.',
    '.03333333333330.',
    '.03232323232320.',
    '.00000000000000.',
    '................'
  ]);
  varia('fonderia-a', 'fonderia', { 8: '.03209989990230.', 9: '.03208999890230.', 10: '.0320a8998a0230.' });
  varia('fonderia-b', 'fonderia', { 8: '.03208999890230.', 9: '.03209989990230.', 10: '.03208a99a80230.' });
  // magazzino: casse impilate
  def('magazzino', [
    '................',
    '................',
    '................',
    '....0000000.....',
    '....0666660.....',
    '....0688860.....',
    '....0666660.....',
    '....0000000.....',
    '.0000000.000000.',
    '.0666660.0dddd0.',
    '.0655560.0d44d0.',
    '.0666660.0dddd0.',
    '.0655560.0eeee0.',
    '.0000000.000000.',
    '2222222222222222',
    '1111111111111111'
  ]);
  // officina: ingranaggio, braccio e banco da lavoro
  def('officina', [
    '................',
    '....999.........',
    '..9.999.9.......',
    '...99999........',
    '.999.0.999...33.',
    '.999000999..33..',
    '.999.0.999.33...',
    '...99999..33....',
    '..9.999.9.83....',
    '....999..88.....',
    '................',
    '.33333333333333.',
    '.32222222222223.',
    '..3..........3..',
    '2222222222222222',
    '1111111111111111'
  ]);
  varia('officina-b', 'officina', {
    1: '...9.9.9........',
    2: '..9999999.......',
    3: '.999999999......',
    4: '..999.999....33.',
    5: '.9990009999.33..',
    6: '..999.999..33...',
    7: '.999999999.3....',
    8: '..9999999.38....',
    9: '...9.9.9.88.....'
  });
  // trivella: treppiede, motore arancione e punta che gira
  def('trivella', [
    '.....000000.....',
    '.....088880.....',
    '.....089880.....',
    '.....088880.....',
    '....30000003....',
    '....3.4433.3....',
    '...3..4334..3...',
    '...3..3344..3...',
    '..3...3443...3..',
    '..3...4433...3..',
    '.3.....43.....3.',
    '.3.....34.....3.',
    '.3......3.....3.',
    '33............33',
    '................',
    '................'
  ]);
  varia('trivella-b', 'trivella', {
    5: '....3.3344.3....',
    6: '...3..3443..3...',
    7: '...3..4433..3...',
    8: '..3...4334...3..',
    9: '..3...3344...3..',
    10: '.3.....34.....3.',
    11: '.3.....43.....3.'
  });

  /* ---------------------------------------------------------------
     I FILONI (L = chiaro, M = colore, D = scuro: poi si tingono)
     --------------------------------------------------------------- */
  def('filone-cristalli', [
    '................',
    '................',
    '................',
    '................',
    '................',
    '.......L........',
    '......LMD.......',
    '......LMD..L....',
    '..L...LMD.LMD...',
    '.LMD..LMD.LMD...',
    '.LMD.LMMD.LMD.L.',
    '.LMD.LMMDLMMDLMD',
    'LMMDLMMMDLMMDLMD',
    'LMMDLMMMDLMMDLMD',
    '................',
    '................'
  ]);
  def('filone-pepite', [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '......LM........',
    '.....LMMD.......',
    '.....MMDD..LM...',
    '..LM..DD..LMMD..',
    '.LMMD.LM..MMDD..',
    '.MMDDLMMD..DD.LM',
    '..DD.MMDD.LM.LMD',
    '................',
    '................'
  ]);
  var TINTE = {
    ghiaccio:      ['filone-cristalli', { L: '4', M: 'd', D: 'e' }],
    silicio:       ['filone-cristalli', { L: '4', M: '3', D: '2' }],
    zarsite:       ['filone-cristalli', { L: '4', M: 'f', D: '2' }],
    ferroGrezzo:   ['filone-pepite',    { L: '9', M: '8', D: '7' }],
    rameGrezzo:    ['filone-pepite',    { L: 'd', M: 'c', D: '2' }],
    titanioGrezzo: ['filone-pepite',    { L: 'd', M: 'e', D: '1' }]
  };
  for (var ris in TINTE) tinta('filone-' + ris, TINTE[ris][0], TINTE[ris][1]);
  /* i colori dei minerali dentro la roccia: [colore, luce] */
  S.MINERALE = {
    ghiaccio: ['d', '4'], silicio: ['4', '3'], zarsite: ['f', '4'],
    ferroGrezzo: ['8', '9'], rameGrezzo: ['c', 'd'], titanioGrezzo: ['e', 'd']
  };

  /* ---------------------------------------------------------------
     PICCOLE COSE
     --------------------------------------------------------------- */
  def('omino', ['444', '4d4', '444', '.8.']);                   // un colono al lavoro (casco e tuta)
  def('omino-vuoto', ['999', '9.9', '999', '.9.']);             // qui manca un colono
  def('lucchetto', [
    '..000..',
    '.04440.',
    '.04.40.',
    '0000000',
    '0999990',
    '0990990',
    '0999990',
    '0000000'
  ]);
  def('piu', ['..2..', '..2..', '22222', '..2..', '..2..']);
  def('avviso', ['.000.', '0aaa0', '0a4a0', '0a4a0', '0aaa0', '0a4a0', '.000.']);
  def('crepa-1', [
    '................', '................', '................', '................',
    '................', '................', '.......0........', '......00........',
    '.......0........', '.......00.......', '................', '................',
    '................', '................', '................', '................'
  ]);
  def('crepa-2', [
    '................', '................', '................', '........0.......',
    '.......0........', '.......0........', '......00........', '....000.........',
    '.......0........', '.......00.......', '.........0......', '.........0......',
    '................', '................', '................', '................'
  ]);
  def('crepa-3', [
    '................', '.........0......', '........0.......', '........0.......',
    '..0....0........', '...0...0....00..', '....0.00..00....', '....000.00......',
    '.......0........', '......000.......', '.....0...0......', '....0....0......',
    '...0......0.....', '..........0.....', '................', '................'
  ]);
  def('stella', ['.4.', '444', '.4.']);
  def('sole', [
    '..999..',
    '.94449.',
    '9444449',
    '9444449',
    '9444449',
    '.94449.',
    '..999..'
  ]);
  def('sasso1', ['.22.', '2332', '2221', '.11.']);
  def('sasso2', ['.2.', '232', '.1.']);
  def('sasso3', ['..22..', '.2332.', '223222', '222221', '.2211.']);

  /* cifre 3x5 per i numerini che volano nella scena */
  var CIFRE = {
    '0': ['444', '4.4', '4.4', '4.4', '444'],
    '1': ['.4.', '44.', '.4.', '.4.', '444'],
    '2': ['444', '..4', '444', '4..', '444'],
    '3': ['444', '..4', '.44', '..4', '444'],
    '4': ['4.4', '4.4', '444', '..4', '..4'],
    '5': ['444', '4..', '444', '..4', '444'],
    '6': ['444', '4..', '444', '4.4', '444'],
    '7': ['444', '..4', '.4.', '.4.', '.4.'],
    '8': ['444', '4.4', '444', '4.4', '444'],
    '9': ['444', '4.4', '444', '..4', '444'],
    '+': ['...', '.4.', '444', '.4.', '...'],
    '!': ['.4.', '.4.', '.4.', '...', '.4.']
  };
  /* Scrive un numero in pixel (con il bordino scuro). Ritorna la larghezza. */
  S.scrivi = function (ctx, testo, x, y, colore) {
    var i, r, q, g;
    testo = String(testo);
    ctx.fillStyle = Z.PAL.notte;
    for (i = 0; i < testo.length; i++) {
      g = CIFRE[testo.charAt(i)]; if (!g) continue;
      for (r = 0; r < 5; r++) for (q = 0; q < 3; q++) if (g[r].charAt(q) !== '.') ctx.fillRect(x + i * 4 + q - 1, y + r - 1, 3, 3);
    }
    ctx.fillStyle = colore || Z.PAL.bianco;
    for (i = 0; i < testo.length; i++) {
      g = CIFRE[testo.charAt(i)]; if (!g) continue;
      for (r = 0; r < 5; r++) for (q = 0; q < 3; q++) if (g[r].charAt(q) !== '.') ctx.fillRect(x + i * 4 + q, y + r, 1, 1);
    }
    return testo.length * 4 - 1;
  };

  /* ---------------------------------------------------------------
     ICONE 8x8 (risorse, colono, attrezzi)
     --------------------------------------------------------------- */
  def('i-regolite', [
    '........',
    '...55...',
    '..5556..',
    '.555566.',
    '55556666',
    '55566667',
    '.666677.',
    '........'
  ]);
  def('i-ghiaccio', [
    '...dd...',
    '..d44d..',
    '.d4dddd.',
    'dddddddd',
    '.dddded.',
    '..ddee..',
    '...de...',
    '........'
  ]);
  def('i-ferroGrezzo', [
    '..7777..',
    '.778877.',
    '77877777',
    '77778877',
    '78777897',
    '77787777',
    '.777777.',
    '..7777..'
  ]);
  def('i-rameGrezzo', [
    '..2222..',
    '.22cc22.',
    '22c22222',
    '2222cc22',
    '2c222cd2',
    '222c2222',
    '.222222.',
    '..2222..'
  ]);
  def('i-silicio', [
    '...4....',
    '..44...4',
    '..43..44',
    '.443..43',
    '.443.443',
    '4433.433',
    '44334433',
    '........'
  ]);
  def('i-titanioGrezzo', [
    '..3333..',
    '.33ee33.',
    '33e33333',
    '3333ed33',
    '3e333ee3',
    '333e3333',
    '.333333.',
    '..3333..'
  ]);
  def('i-zarsite', [
    '...ff...',
    '..f4ff..',
    '.f4ffff.',
    'ffffffff',
    '.fffff2.',
    '..fff2..',
    '...f2...',
    '........'
  ]);
  def('i-ferro', [
    '........',
    '........',
    '..44444.',
    '.4444443',
    '33333332',
    '33333322',
    '.222222.',
    '........'
  ]);
  def('i-rame', [
    '........',
    '........',
    '..99999.',
    '.9999998',
    '88888887',
    '88888877',
    '.777777.',
    '........'
  ]);
  def('i-acciaio', [
    '........',
    '........',
    '..33333.',
    '.3333332',
    '22222221',
    '22222211',
    '.111111.',
    '........'
  ]);
  def('i-titanio', [
    '........',
    '........',
    '..44444.',
    '.444444d',
    'ddddddde',
    'ddddddee',
    '.eeeeee.',
    '........'
  ]);
  def('i-vetro', [
    '........',
    '.dddddd.',
    '.dee4ed.',
    '.de4eed.',
    '.d4eeed.',
    '.deeeed.',
    '.dddddd.',
    '........'
  ]);
  def('i-componenti', [
    '...99...',
    '.9.99.9.',
    '..9999..',
    '999..999',
    '999..999',
    '..9999..',
    '.9.99.9.',
    '...99...'
  ]);
  def('i-circuiti', [
    '.3.3.3..',
    '3bbbbbb.',
    '.b0000b3',
    '3b0990b.',
    '.b0990b3',
    '3b0000b.',
    '.bbbbbb3',
    '..3.3.3.'
  ]);
  def('i-cibo', [
    '....bb..',
    '...b....',
    '.aa.aa..',
    'aaaaaaa.',
    'a4aaaaa.',
    'aaaaaaa.',
    '.aaaaa..',
    '..a.a...'
  ]);
  def('i-dati', [
    '..444...',
    '...4....',
    '...4....',
    '..4d4...',
    '.4ddd4..',
    '4ddddd4.',
    '4d4ddd4.',
    '.44444..'
  ]);
  def('i-colono', [
    '..3333..',
    '.344443.',
    '34111143',
    '341d1143',
    '34111143',
    '.344443.',
    '..3883..',
    '........'
  ]);
  def('i-robot', [
    '...8....',
    '..3333..',
    '.344443.',
    '.3d44d3.',
    '.344443.',
    '.333333.',
    '..3..3..',
    '........'
  ]);
  def('i-trapano', [
    '88......',
    '888.....',
    '.8833...',
    '..3343..',
    '...3433.',
    '....333.',
    '.....33.',
    '......3.'
  ]);

})(window.ZARS = window.ZARS || {});
