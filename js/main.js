/* ZARS — avvio del gioco e giro principale (il "cuore" che batte) */
(function (Z) {
  'use strict';

  /* Si entra in un mondo: da qui in poi è il gioco vero (tempo che passa, salvataggi, barra, pannelli). */
  function entra(n) {
    Z.State.scegli(n);
    var caricato = Z.State.carica();
    Z.state = caricato || Z.State.nuovo();
    Z.inTitolo = false;
    Z.Titolo.chiudi();
    Z.Render.vista();
    Z.UI.init(!caricato);
    Z.Render.resize();
  }

  function avvia() {
    /* Si salta la schermata iniziale se l'indirizzo finisce con "?gioca" (comodo per le prove), o se il gioco
       ha appena ricaricato la pagina da dentro una partita (ricomincia da capo, importa un salvataggio).     */
    var subito = /[?&]gioca\b/.test(location.search || '');
    try { if (sessionStorage.getItem('zars-entra')) { sessionStorage.removeItem('zars-entra'); subito = true; } } catch (e) { /* pazienza */ }

    /* Sulla schermata iniziale dietro si vede l'ultimo mondo giocato (o un asteroide nuovo), un po' da vicino. */
    Z.inTitolo = true;
    Z.state = Z.State.carica() || Z.State.nuovo();
    Z.state.qui = 'casa';
    Z.state.zoom = 1;
    Z.Render.init(document.getElementById('scene'));
    Z.Render.resize();
    if (subito) entra(Z.State.mondo());
    else Z.Titolo.apri(entra);

    var ultimo = performance.now();
    var daSalvare = 0;

    function giro(ora) {
      var vero = (ora - ultimo) / 1000;
      ultimo = ora;
      // Se la pagina era ferma (scheda nascosta, telefono bloccato) il tempo NON recupera
      if (vero > 0.25) vero = 0.25;
      if (vero < 0) vero = 0;

      if (!Z.inTitolo && !Z.state.pausa && !document.hidden) {
        var dt = vero * Z.state.velocita;
        while (dt > 0.00001) {
          var passo = Math.min(dt, 0.1);
          Z.Game.tick(passo);
          dt -= passo;
        }
      }
      if (Z.inTitolo) Z.Titolo.passo(vero);       // la vista gira piano dietro al titolo
      Z.Render.draw(vero);
      if (!Z.inTitolo) Z.UI.update(vero);

      daSalvare += vero;
      if (daSalvare >= Z.CONFIG.tempo.autosalvataggio) { daSalvare = 0; Z.State.salva(); }       // (sulla schermata iniziale non salva)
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
