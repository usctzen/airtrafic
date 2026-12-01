/**
 * AIR TRAFIC (Fernand Nathan, 1974)
 * Contrôleur de caméra 2D avec contraintes de bords (clampBounds), zoom sur pointeur
 * et gestion unifiée souris / pavé tactile / écran tactile (PointerEvents + pinch-to-zoom).
 */
(function (root) {
  'use strict';

  const { BOARD_CONFIG } = root.AirTrafic.BoardData;
  const { clamp } = root.AirTrafic.Projection;

  class BoardCamera {
    constructor(interactionElement, callbacks = {}) {
      this.el = interactionElement;
      this.onViewChange = callbacks.onViewChange || (() => {});
      this.onPointerMove = callbacks.onPointerMove || (() => {});
      this.onPointerLeave = callbacks.onPointerLeave || (() => {});
      this.onDragStateChange = callbacks.onDragStateChange || (() => {});

      this.x = BOARD_CONFIG.WORLD_WIDTH / 2;
      this.y = BOARD_CONFIG.WORLD_HEIGHT * 0.47;
      this.zoom = 1.0;
      this.minZoom = 0.38;
      this.maxZoom = 5.0;

      this.viewportWidth = 1200;
      this.viewportHeight = 800;

      // Suivi multi-pointeurs (souris + tactile pinch)
      this.activePointers = new Map();
      this.isDragging = false;
      this.lastPanX = 0;
      this.lastPanY = 0;
      this.lastPinchDist = 0;

      this.bindEvents();
    }

    setViewportSize(width, height) {
      this.viewportWidth = Math.max(1, width);
      this.viewportHeight = Math.max(1, height);
      this.clampBounds();
    }

    resetView() {
      this.x = BOARD_CONFIG.WORLD_WIDTH / 2;
      this.y = BOARD_CONFIG.WORLD_HEIGHT * 0.47;

      const scaleX = (this.viewportWidth - 64) / BOARD_CONFIG.WORLD_WIDTH;
      const scaleY = (this.viewportHeight - 72) / BOARD_CONFIG.WORLD_HEIGHT;
      this.zoom = clamp(Math.min(scaleX, scaleY, 1.05), this.minZoom, this.maxZoom);

      this.clampBounds();
      this.onViewChange();
    }

    /**
     * Contraint le centre de caméra dans les limites du plateau virtuel afin que
     * la carte ne puisse jamais disparaître hors de l'écran, tout en permettant
     * d'amener n'importe quel coin du plateau au centre à fort zoom.
     */
    clampBounds() {
      this.x = clamp(this.x, 0, BOARD_CONFIG.WORLD_WIDTH);
      this.y = clamp(this.y, 0, BOARD_CONFIG.WORLD_HEIGHT);
    }

    zoomAt(sx, sy, factor) {
      const oldZoom = this.zoom;
      const newZoom = clamp(oldZoom * factor, this.minZoom, this.maxZoom);
      if (Math.abs(newZoom - oldZoom) < 1e-6) return;

      const worldX = (sx - this.viewportWidth / 2) / oldZoom + this.x;
      const worldY = (sy - this.viewportHeight / 2) / oldZoom + this.y;

      this.x = worldX - (sx - this.viewportWidth / 2) / newZoom;
      this.y = worldY - (sy - this.viewportHeight / 2) / newZoom;
      this.zoom = newZoom;

      this.clampBounds();
      this.onViewChange();
    }

    zoomIn() {
      this.zoomAt(this.viewportWidth / 2, this.viewportHeight / 2, 1.3);
    }

    zoomOut() {
      this.zoomAt(this.viewportWidth / 2, this.viewportHeight / 2, 1 / 1.3);
    }

    bindEvents() {
      const el = this.el;

      // Zoom molette / trackpad centré sur le pointeur
      el.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          const rect = el.getBoundingClientRect();
          const sx = e.clientX - rect.left;
          const sy = e.clientY - rect.top;
          const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
          this.zoomAt(sx, sy, factor);
          this.onPointerMove(sx, sy, this.isDragging);
        },
        { passive: false }
      );

      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 1) return;

        el.setPointerCapture(e.pointerId);
        this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

        if (this.activePointers.size === 1) {
          this.isDragging = true;
          this.lastPanX = e.clientX;
          this.lastPanY = e.clientY;
          this.onDragStateChange(true);
        } else if (this.activePointers.size === 2) {
          const pts = Array.from(this.activePointers.values());
          this.lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        }
      });

      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const localX = e.clientX - rect.left;
        const localY = e.clientY - rect.top;

        if (this.activePointers.has(e.pointerId)) {
          this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }

        if (this.activePointers.size === 2) {
          // Pinch-to-zoom à deux doigts
          const pts = Array.from(this.activePointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (this.lastPinchDist > 0 && dist > 0) {
            const midX = (pts[0].x + pts[1].x) / 2 - rect.left;
            const midY = (pts[0].y + pts[1].y) / 2 - rect.top;
            this.zoomAt(midX, midY, dist / this.lastPinchDist);
          }
          this.lastPinchDist = dist;
          return;
        }

        if (this.isDragging && this.activePointers.size === 1) {
          const dx = e.clientX - this.lastPanX;
          const dy = e.clientY - this.lastPanY;
          this.lastPanX = e.clientX;
          this.lastPanY = e.clientY;

          if (dx !== 0 || dy !== 0) {
            this.x -= dx / this.zoom;
            this.y -= dy / this.zoom;
            this.clampBounds();
            this.onViewChange();
          }
        }

        this.onPointerMove(localX, localY, this.isDragging);
      });

      const releasePointer = (e) => {
        if (this.activePointers.has(e.pointerId)) {
          this.activePointers.delete(e.pointerId);
        }
        if (el.hasPointerCapture(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }

        if (this.activePointers.size === 1) {
          const remaining = Array.from(this.activePointers.values())[0];
          this.lastPanX = remaining.x;
          this.lastPanY = remaining.y;
          this.lastPinchDist = 0;
        } else if (this.activePointers.size === 0 && this.isDragging) {
          this.isDragging = false;
          this.lastPinchDist = 0;
          this.onDragStateChange(false);

          const rect = el.getBoundingClientRect();
          const localX = e.clientX - rect.left;
          const localY = e.clientY - rect.top;
          if (localX >= 0 && localX <= rect.width && localY >= 0 && localY <= rect.height) {
            this.onPointerMove(localX, localY, false);
          } else {
            this.onPointerLeave();
          }
        }
      };

      el.addEventListener('pointerup', releasePointer);
      el.addEventListener('pointercancel', releasePointer);

      el.addEventListener('pointerleave', () => {
        if (!this.isDragging) {
          this.onPointerLeave();
        }
      });
    }
  }

  root.AirTrafic = root.AirTrafic || {};
  root.AirTrafic.BoardCamera = BoardCamera;
})(typeof window !== 'undefined' ? window : globalThis);
