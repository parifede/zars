/* ZARS — avvio del gioco e giro principale (il "cuore" che batte) */
(function (Z) {
  'use strict';

  function avvia() {
    var caricato = Z.State.carica();
    Z.state = caricato || Z.State.nuovo();

    Z.Render.init(document.getElementById('scene'));
    Z.UI.init(!caricato);
    Z.Render.resize();

    var ultimo = performance.now();
    var daSalvare = 0;

    function giro(ora) {
      var vero = (ora - ultimo) / 1000;
      ultimo = ora;
      // Se la pagina era ferma (scheda nascosta, telefono bloccato) il tempo NON recupera
      if (vero > 0.25) vero = 0.25;
      if (vero < 0) vero = 0;

      if (!Z.state.pausa && !document.hidden) {
        var dt = vero * Z.state.velocita;
        while (dt > 0.00001) {
          var passo = Math.min(dt, 0.1);
          Z.Game.tick(passo);
          dt -= passo;
        }
      }
      Z.Render.draw(vero);
      Z.UI.update(vero);

      daSalvare += vero;
      if (daSalvare >= Z.CONFIG.tempo.autosalvataggio) { daSalvare = 0; Z.State.salva(); }
      requestAnimationFrame(giro);
    }
    requestAnimationFrame(giro);

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) Z.State.salva();
      else ultimo = performance.now();
    });
    window.addEventListener('pagehide', function () { Z.State.salva(); });

    /* Attrezzi per provare il gioco dalla console del browser:
       ZARS.debug.avanti(60)      -> fa passare 60 secondi di gioco
       ZARS.debug.dai('ferro', 50) -> regala risorse                 */
    Z.debug = {
      avanti: function (secondi) {
        var t = secondi;
        while (t > 0) { var p = Math.min(t, 0.1); Z.Game.tick(p); t -= p; }
      },
      dai: function (ris, n) { Z.Game.prendi(Z.Game.A(), ris, n, { manuale: true }); }
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
  else avvia();

})(window.ZARS = window.ZARS || {});
