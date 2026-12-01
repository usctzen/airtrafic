/**
 * Calculs géodésiques et arcs de grand cercle (Great Circle Routes)
 * Permet de tracer les routes aériennes courbées et d'animer les avions fidèlement.
 */

const EARTH_RADIUS_KM = 6371;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function toDeg(rad) {
  return (rad * 180) / Math.PI;
}

/**
 * Calcule la distance orthodromique (grand cercle) en kilomètres
 */
export function calculateGreatCircleDistance(lat1, lon1, lat2, lon2) {
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const deltaPhi = toRad(lat2 - lat1);
  const deltaLambda = toRad(lon2 - lon1);

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(EARTH_RADIUS_KM * c);
}

/**
 * Calcule le cap initial (bearing en degrés 0-360) d'un point A vers un point B
 */
export function calculateBearing(lat1, lon1, lat2, lon2) {
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const deltaLambda = toRad(lon2 - lon1);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  const bearingRad = Math.atan2(y, x);
  return (toDeg(bearingRad) + 360) % 360;
}

/**
 * Calcule la position intermédiaire (lat, lon) et le cap à un instant t ∈ [0, 1]
 */
export function interpolatePosition(lat1, lon1, lat2, lon2, progress) {
  const p = Math.max(0, Math.min(1, progress));
  
  const phi1 = toRad(lat1);
  const lambda1 = toRad(lon1);
  const phi2 = toRad(lat2);
  const lambda2 = toRad(lon2);

  // Distance angulaire d
  const deltaPhi = phi2 - phi1;
  const deltaLambda = lambda2 - lambda1;
  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const d = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  if (d < 1e-6) {
    return { lat: lat1, lon: lon1, heading: 0 };
  }

  const A = Math.sin((1 - p) * d) / Math.sin(d);
  const B = Math.sin(p * d) / Math.sin(d);

  const x = A * Math.cos(phi1) * Math.cos(lambda1) + B * Math.cos(phi2) * Math.cos(lambda2);
  const y = A * Math.cos(phi1) * Math.sin(lambda1) + B * Math.cos(phi2) * Math.sin(lambda2);
  const z = A * Math.sin(phi1) + B * Math.sin(phi2);

  const phi = Math.atan2(z, Math.sqrt(x * x + y * y));
  const lambda = Math.atan2(y, x);

  const curLat = toDeg(phi);
  const curLon = toDeg(lambda);

  // Cap au point actuel vers le point final
  const heading = calculateBearing(curLat, curLon, lat2, lon2);

  return { lat: curLat, lon: curLon, heading };
}

/**
 * Génère un tableau de points intermédiaires pour dessiner une route d'arc de grand cercle
 */
export function generateGreatCircleArc(lat1, lon1, lat2, lon2, segments = 24) {
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pos = interpolatePosition(lat1, lon1, lat2, lon2, t);
    points.push(pos);
  }
  return points;
}
