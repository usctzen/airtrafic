/**
 * Réseau des liaisons aériennes reliant les 6 aéroports officiels (Nathan, 1974)
 * PAR, LON, NYC, DEL, TYO, SYD
 */

export const ROUTES = [
  // Europe
  { id: 'PAR-LON', from: 'PAR', to: 'LON', fuelCost: 15000, distanceKm: 340 },

  // Transatlantique Nord
  { id: 'PAR-NYC', from: 'PAR', to: 'NYC', fuelCost: 55000, distanceKm: 5840 },
  { id: 'LON-NYC', from: 'LON', to: 'NYC', fuelCost: 52000, distanceKm: 5570 },

  // Europe - Asie du Sud (Route des Indes)
  { id: 'PAR-DEL', from: 'PAR', to: 'DEL', fuelCost: 62000, distanceKm: 6580 },
  { id: 'LON-DEL', from: 'LON', to: 'DEL', fuelCost: 64000, distanceKm: 6710 },

  // Asie & Route Polaire / Transsibérienne
  { id: 'DEL-TYO', from: 'DEL', to: 'TYO', fuelCost: 55000, distanceKm: 5840 },
  { id: 'PAR-TYO', from: 'PAR', to: 'TYO', fuelCost: 82000, distanceKm: 9710 },
  { id: 'LON-TYO', from: 'LON', to: 'TYO', fuelCost: 80000, distanceKm: 9560 },

  // Transpacifique (Amériques - Asie / Océanie)
  { id: 'NYC-TYO', from: 'NYC', to: 'TYO', fuelCost: 88000, distanceKm: 10850 },
  { id: 'NYC-DEL', from: 'NYC', to: 'DEL', fuelCost: 95000, distanceKm: 11750 },

  // Océanie (Kangaroo Route & Pacifique Ouest)
  { id: 'DEL-SYD', from: 'DEL', to: 'SYD', fuelCost: 85000, distanceKm: 10430 },
  { id: 'TYO-SYD', from: 'TYO', to: 'SYD', fuelCost: 70000, distanceKm: 7820 }
];

/**
 * Recherche une route reliant deux aéroports (dans un sens ou dans l'autre)
 */
export function findRoute(airportA, airportB) {
  return ROUTES.find(
    r => (r.from === airportA && r.to === airportB) || (r.from === airportB && r.to === airportA)
  ) || null;
}

/**
 * Récupère toutes les destinations directement reliées à un aéroport donné
 */
export function getConnectedAirports(airportId) {
  const neighbors = [];
  for (const route of ROUTES) {
    if (route.from === airportId) {
      neighbors.push({ airportId: route.to, route });
    } else if (route.to === airportId) {
      neighbors.push({ airportId: route.from, route });
    }
  }
  return neighbors;
}
