/**
 * Contrôleur de Caméra Radar 2D
 * Gère le zoom interactif à la molette (centré sur le curseur), le pan/glisser et le centrage cinématique.
 */

import { MAP_BOUNDS, geoToWorld } from '../geo/projection.js';

export class Camera {
  constructor(canvas) {
    this.canvas = canvas;

    // Position dans l'espace monde
    this.x = MAP_BOUNDS.WORLD_WIDTH / 2;
    this.y = MAP_BOUNDS.WORLD_HEIGHT / 2;
    this.zoom = 1.0;

    // Cibles pour l'interpolation fluide (Lerp)
    this.targetX = this.x;
    this.targetY = this.y;
    this.targetZoom = this.zoom;

    // Limites de zoom
    this.minZoom = 0.55;
    this.maxZoom = 4.8;

    // État d'interaction
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.isPinching = false;
    this.initialPinchDistance = 0;

    this.bindEvents();
  }

  /**
   * Associe les écouteurs de souris et tactiles au Canvas
   */
  bindEvents() {
    const canvas = this.canvas;

    // Zoom à la molette centré sur la position de la souris
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      // Facteur de zoom fluide
      const zoomFactor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      this.zoomAtScreenPoint(mouseX, mouseY, zoomFactor);
    }, { passive: false });

    // Clic & Glisser (Pan)
    canvas.addEventListener('mousedown', (e) => {
      // Ignorer clic droit ou interactions spécifiques si nécessaire
      if (e.button !== 0 && e.button !== 1) return;
      this.isDragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      canvas.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastMouseX;
      const dy = e.clientY - this.lastMouseY;

      this.pan(-dx, -dy);

      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
    });

    window.addEventListener('mouseup', () => {
      if (this.isDragging) {
        this.isDragging = false;
        canvas.style.cursor = 'crosshair';
      }
    });

    // Support tactile (Pinch-to-zoom & Pan)
    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.isDragging = true;
        this.lastMouseX = e.touches[0].clientX;
        this.lastMouseY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        this.isDragging = false;
        this.isPinching = true;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        this.initialPinchDistance = Math.hypot(dx, dy);
      }
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      if (this.isDragging && e.touches.length === 1) {
        const dx = e.touches[0].clientX - this.lastMouseX;
        const dy = e.touches[0].clientY - this.lastMouseY;
        this.pan(-dx, -dy);
        this.lastMouseX = e.touches[0].clientX;
        this.lastMouseY = e.touches[0].clientY;
      } else if (this.isPinching && e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        if (this.initialPinchDistance > 0) {
          const factor = dist / this.initialPinchDistance;
          const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
          const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
          this.zoomAtScreenPoint(midX, midY, factor);
          this.initialPinchDistance = dist;
        }
      }
    }, { passive: true });

    canvas.addEventListener('touchend', () => {
      this.isDragging = false;
      this.isPinching = false;
    });
  }

  /**
   * Effectue un zoom centré sur un point écran (sx, sy)
   */
  zoomAtScreenPoint(sx, sy, factor) {
    const rect = this.canvas.getBoundingClientRect();
    const screenW = rect.width;
    const screenH = rect.height;

    const oldZoom = this.zoom;
    const newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, oldZoom * factor));

    if (newZoom === oldZoom) return;

    // Coordonnées monde exactement sous le curseur
    const worldX = (sx - screenW / 2) / oldZoom + this.x;
    const worldY = (sy - screenH / 2) / oldZoom + this.y;

    // Nouvelle position de la caméra pour maintenir le point monde sous le curseur
    this.x = worldX - (sx - screenW / 2) / newZoom;
    this.y = worldY - (sy - screenH / 2) / newZoom;
    this.zoom = newZoom;

    this.targetX = this.x;
    this.targetY = this.y;
    this.targetZoom = this.zoom;

    this.clampBounds();
  }

  /**
   * Déplace la caméra de deltaX / deltaY pixels écran
   */
  pan(deltaScreenX, deltaScreenY) {
    this.x += deltaScreenX / this.zoom;
    this.y += deltaScreenY / this.zoom;
    this.targetX = this.x;
    this.targetY = this.y;
    this.clampBounds();
  }

  /**
   * Centre et zoom en douceur sur des coordonnées géographiques réelles (lat, lon)
   */
  focusOnGeo(lat, lon, targetZoom = 1.8) {
    const world = geoToWorld(lat, lon);
    this.targetX = world.x;
    this.targetY = world.y;
    this.targetZoom = Math.max(this.minZoom, Math.min(this.maxZoom, targetZoom));
  }

  /**
   * Met à jour la position de la caméra avec lissage fluide (Lerp)
   */
  update() {
    const lerpSpeed = 0.12;
    this.x += (this.targetX - this.x) * lerpSpeed;
    this.y += (this.targetY - this.y) * lerpSpeed;
    this.zoom += (this.targetZoom - this.zoom) * lerpSpeed;
    this.clampBounds();
  }

  /**
   * Contraint la caméra pour ne pas sortir excessivement des limites de la carte
   */
  clampBounds() {
    const marginX = (MAP_BOUNDS.WORLD_WIDTH / 2) / this.zoom;
    const marginY = (MAP_BOUNDS.WORLD_HEIGHT / 2) / this.zoom;

    this.x = Math.max(-marginX, Math.min(MAP_BOUNDS.WORLD_WIDTH + marginX, this.x));
    this.y = Math.max(0, Math.min(MAP_BOUNDS.WORLD_HEIGHT, this.y));
  }

  /**
   * Raccourcis de zoom programmatiques (+ / -)
   */
  zoomIn() {
    const rect = this.canvas.getBoundingClientRect();
    this.zoomAtScreenPoint(rect.width / 2, rect.height / 2, 1.3);
  }

  zoomOut() {
    const rect = this.canvas.getBoundingClientRect();
    this.zoomAtScreenPoint(rect.width / 2, rect.height / 2, 1 / 1.3);
  }

  resetView() {
    this.targetX = MAP_BOUNDS.WORLD_WIDTH / 2;
    this.targetY = MAP_BOUNDS.WORLD_HEIGHT / 2;
    this.targetZoom = 1.0;
  }
}
