/**
 * Module de projections cartographiques (Equirectangulaire & Miller Cylindrique)
 * Convertit les coordonnées GPS réelles (Latitude, Longitude) en pixels écran interactifs.
 */

export const MAP_BOUNDS = {
  WORLD_WIDTH: 2400,
  WORLD_HEIGHT: 1200,
  MIN_LAT: -80,
  MAX_LAT: 80,
  MIN_LON: -180,
  MAX_LON: 180
};

/**
 * Convertit des coordonnées GPS (lat, lon) en coordonnées spatiales monde (wx, wy)
 * Utilise une projection Miller Cylindrique modifiée pour préserver l'équilibre visuel des pôles.
 */
export function geoToWorld(lat, lon, worldW = MAP_BOUNDS.WORLD_WIDTH, worldH = MAP_BOUNDS.WORLD_HEIGHT) {
  // Normalisation longitude [-180, 180] -> [0, worldW]
  const clampedLon = Math.max(-180, Math.min(180, lon));
  const wx = ((clampedLon + 180) / 360) * worldW;

  // Projection latitude Miller modifiée
  const clampedLat = Math.max(MAP_BOUNDS.MIN_LAT, Math.min(MAP_BOUNDS.MAX_LAT, lat));
  const latRad = (clampedLat * Math.PI) / 180;
  
  // Projection Miller : y = 1.25 * ln(tan(pi/4 + 0.4*lat))
  const millerY = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * latRad));
  const maxMillerY = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * ((MAP_BOUNDS.MAX_LAT * Math.PI) / 180)));
  
  // Normalisation [ -maxMillerY, maxMillerY ] -> [ worldH, 0 ]
  const wy = ((maxMillerY - millerY) / (2 * maxMillerY)) * worldH;

  return { x: wx, y: wy };
}

/**
 * Convertit des coordonnées monde (wx, wy) en coordonnées GPS réelles (lat, lon)
 */
export function worldToGeo(wx, wy, worldW = MAP_BOUNDS.WORLD_WIDTH, worldH = MAP_BOUNDS.WORLD_HEIGHT) {
  const lon = (wx / worldW) * 360 - 180;
  
  const maxMillerY = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * ((MAP_BOUNDS.MAX_LAT * Math.PI) / 180)));
  const millerY = maxMillerY - (wy / worldH) * (2 * maxMillerY);
  
  const latRad = (Math.atan(Math.exp(millerY / 1.25)) - Math.PI / 4) / 0.4;
  const lat = (latRad * 180) / Math.PI;

  return { lat: Math.max(-90, Math.min(90, lat)), lon: Math.max(-180, Math.min(180, lon)) };
}

/**
 * Convertit un point monde (wx, wy) en coordonnées écran (sx, sy) selon la caméra
 */
export function worldToScreen(wx, wy, camera, screenW, screenH) {
  const sx = (wx - camera.x) * camera.zoom + screenW / 2;
  const sy = (wy - camera.y) * camera.zoom + screenH / 2;
  return { x: sx, y: sy };
}

/**
 * Convertit un point écran (sx, sy) en coordonnées monde (wx, wy) selon la caméra
 */
export function screenToWorld(sx, sy, camera, screenW, screenH) {
  const wx = (sx - screenW / 2) / camera.zoom + camera.x;
  const wy = (sy - screenH / 2) / camera.zoom + camera.y;
  return { x: wx, y: wy };
}

/**
 * Raccourci direct : (lat, lon) -> (sx, sy)
 */
export function geoToScreen(lat, lon, camera, screenW, screenH) {
  const world = geoToWorld(lat, lon);
  return worldToScreen(world.x, world.y, camera, screenW, screenH);
}

/**
 * Raccourci direct : (sx, sy) -> (lat, lon)
 */
export function screenToGeo(sx, sy, camera, screenW, screenH) {
  const world = screenToWorld(sx, sy, camera, screenW, screenH);
  return worldToGeo(world.x, world.y);
}
