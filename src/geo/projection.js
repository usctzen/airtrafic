/**
 * AIR TRAFIC (Fernand Nathan, 1974)
 * Conversions cartographiques (Projection cylindrique de Miller étendue avec marges Pacifique)
 * et fonctions géométriques d'échelle et de distance.
 */
(function (root) {
  'use strict';

  const BoardData =
    (root.AirTrafic && root.AirTrafic.BoardData) ||
    (typeof require === 'function' ? require('../data/board-data.js') : null);

  const { BOARD_CONFIG } = BoardData;

  const LON_SPAN = BOARD_CONFIG.MAX_LON - BOARD_CONFIG.MIN_LON;

  function millerTransform(latDeg) {
    const latRad = (latDeg * Math.PI) / 180;
    return 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * latRad));
  }

  // Pré-calcul unique des bornes Nord / Sud de Miller
  const MAX_MILLER_Y = millerTransform(BOARD_CONFIG.MAX_LAT);
  const MIN_MILLER_Y = millerTransform(BOARD_CONFIG.MIN_LAT);
  const MILLER_SPAN = MAX_MILLER_Y - MIN_MILLER_Y;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /**
   * Normalise une longitude quelconque dans [-180, +180] (passage propre de la ligne de changement de date).
   */
  function normalizeLongitude(lon) {
    const wrapped = ((((lon + 180) % 360) + 360) % 360) - 180;
    return wrapped === -180 && lon > 0 ? 180 : wrapped;
  }

  /**
   * Convertit (lat, lon) en coordonnées monde [0..WORLD_WIDTH, 0..WORLD_HEIGHT].
   * Accepte les longitudes étendues [MIN_LON..MAX_LON] pour les amorces transpacifiques Ouest/Est.
   */
  function geoToWorld(lat, lon) {
    const clampedLon = clamp(lon, BOARD_CONFIG.MIN_LON, BOARD_CONFIG.MAX_LON);
    const wx = ((clampedLon - BOARD_CONFIG.MIN_LON) / LON_SPAN) * BOARD_CONFIG.WORLD_WIDTH;

    const clampedLat = clamp(lat, BOARD_CONFIG.MIN_LAT, BOARD_CONFIG.MAX_LAT);
    const millerY = millerTransform(clampedLat);
    const wy = ((MAX_MILLER_Y - millerY) / MILLER_SPAN) * BOARD_CONFIG.WORLD_HEIGHT;

    return { x: wx, y: wy };
  }

  function worldToScreen(wx, wy, camera, screenW, screenH) {
    return {
      x: (wx - camera.x) * camera.zoom + screenW / 2,
      y: (wy - camera.y) * camera.zoom + screenH / 2
    };
  }

  function screenToWorld(sx, sy, camera, screenW, screenH) {
    return {
      x: (sx - screenW / 2) / camera.zoom + camera.x,
      y: (sy - screenH / 2) / camera.zoom + camera.y
    };
  }

  function geoToScreen(lat, lon, camera, screenW, screenH) {
    const world = geoToWorld(lat, lon);
    return worldToScreen(world.x, world.y, camera, screenW, screenH);
  }

  function screenToGeo(sx, sy, camera, screenW, screenH) {
    const world = screenToWorld(sx, sy, camera, screenW, screenH);
    const rawLon = BOARD_CONFIG.MIN_LON + (world.x / BOARD_CONFIG.WORLD_WIDTH) * LON_SPAN;
    const millerY = MAX_MILLER_Y - (world.y / BOARD_CONFIG.WORLD_HEIGHT) * MILLER_SPAN;
    const latRad = (Math.atan(Math.exp(millerY / 1.25)) - Math.PI / 4) / 0.4;
    const rawLat = (latRad * 180) / Math.PI;

    return {
      lat: clamp(rawLat, -89.99, 89.99),
      lon: normalizeLongitude(rawLon)
    };
  }

  /**
   * Facteur d'échelle visuel borné en fonction du niveau de zoom de la caméra.
   * Allège la densité en vue globale dézoomée et évite des pions disproportionnés à 500%.
   */
  function getVisualScale(zoom) {
    const raw = Math.pow(Math.max(0.1, zoom), BOARD_CONFIG.SCALE_EXPONENT);
    return clamp(raw, BOARD_CONFIG.MIN_VISUAL_SCALE, BOARD_CONFIG.MAX_VISUAL_SCALE);
  }

  /**
   * Distance euclidienne minimale entre le point (px, py) et le segment [(x1, y1), (x2, y2)].
   */
  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / lenSq, 0, 1);
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  const Projection = {
    clamp,
    normalizeLongitude,
    geoToWorld,
    worldToScreen,
    screenToWorld,
    geoToScreen,
    screenToGeo,
    getVisualScale,
    distToSegment
  };

  root.AirTrafic = root.AirTrafic || {};
  root.AirTrafic.Projection = Projection;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Projection;
  }
})(typeof window !== 'undefined' ? window : globalThis);
