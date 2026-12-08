/* ZARS — le iconcine dei pannelli (risorse, colono, trapano...).
   Sono disegnini 8x8 che stanno in js/sprites.js con il nome "i-...":
   qui diventano immagini da mettere nell'interfaccia.               */
(function (Z) {
  'use strict';

  var I = Z.Icons = {};

  /* L'icona come immagine da usare nei pannelli */
  I.url = function (id) {
    return Z.Sprites.url('i-' + id, 4) || Z.Sprites.url('i-regolite', 4);
  };

})(window.ZARS = window.ZARS || {});
