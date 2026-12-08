/* ZARS — LA PALETTE
   I 16 colori del gioco stanno tutti qui, e solo qui.
   La scena (pixel art) e l'interfaccia usano questi e nessun altro.
   Cambiane uno e cambia dappertutto.                                  */
(function (Z) {
  'use strict';

  Z.PAL = {
    notte:    '#10121c',   // lo spazio, i contorni
    ombra:    '#2b2f45',   // grotte, fondo dei pannelli
    ardesia:  '#4c5274',   // roccia profonda, bordi
    grigio:   '#8b93af',   // metallo, testo secondario
    bianco:   '#f0ead8',   // scafi, stelle, testo
    sabbia:   '#d7b98a',   // crosta
    terra:    '#a5774f',   // mantello
    bruno:    '#6e4a3c',   // roccia scura, terriccio
    arancio:  '#e8823a',   // ferro, strisce, tasti
    giallo:   '#f4cf5a',   // luci, premi, selezione
    rosso:    '#d4504a',   // avvisi, lucine
    verde:    '#63b35c',   // piante, "ok"
    turchese: '#3fb9a9',   // rame grezzo
    cielo:    '#8fd6f2',   // ghiaccio, vetro
    blu:      '#3d68b8',   // titanio, ombre del vetro
    viola:    '#9a62e0'    // zarsite
  };

  /* Negli "sprite" (i disegnini a pixel) ogni colore è una lettera:
     0 notte, 1 ombra, 2 ardesia, 3 grigio, 4 bianco, 5 sabbia, 6 terra, 7 bruno,
     8 arancio, 9 giallo, a rosso, b verde, c turchese, d cielo, e blu, f viola
     e il punto "." è trasparente.                                              */
  Z.PAL_ORDINE = ['notte', 'ombra', 'ardesia', 'grigio', 'bianco', 'sabbia', 'terra', 'bruno',
    'arancio', 'giallo', 'rosso', 'verde', 'turchese', 'cielo', 'blu', 'viola'];
  Z.PAL_CODICE = {};
  Z.PAL_ORDINE.forEach(function (nome, i) { Z.PAL_CODICE['0123456789abcdef'.charAt(i)] = Z.PAL[nome]; });

  // i colori diventano anche variabili per il CSS: var(--notte), var(--arancio)...
  if (typeof document !== 'undefined' && document.documentElement) {
    var radice = document.documentElement.style;
    for (var nome in Z.PAL) radice.setProperty('--' + nome, Z.PAL[nome]);
    // il "retino": una scacchiera di pixel scuri per coprire la scena dietro alle finestre
    try {
      var tela = document.createElement('canvas');
      tela.width = tela.height = 2;
      var c = tela.getContext('2d');
      c.fillStyle = Z.PAL.notte;
      c.fillRect(0, 0, 1, 1); c.fillRect(1, 1, 1, 1);
      radice.setProperty('--retino', 'url(' + tela.toDataURL() + ')');
    } catch (e) { /* pazienza: la finestra si vede lo stesso */ }
  }

})(window.ZARS = window.ZARS || {});
