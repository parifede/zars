/* ZARS — piccoli attrezzi usati da tutti gli altri file */
(function (Z) {
  'use strict';

  /* --- eventi: un file "grida" una cosa, un altro la ascolta --- */
  var ascolti = {};
  Z.on = function (ev, fn) { (ascolti[ev] = ascolti[ev] || []).push(fn); };
  Z.emit = function (ev, dati) {
    var l = ascolti[ev];
    if (l) for (var i = 0; i < l.length; i++) l[i](dati || {});
  };

  /* --- numeri a caso ma ripetibili (stesso seme = stessa sequenza) --- */
  Z.rng = function (seme) {
    var a = seme >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* --- un numero fisso tra 0 e 1 per ogni coppia (x, y) --- */
  Z.hash = function (x, y, s) {
    var h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s | 0) + 1, 974634777)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };

  Z.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
  Z.lerp = function (a, b, t) { return a + (b - a) * t; };
  Z.clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  /* 3.0 -> "3", 2.2 -> "2,2" */
  Z.num = function (n) {
    var r = Math.round(n * 10) / 10;
    return (r === Math.round(r) ? String(Math.round(r)) : r.toFixed(1)).replace('.', ',');
  };

  /* numeri grandi in poco spazio: 950 -> "950", 12400 -> "12,4k" */
  Z.corto = function (n) {
    n = Math.floor(n);
    if (n < 10000) return String(n);
    if (n < 1000000) return Z.num(Math.floor(n / 100) / 10) + 'k';
    return Z.num(Math.floor(n / 100000) / 10) + 'M';
  };

})(window.ZARS = window.ZARS || {});
