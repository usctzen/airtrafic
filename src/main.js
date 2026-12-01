/**
 * AIR TRAFIC (Fernand Nathan, 1974)
 * Point d'entrée de l'application : initialise le double-canvas, la caméra,
 * les contrôles UI et le rafraîchissement automatique à la fin du chargement des polices.
 */
(function (root) {
  'use strict';

  const { BoardCamera, BoardRenderer, Cursors } = root.AirTrafic;

  function initAirTrafic() {
    const boardCanvas = document.getElementById('board-canvas');
    const overlayCanvas = document.getElementById('overlay-canvas');
    if (!boardCanvas || !overlayCanvas) {
      console.error('Canvas #board-canvas ou #overlay-canvas introuvable.');
      return;
    }

    overlayCanvas.style.cursor = Cursors.PLANE;

    let renderer = null;

    const camera = new BoardCamera(overlayCanvas, {
      onViewChange: () => {
        if (renderer) renderer.invalidateAll();
      },
      onPointerMove: (x, y, isDragging) => {
        if (renderer) renderer.handlePointerMove(x, y, isDragging);
      },
      onPointerLeave: () => {
        if (renderer) renderer.handlePointerLeave();
      },
      onDragStateChange: (isDragging) => {
        if (renderer) renderer.setDragState(isDragging);
      }
    });

    renderer = new BoardRenderer(boardCanvas, overlayCanvas, camera);

    // Taille initiale + cadrage équilibré sur l'ensemble du plateau
    renderer.resize();
    camera.resetView();

    window.addEventListener('resize', () => {
      renderer.resize();
    });

    // Boutons de contrôle caméra
    document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
      camera.zoomIn();
    });

    document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
      camera.zoomOut();
    });

    document.getElementById('btn-reset')?.addEventListener('click', () => {
      camera.resetView();
    });

    // Comme le rendu est à la demande (0% CPU au repos), on déclenche un redessin unique
    // dès que les polices web (Share Tech Mono / Rajdhani) sont prêtes.
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        renderer.invalidateAll();
      });
    }

    root.AirTrafic.app = { camera, renderer };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAirTrafic);
  } else {
    initAirTrafic();
  }
})(typeof window !== 'undefined' ? window : globalThis);
