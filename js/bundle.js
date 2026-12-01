(() => {
"use strict";

// ========== js/geo/world-data.js ==========
/**
 * Données vectorielles des continents, îles majeures et graticules (méridiens/parallèles)
 * Permet un rendu autonome ultra-rapide sur Canvas sans dépendance réseau ou fichier externe.
 */

// Polygones géographiques simplifiés en coordonnées réelles [longitude, latitude]
const WORLD_LANDMASSES = [
  // Europe
  [
    [-9.5, 38.7], [-9.0, 43.5], [-1.8, 43.5], [0.0, 46.0], [-4.8, 48.5],
    [-1.5, 49.5], [2.5, 51.0], [8.0, 54.0], [8.5, 57.5], [10.5, 57.5],
    [12.0, 54.5], [19.0, 54.5], [24.0, 57.0], [28.0, 60.0], [30.0, 65.0],
    [25.0, 71.0], [15.0, 68.0], [5.0, 62.0], [7.0, 58.0], [4.0, 52.0],
    [0.0, 49.0], [3.0, 43.0], [9.0, 44.0], [16.0, 40.0], [18.5, 40.0],
    [13.5, 46.0], [24.0, 38.0], [28.0, 41.5], [35.0, 45.0], [40.0, 43.0],
    [36.0, 36.5], [26.0, 37.0], [22.0, 36.5], [18.0, 40.0], [12.0, 44.0],
    [5.0, 43.5], [-3.0, 36.0], [-6.0, 36.0], [-9.0, 37.0], [-9.5, 38.7]
  ],
  // Îles Britanniques
  [
    [-5.5, 50.0], [-1.0, 50.5], [1.8, 52.5], [0.0, 54.0], [-2.0, 57.5],
    [-5.0, 58.5], [-6.0, 55.0], [-3.0, 53.5], [-5.0, 51.5], [-5.5, 50.0]
  ],
  // Irlande
  [
    [-10.0, 51.5], [-6.0, 52.0], [-5.5, 54.5], [-8.0, 55.5], [-10.5, 54.0], [-10.0, 51.5]
  ],
  // Afrique
  [
    [-5.5, 35.8], [11.0, 37.0], [15.0, 32.0], [25.0, 32.0], [32.5, 31.5],
    [34.0, 27.5], [43.0, 12.5], [51.0, 10.5], [41.0, -2.0], [40.0, -10.0],
    [35.0, -24.0], [32.0, -28.0], [28.0, -32.5], [20.0, -34.8], [18.0, -34.0],
    [15.0, -28.0], [12.0, -17.0], [9.0, 1.0], [4.5, 4.5], [-4.0, 5.0],
    [-13.0, 9.0], [-17.5, 14.8], [-16.0, 21.0], [-10.0, 28.0], [-6.0, 34.0], [-5.5, 35.8]
  ],
  // Madagascar
  [
    [49.5, -12.0], [50.5, -15.5], [47.5, -25.0], [44.0, -25.5], [44.0, -16.0], [49.5, -12.0]
  ],
  // Asie & Moyen Orient
  [
    [36.0, 36.5], [40.0, 43.0], [50.0, 40.0], [53.0, 25.0], [60.0, 25.0],
    [68.0, 24.0], [72.0, 20.0], [77.0, 8.0], [80.0, 13.0], [88.0, 21.5],
    [92.0, 20.0], [98.0, 10.0], [103.5, 1.3], [104.0, 10.5], [109.0, 13.0],
    [108.0, 21.5], [118.0, 24.5], [122.0, 30.0], [122.0, 37.0], [129.0, 35.0],
    [130.0, 42.5], [136.0, 45.0], [143.0, 51.0], [140.0, 58.0], [160.0, 56.0],
    [170.0, 60.0], [180.0, 65.0], [170.0, 70.0], [140.0, 72.0], [110.0, 75.0],
    [80.0, 73.0], [60.0, 68.0], [50.0, 60.0], [45.0, 50.0], [35.0, 45.0],
    [30.0, 40.0], [35.0, 32.0], [36.0, 36.5]
  ],
  // Péninsule Arabique
  [
    [35.0, 28.0], [43.5, 12.5], [50.0, 14.0], [59.0, 22.5], [56.0, 26.0],
    [50.0, 29.5], [48.0, 30.0], [35.0, 28.0]
  ],
  // Inde & Sri Lanka
  [
    [80.0, 6.0], [81.8, 7.5], [80.0, 9.5], [79.5, 8.0], [80.0, 6.0]
  ],
  // Japon (Honshu, Hokkaido, Kyushu)
  [
    [131.0, 31.0], [136.0, 34.0], [140.5, 36.0], [142.0, 41.0], [145.5, 44.0],
    [141.0, 45.5], [140.0, 41.5], [136.0, 36.5], [131.0, 34.0], [130.0, 32.0], [131.0, 31.0]
  ],
  // Indonésie / Malaisie / Philippines
  [
    [95.5, 5.5], [105.0, -6.0], [115.0, -8.5], [125.0, -8.5], [120.0, -3.0],
    [114.0, 4.0], [109.0, 1.0], [98.0, 3.0], [95.5, 5.5]
  ],
  [
    [118.0, 5.0], [122.0, 7.0], [126.0, 8.0], [124.0, 14.0], [120.5, 18.5],
    [119.5, 15.0], [118.0, 9.5], [118.0, 5.0]
  ],
  // Australie
  [
    [114.0, -22.0], [113.0, -26.0], [115.0, -34.5], [120.0, -34.0], [135.0, -33.0],
    [138.0, -35.5], [141.0, -38.5], [147.0, -38.5], [153.5, -28.0], [150.0, -20.0],
    [143.0, -11.0], [136.0, -12.0], [130.0, -12.5], [124.0, -16.5], [118.0, -20.0], [114.0, -22.0]
  ],
  // Nouvelle-Zélande
  [
    [166.5, -46.0], [171.0, -43.0], [174.0, -41.0], [178.0, -38.0], [175.0, -35.0],
    [173.0, -36.0], [172.0, -41.5], [168.0, -45.0], [166.5, -46.0]
  ],
  // Amérique du Nord
  [
    [-168.0, 65.5], [-160.0, 55.0], [-150.0, 60.0], [-135.0, 54.0], [-125.0, 48.5],
    [-124.0, 38.0], [-117.0, 32.5], [-110.0, 23.0], [-105.0, 20.0], [-97.0, 26.0],
    [-90.0, 29.5], [-82.0, 25.0], [-80.0, 25.5], [-81.0, 31.0], [-75.0, 35.0],
    [-71.0, 42.0], [-66.0, 44.5], [-63.0, 47.0], [-60.0, 55.0], [-65.0, 60.0],
    [-80.0, 63.0], [-95.0, 69.0], [-120.0, 69.0], [-140.0, 69.5], [-165.0, 71.5], [-168.0, 65.5]
  ],
  // Groenland
  [
    [-45.0, 60.0], [-35.0, 65.0], [-20.0, 75.0], [-25.0, 82.0], [-55.0, 82.0],
    [-60.0, 76.0], [-50.0, 68.0], [-45.0, 60.0]
  ],
  // Amérique Centrale & Caraïbes
  [
    [-100.0, 18.0], [-90.0, 14.0], [-83.0, 9.0], [-78.0, 8.0], [-77.0, 9.0],
    [-83.0, 15.0], [-87.0, 16.0], [-90.0, 21.0], [-97.0, 20.0], [-100.0, 18.0]
  ],
  // Amérique du Sud
  [
    [-77.0, 8.0], [-71.0, 12.0], [-60.0, 10.0], [-50.0, 0.0], [-35.0, -5.5],
    [-38.0, -13.0], [-41.0, -22.0], [-48.0, -28.0], [-55.0, -35.0], [-65.0, -42.0],
    [-68.0, -55.0], [-74.0, -52.0], [-73.0, -42.0], [-71.0, -30.0], [-78.0, -10.0],
    [-81.0, -5.0], [-78.0, 2.0], [-77.0, 8.0]
  ]
];

// Grille de coordonnées (méridiens et parallèles)
const GRATICULES = {
  parallels: [-60, -40, -20, 0, 20, 40, 60, 80],
  meridians: [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180]
};


// ========== js/config/airports.js ==========
/**
 * Base de données des 6 aéroports officiels du jeu Air Traffic (Nathan, 1974)
 * PAR (Paris), LON (Londres), NYC (New York), DEL (Delhi), TYO (Tokyo), SYD (Sydney)
 * Coordonnées géographiques réelles (Latitude / Longitude en degrés décimaux)
 */

const AIRPORTS = {
  PAR: {
    id: 'PAR',
    iata: 'CDG',
    name: 'Paris',
    fullName: 'Paris Charles-de-Gaulle / Le Bourget',
    country: 'France',
    region: 'Europe',
    lat: 49.0097,
    lon: 2.5479,
    baseAirline: 'Air France',
    color: '#00d2ff',
    description: 'Hub Concorde Europe - France'
  },
  LON: {
    id: 'LON',
    iata: 'LHR',
    name: 'Londres',
    fullName: 'London Heathrow',
    country: 'Royaume-Uni',
    region: 'Europe',
    lat: 51.4700,
    lon: -0.4543,
    baseAirline: 'British Airways',
    color: '#ff4b4b',
    description: 'Hub Concorde Europe - Royaume-Uni'
  },
  NYC: {
    id: 'NYC',
    iata: 'JFK',
    name: 'New York',
    fullName: 'New York John F. Kennedy',
    country: 'États-Unis',
    region: 'Amérique du Nord',
    lat: 40.6413,
    lon: -73.7781,
    baseAirline: 'Pan American',
    color: '#00f0a8',
    description: 'Hub majeur Amérique du Nord'
  },
  DEL: {
    id: 'DEL',
    iata: 'DEL',
    name: 'Delhi',
    fullName: 'Delhi Indira Gandhi International',
    country: 'Inde',
    region: 'Asie du Sud',
    lat: 28.5562,
    lon: 77.1000,
    baseAirline: 'Air India',
    color: '#fbbf24',
    description: 'Carrefour stratégique Asie du Sud et Route des Indes'
  },
  TYO: {
    id: 'TYO',
    iata: 'HND',
    name: 'Tokyo',
    fullName: 'Tokyo Haneda',
    country: 'Japon',
    region: 'Asie de l\'Est',
    lat: 35.5494,
    lon: 139.7798,
    baseAirline: 'Japan Airlines',
    color: '#ec4899',
    description: 'Hub Asie-Pacifique et Route Polaire'
  },
  SYD: {
    id: 'SYD',
    iata: 'SYD',
    name: 'Sydney',
    fullName: 'Sydney Kingsford Smith',
    country: 'Australie',
    region: 'Océanie',
    lat: -33.9399,
    lon: 151.1753,
    baseAirline: 'Qantas',
    color: '#a855f7',
    description: 'Hub principal Océanie - Kangaroo Route'
  }
};


// ========== js/config/routes.js ==========
/**
 * Réseau des liaisons aériennes reliant les 6 aéroports officiels (Nathan, 1974)
 * PAR, LON, NYC, DEL, TYO, SYD
 */

const ROUTES = [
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
function findRoute(airportA, airportB) {
  return ROUTES.find(
    r => (r.from === airportA && r.to === airportB) || (r.from === airportB && r.to === airportA)
  ) || null;
}

/**
 * Récupère toutes les destinations directement reliées à un aéroport donné
 */
function getConnectedAirports(airportId) {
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


// ========== js/config/game-rules.js ==========
/**
 * Règles, Constantes économiques et Cartes de Plan de Vol
 * Basé sur le jeu de plateau Air Traffic (Nathan, 1974)
 */

const GAME_RULES = {
  // Objectif de victoire
  VICTORY_CASH: 2000000, // 2 Millions UCI (Unités de Compte Internationales)
  STARTING_CASH: 600000,  // 600 000 UCI de départ
  
  // Capacité de l'appareil supersonique
  MAX_PASSENGERS: 130,
  PROFITABILITY_THRESHOLD_RATIO: 0.55, // 55% de remplissage (72 passagers)

  // Tarifs & Économie
  BASE_TICKET_PRICE_PER_KM: 0.22, // Tarif moyen par passager / km
  MIN_TICKET_PRICE_PER_PAX: 500,  // Prix plancher par billet
  ROUTE_EXCLUSIVITY_COST: 120000, // Coût d'achat d'un cavalier d'exclusivité
  ROUTE_ROYALTY_TAX: 30000,       // Taxe versée au propriétaire de la ligne concurrente
  
  // Paramètres de marché
  BOARD_CONTRACTS_PER_ROUND: 4,   // Nombre de nouveaux jetons/contrats générés par tour
  MAX_ACTIVE_CONTRACTS: 12,        // Taille maximale du tableau d'affichage des contrats

  // Les 6 Compagnies aériennes officielles du jeu Nathan 1974
  AIRLINES: [
    {
      id: 'player',
      name: 'Air France',
      country: 'France',
      homeAirport: 'PAR',
      aircraft: 'Concorde F-BVFA',
      color: '#00d2ff',
      isAi: false
    },
    {
      id: 'bot_ba',
      name: 'British Airways',
      country: 'Royaume-Uni',
      homeAirport: 'LON',
      aircraft: 'Concorde G-BOAA',
      color: '#ff4b4b',
      isAi: true,
      personality: 'aggressive'
    },
    {
      id: 'bot_pa',
      name: 'Pan American',
      country: 'États-Unis',
      homeAirport: 'NYC',
      aircraft: 'Boeing 2707 Clipper',
      color: '#00f0a8',
      isAi: true,
      personality: 'volume'
    },
    {
      id: 'bot_ai',
      name: 'Air India',
      country: 'Inde',
      homeAirport: 'DEL',
      aircraft: 'Concorde Ashoka',
      color: '#fbbf24',
      isAi: true,
      personality: 'tactical'
    },
    {
      id: 'bot_jal',
      name: 'Japan Airlines',
      country: 'Japon',
      homeAirport: 'TYO',
      aircraft: 'Concorde Fuji',
      color: '#ec4899',
      isAi: true,
      personality: 'tactical'
    },
    {
      id: 'bot_qantas',
      name: 'Qantas',
      country: 'Australie',
      homeAirport: 'SYD',
      aircraft: 'Concorde Southern Cross',
      color: '#a855f7',
      isAi: true,
      personality: 'volume'
    }
  ]
};

/**
 * Jeu de cartes types "Plan de Vol" (Nathan 1974)
 */
const FLIGHT_PLAN_CARDS = [
  {
    id: 'fp_01',
    title: 'Courant-Jet Favorable (Jetstream)',
    type: 'positive',
    description: 'Bénéficiez d\'un vent arrière exceptionnel en haute altitude.',
    effectText: 'Économie de carburant : +25 000 UCI',
    apply: (flightResult) => {
      flightResult.fuelCostAdjust = -25000;
      flightResult.log = 'Vent arrière favorable (+25 000 UCI carburant économisé).';
    }
  },
  {
    id: 'fp_02',
    title: 'Surréservation Touristique (Overbooking)',
    type: 'positive',
    description: 'Forte demande de passagers en dernière minute au guichet.',
    effectText: 'Bonus passagers : +20% sur la recette billetterie',
    apply: (flightResult) => {
      flightResult.revenueMultiplier = 1.20;
      flightResult.log = 'Guichets complets : +20% de revenus passagers !';
    }
  },
  {
    id: 'fp_03',
    title: 'Conditions Météo Parfaites (CAVOK)',
    type: 'neutral',
    description: 'Plafond et visibilité illimités tout au long de la route.',
    effectText: 'Vol nominal sans incident ni surcoût.',
    apply: (flightResult) => {
      flightResult.log = 'Vol régulier sans aléa météo.';
    }
  },
  {
    id: 'fp_04',
    title: 'Turbulences & Déroutement Météo',
    type: 'negative',
    description: 'Zone orageuse imposant un contournement et une surconsommation.',
    effectText: 'Surcoût carburant : -20 000 UCI',
    apply: (flightResult) => {
      flightResult.fuelCostAdjust = 20000;
      flightResult.log = 'Déroutement météo : +20 000 UCI de carburant supplémentaire.';
    }
  },
  {
    id: 'fp_05',
    title: 'Autorisation Supersonique en Couloir Océanique',
    type: 'positive',
    description: 'Passage en vitesse Mach 2.0 accordé sans restriction acoustique.',
    effectText: 'Prime de ponctualité : +30 000 UCI',
    apply: (flightResult) => {
      flightResult.bonusRevenue = 30000;
      flightResult.log = 'Record de vitesse Mach 2.0 validé (+30 000 UCI).';
    }
  },
  {
    id: 'fp_06',
    title: 'Forte Vente en Classe Affaires / Première',
    type: 'positive',
    description: 'Clientèle VIP et délégations diplomatiques à bord.',
    effectText: 'Prime Première Classe : +35 000 UCI',
    apply: (flightResult) => {
      flightResult.bonusRevenue = 35000;
      flightResult.log = 'Forte demande Première Classe (+35 000 UCI).';
    }
  },
  {
    id: 'fp_07',
    title: 'Grève des Aiguilleurs du Ciel & Attente en Hippodrome',
    type: 'negative',
    description: 'Congestion du trafic aérien imposant 45 min d\'attente en vol.',
    effectText: 'Frais de retard et kérosène : -25 000 UCI',
    apply: (flightResult) => {
      flightResult.fuelCostAdjust = 25000;
      flightResult.log = 'Attente en hippodrome à l\'arrivée : -25 000 UCI.';
    }
  },
  {
    id: 'fp_08',
    title: 'Exonération des Droits de Survol',
    type: 'positive',
    description: 'Accord bilatéral exceptionnel entre autorités de l\'aviation civile.',
    effectText: 'Aucune taxe de ligne à payer ce tour.',
    apply: (flightResult) => {
      flightResult.waiveRoyalties = true;
      flightResult.log = 'Exonération totale des redevances et taxes de ligne.';
    }
  },
  {
    id: 'fp_09',
    title: 'Maintenance Préventive des Réacteurs Olympus',
    type: 'negative',
    description: 'Changement de pièces d\'usure et révision obligatoire.',
    effectText: 'Frais de maintenance : -15 000 UCI',
    apply: (flightResult) => {
      flightResult.bonusExpenses = 15000;
      flightResult.log = 'Maintenance d\'escale imprévue : -15 000 UCI.';
    }
  },
  {
    id: 'fp_10',
    title: 'Vents Contraires d\'Altitude',
    type: 'negative',
    description: 'Fort cisaillement de vent réduisant la vitesse sol.',
    effectText: 'Surcoût carburant : -15 000 UCI',
    apply: (flightResult) => {
      flightResult.fuelCostAdjust = 15000;
      flightResult.log = 'Vents de face défavorables (+15 000 UCI de kérosène).';
    }
  }
];

/**
 * Calcule les recettes de billetterie d'un vol
 */
function calculateTicketRevenue(passengersCount, distanceKm) {
  const pricePerPax = Math.max(
    GAME_RULES.MIN_TICKET_PRICE_PER_PAX,
    Math.round(distanceKm * GAME_RULES.BASE_TICKET_PRICE_PER_KM)
  );
  return passengersCount * pricePerPax;
}

/**
 * Tire une carte Plan de Vol aléatoire du paquet
 */
function drawFlightPlanCard() {
  const index = Math.floor(Math.random() * FLIGHT_PLAN_CARDS.length);
  return { ...FLIGHT_PLAN_CARDS[index] };
}


// ========== js/geo/projection.js ==========
/**
 * Module de projections cartographiques (Equirectangulaire & Miller Cylindrique)
 * Convertit les coordonnées GPS réelles (Latitude, Longitude) en pixels écran interactifs.
 */

const MAP_BOUNDS = {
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
function geoToWorld(lat, lon, worldW = MAP_BOUNDS.WORLD_WIDTH, worldH = MAP_BOUNDS.WORLD_HEIGHT) {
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
function worldToGeo(wx, wy, worldW = MAP_BOUNDS.WORLD_WIDTH, worldH = MAP_BOUNDS.WORLD_HEIGHT) {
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
function worldToScreen(wx, wy, camera, screenW, screenH) {
  const sx = (wx - camera.x) * camera.zoom + screenW / 2;
  const sy = (wy - camera.y) * camera.zoom + screenH / 2;
  return { x: sx, y: sy };
}

/**
 * Convertit un point écran (sx, sy) en coordonnées monde (wx, wy) selon la caméra
 */
function screenToWorld(sx, sy, camera, screenW, screenH) {
  const wx = (sx - screenW / 2) / camera.zoom + camera.x;
  const wy = (sy - screenH / 2) / camera.zoom + camera.y;
  return { x: wx, y: wy };
}

/**
 * Raccourci direct : (lat, lon) -> (sx, sy)
 */
function geoToScreen(lat, lon, camera, screenW, screenH) {
  const world = geoToWorld(lat, lon);
  return worldToScreen(world.x, world.y, camera, screenW, screenH);
}

/**
 * Raccourci direct : (sx, sy) -> (lat, lon)
 */
function screenToGeo(sx, sy, camera, screenW, screenH) {
  const world = screenToWorld(sx, sy, camera, screenW, screenH);
  return worldToGeo(world.x, world.y);
}


// ========== js/geo/great-circle.js ==========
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
function calculateGreatCircleDistance(lat1, lon1, lat2, lon2) {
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
function calculateBearing(lat1, lon1, lat2, lon2) {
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
function interpolatePosition(lat1, lon1, lat2, lon2, progress) {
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
function generateGreatCircleArc(lat1, lon1, lat2, lon2, segments = 24) {
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pos = interpolatePosition(lat1, lon1, lat2, lon2, t);
    points.push(pos);
  }
  return points;
}


// ========== js/core/event-bus.js ==========
/**
 * Bus d'événements Pub/Sub léger
 * Permet un découplage total entre le moteur de jeu, le radar, l'UI et les effets sonores.
 */

class EventBus {
  constructor() {
    this.listeners = new Map();
  }

  /**
   * S'abonne à un événement
   * @param {string} eventName
   * @param {Function} callback
   * @returns {Function} Fonction de désabonnement
   */
  on(eventName, callback) {
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, new Set());
    }
    this.listeners.get(eventName).add(callback);

    return () => this.off(eventName, callback);
  }

  /**
   * S'abonne à un événement pour une seule exécution
   */
  once(eventName, callback) {
    const unsubscribe = this.on(eventName, (...args) => {
      unsubscribe();
      callback(...args);
    });
    return unsubscribe;
  }

  /**
   * Se désabonne d'un événement
   */
  off(eventName, callback) {
    if (this.listeners.has(eventName)) {
      this.listeners.get(eventName).delete(callback);
    }
  }

  /**
   * Émet un événement avec des données
   */
  emit(eventName, data) {
    if (this.listeners.has(eventName)) {
      for (const callback of this.listeners.get(eventName)) {
        try {
          callback(data);
        } catch (err) {
          console.error(`[EventBus] Erreur lors du traitement de "${eventName}":`, err);
        }
      }
    }
  }

  /**
   * Réinitialise tous les écouteurs
   */
  clear() {
    this.listeners.clear();
  }
}

const eventBus = new EventBus();


// ========== js/core/game-state.js ==========
/**
 * Modèle d'état réactif central (Game State)
 * Maintient l'état complet du jeu de manière prévisible et sérialisable.
 */






class GameState {
  constructor() {
    this.reset();
  }

  reset() {
    this.round = 1;
    this.activePlayerIndex = 0;
    this.phase = 'START_TURN'; // 'START_TURN' | 'DECISION' | 'FLIGHT_ANIMATION' | 'RESOLUTION' | 'GAME_OVER'
    this.gameSpeed = 1; // 1x, 2x, 4x
    this.winner = null;
    this.isAiTurnProcessing = false;

    // Initialisation des joueurs
    this.players = GAME_RULES.AIRLINES.map((airlineConfig) => {
      const homeAirport = AIRPORTS[airlineConfig.homeAirport] ? airlineConfig.homeAirport : 'PAR';
      return {
        ...airlineConfig,
        cash: GAME_RULES.STARTING_CASH,
        currentAirport: homeAirport,
        status: 'ground', // 'ground' | 'in_flight'
        flightData: null,
        flightsCompleted: 0,
        totalRevenue: 0,
        totalExpenses: 0,
        exclusiveRoutes: []
      };
    });

    // Concessionnaires de routes exclusives { [routeId]: playerId }
    this.routeOwners = {};

    // Tableau d'affichage des contrats passagers
    this.contracts = [];
    this.nextContractId = 1;

    // Journal radar
    this.logs = [];

    // Génération initiale des premiers contrats
    this.generateMarketContracts(GAME_RULES.BOARD_CONTRACTS_PER_ROUND * 2);

    this.addLog('Système de Contrôle Aérien initialisé. Bienvenue sur le réseau mondial.', 'system');
    this.emitStateChange();
  }

  /**
   * Retourne le joueur dont c'est le tour actuellement
   */
  getActivePlayer() {
    return this.players[this.activePlayerIndex];
  }

  /**
   * Retourne le joueur humain
   */
  getHumanPlayer() {
    return this.players.find(p => !p.isAi) || this.players[0];
  }

  /**
   * Trouve un joueur par son identifiant
   */
  getPlayerById(id) {
    return this.players.find(p => p.id === id) || null;
  }

  /**
   * Génère de nouveaux contrats passagers aléatoires sur le tableau d'affichage
   */
  generateMarketContracts(count = GAME_RULES.BOARD_CONTRACTS_PER_ROUND) {
    const airportKeys = Object.keys(AIRPORTS);
    const added = [];

    for (let i = 0; i < count; i++) {
      if (this.contracts.length >= GAME_RULES.MAX_ACTIVE_CONTRACTS) {
        // Supprimer le plus ancien si le tableau est saturé
        this.contracts.shift();
      }

      // Sélectionner une route connectée existante
      const randomRoute = ROUTES[Math.floor(Math.random() * ROUTES.length)];
      
      // Sens aléatoire A->B ou B->A
      const isReversed = Math.random() > 0.5;
      const fromId = isReversed ? randomRoute.to : randomRoute.from;
      const toId = isReversed ? randomRoute.from : randomRoute.to;

      // Nombre de passagers (entre 45 et 130)
      // Légère distribution gaussienne centrée sur 90 passagers
      const pRatio = 0.35 + Math.random() * 0.65;
      const passengers = Math.round(GAME_RULES.MAX_PASSENGERS * pRatio);

      const potentialRevenue = calculateTicketRevenue(passengers, randomRoute.distanceKm);

      const contract = {
        id: `CTR-${this.nextContractId++}`,
        from: fromId,
        to: toId,
        routeId: randomRoute.id,
        distanceKm: randomRoute.distanceKm,
        fuelCost: randomRoute.fuelCost,
        passengers,
        potentialRevenue,
        roundAdded: this.round
      };

      this.contracts.push(contract);
      added.push(contract);
    }

    eventBus.emit('contracts:updated', { contracts: this.contracts, added });
    return added;
  }

  /**
   * Supprime un contrat du tableau d'affichage (une fois attribué ou expiré)
   */
  removeContract(contractId) {
    const index = this.contracts.findIndex(c => c.id === contractId);
    if (index !== -1) {
      const removed = this.contracts.splice(index, 1)[0];
      eventBus.emit('contracts:updated', { contracts: this.contracts, removed });
      return removed;
    }
    return null;
  }

  /**
   * Ajoute une entrée dans le journal radar
   */
  addLog(message, category = 'info', meta = null) {
    const logEntry = {
      id: Date.now() + Math.random(),
      time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      round: this.round,
      message,
      category, // 'info' | 'flight' | 'money' | 'warning' | 'alert' | 'system'
      meta
    };

    this.logs.unshift(logEntry);
    if (this.logs.length > 100) this.logs.pop();

    eventBus.emit('log:added', logEntry);
    return logEntry;
  }

  /**
   * Notifie tous les observateurs d'un changement d'état
   */
  emitStateChange() {
    eventBus.emit('state:changed', this);
  }
}


// ========== js/ai/bot-controller.js ==========
/**
 * Contrôleur d'Intelligence Artificielle (Bots IA)
 * Simule les prises de décision tactiques des compagnies aériennes concurrentes.
 */





class BotController {
  constructor() {}

  /**
   * Exécute le tour d'un bot IA
   */
  playTurn(engine, bot) {
    const state = engine.state;

    // 1. Stratégie de fin de partie : si le bot a atteint 2 millions, foncer vers l'aéroport d'origine !
    if (bot.cash >= GAME_RULES.VICTORY_CASH) {
      if (bot.currentAirport === bot.homeAirport) {
        // Déjà sur place, victoire !
        engine.checkVictory(bot);
        return;
      }

      // Chercher une route directe vers la base
      const directRouteToHome = findRoute(bot.currentAirport, bot.homeAirport);
      if (directRouteToHome) {
        // Y a-t-il un contrat vers la maison ?
        const homeContract = state.contracts.find(
          c => c.from === bot.currentAirport && c.to === bot.homeAirport
        );
        if (homeContract) {
          engine.dispatchFlight(homeContract.id);
          return;
        } else {
          // Vol à vide pour boucler la victoire !
          engine.dispatchFerryFlight(bot.homeAirport);
          return;
        }
      }
    }

    // 2. Opportunité d'achat d'exclusivité de route (Cavalier Nathan)
    if (bot.cash >= GAME_RULES.ROUTE_EXCLUSIVITY_COST * 2.2) {
      const candidates = ROUTES.filter(r => !state.routeOwners[r.id]);
      if (candidates.length > 0) {
        // Privilégier les routes reliées à la base du bot ou très fréquentées
        const favoriteRoute = candidates.find(
          r => r.from === bot.homeAirport || r.to === bot.homeAirport || r.distanceKm > 5000
        );

        if (favoriteRoute && Math.random() < 0.6) {
          engine.buyRouteExclusivity(favoriteRoute.id);
          // Continuer le tour après l'achat
        }
      }
    }

    // 3. Recherche des contrats au départ de l'aéroport actuel
    const localContracts = state.contracts.filter(c => c.from === bot.currentAirport);

    if (localContracts.length > 0) {
      // Évaluer la rentabilité nette estimée de chaque contrat
      const scoredContracts = localContracts.map(c => {
        const route = findRoute(c.from, c.to);
        const fuelCost = route ? route.fuelCost : 50000;
        const owner = route ? state.routeOwners[route.id] : null;
        const tax = (owner && owner !== bot.id) ? GAME_RULES.ROUTE_ROYALTY_TAX : 0;
        const estimatedProfit = c.potentialRevenue - fuelCost - tax;
        const loadRatio = c.passengers / GAME_RULES.MAX_PASSENGERS;

        return {
          contract: c,
          estimatedProfit,
          loadRatio,
          score: estimatedProfit * (0.5 + loadRatio * 0.5)
        };
      });

      // Trier par meilleur score
      scoredContracts.sort((a, b) => b.score - a.score);
      const best = scoredContracts[0];

      // Si le meilleur contrat est rentable (au moins 15 000 UCI de marge nette)
      if (best.estimatedProfit > 15000) {
        engine.dispatchFlight(best.contract.id);
        return;
      }
    }

    // 4. Si aucun contrat rentable sur place, analyser les aéroports voisins
    const neighbors = getConnectedAirports(bot.currentAirport);
    let bestFerryTarget = null;
    let maxNeighborValue = -999999;

    for (const { airportId, route } of neighbors) {
      const contractsAtNeighbor = state.contracts.filter(c => c.from === airportId);
      let totalPotential = 0;
      for (const nc of contractsAtNeighbor) {
        totalPotential += nc.potentialRevenue;
      }

      const ferryExpense = route.fuelCost + (state.routeOwners[route.id] === bot.id ? 0 : 20000);
      const netGainOpportunity = totalPotential - ferryExpense;

      if (netGainOpportunity > maxNeighborValue) {
        maxNeighborValue = netGainOpportunity;
        bestFerryTarget = airportId;
      }
    }

    // Si une destination voisine offre de superbes opportunités et que le bot a les fonds
    if (bestFerryTarget && maxNeighborValue > 60000 && bot.cash > 150000 && Math.random() < 0.75) {
      engine.dispatchFerryFlight(bestFerryTarget);
      return;
    }

    // 5. Par défaut, si rien d'avantageux, passer son tour pour attendre de nouveaux contrats
    engine.passTurn();
  }
}


// ========== js/audio/sound-effects.js ==========
/**
 * Synthétiseur d'effets sonores procédural (Web Audio API)
 * Fonctionne à 100% en local sans aucun fichier audio externe.
 */

class SoundEffects {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.masterGain = null;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn('Web Audio API non supportée ou restreinte.', e);
    }
  }

  ensureContext() {
    if (!this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(isMuted) {
    this.muted = isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.3, this.ctx.currentTime);
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  /**
   * Bip de balayage radar / sonar
   */
  playRadarPing() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, this.ctx.currentTime); // A5
    osc.frequency.exponentialRampToValueAtTime(1760, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  /**
   * Clic d'interface / sélection
   */
  playClick() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, this.ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }

  /**
   * Bruit de réacteur / départ de vol
   */
  playFlightDepart() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(130, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(520, this.ctx.currentTime + 0.4);

    gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }

  /**
   * Son d'encaissement / gain financier
   */
  playCash() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);

      gain.gain.setValueAtTime(0.12, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.18);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.2);
    });
  }

  /**
   * Cloche de début de tour
   */
  playTurnStart() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, now); // D5
    osc.frequency.setValueAtTime(880, now + 0.08); // A5

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(now + 0.35);
  }

  /**
   * Alerte / Incident
   */
  playAlert() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.setValueAtTime(240, now + 0.1);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(now + 0.25);
  }

  /**
   * Fanfare de victoire
   */
  playVictory() {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // C major

    chord.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.08);

      gain.gain.setValueAtTime(0.18, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.6);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.65);
    });
  }
}


// ========== js/radar/camera.js ==========
/**
 * Contrôleur de Caméra Radar 2D
 * Gère le zoom interactif à la molette (centré sur le curseur), le pan/glisser et le centrage cinématique.
 */



class Camera {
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


// ========== js/radar/radar-renderer.js ==========
/**
 * Moteur de rendu Radar Canvas 2D
 * Rendu haute performance vectoriel : carte mondiale, aéroports réels, routes géodésiques, avions et balayage radar.
 */







class RadarRenderer {
  constructor(canvas, camera, state, soundEffects) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.camera = camera;
    this.state = state;
    this.audio = soundEffects;

    // Configuration visuelle du radar
    this.radarSweepAngle = 0;
    this.radarSweepSpeed = 0.015;
    this.enableRadarSweep = true;
    this.enableCRTScanlines = true;

    // Cache des arcs géodésiques pré-calculés pour performance maximale
    this.cachedRoutes = new Map();
    this.precomputeRouteArcs();

    // État d'interaction
    this.hoveredAirport = null;
    this.selectedAirport = null;
    this.mouseX = 0;
    this.mouseY = 0;

    this.initCanvasSize();
    this.bindInteractions();
  }

  initCanvasSize() {
    const resize = () => {
      const parent = this.canvas.parentElement;
      const dpr = window.devicePixelRatio || 1;
      const w = parent && parent.clientWidth > 0 ? parent.clientWidth : window.innerWidth;
      const h = parent && parent.clientHeight > 0 ? parent.clientHeight : window.innerHeight;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.displayWidth = w;
      this.displayHeight = h;
    };

    window.addEventListener('resize', resize);
    resize();
  }

  precomputeRouteArcs() {
    for (const route of ROUTES) {
      const fromAp = AIRPORTS[route.from];
      const toAp = AIRPORTS[route.to];
      if (fromAp && toAp) {
        const arcPoints = generateGreatCircleArc(fromAp.lat, fromAp.lon, toAp.lat, toAp.lon, 28);
        this.cachedRoutes.set(route.id, arcPoints);
      }
    }
  }

  bindInteractions() {
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;

      this.checkHover(this.mouseX, this.mouseY);
    });

    this.canvas.addEventListener('click', (e) => {
      if (this.camera.isDragging) return;
      if (this.hoveredAirport) {
        this.selectedAirport = this.hoveredAirport;
        if (this.audio) this.audio.playClick();
        if (typeof this.onAirportSelected === 'function') {
          this.onAirportSelected(this.hoveredAirport);
        }
      }
    });
  }

  checkHover(screenX, screenY) {
    let found = null;
    const hitRadius = 24;

    for (const key in AIRPORTS) {
      const airport = AIRPORTS[key];
      const screenPos = geoToScreen(airport.lat, airport.lon, this.camera, this.displayWidth, this.displayHeight);
      const dist = Math.hypot(screenPos.x - screenX, screenPos.y - screenY);

      if (dist <= hitRadius) {
        found = airport;
        break;
      }
    }

    if (found !== this.hoveredAirport) {
      this.hoveredAirport = found;
      this.canvas.style.cursor = found ? 'pointer' : 'crosshair';
      if (found && this.audio) {
        this.audio.playRadarPing();
      }
    }
  }

  /**
   * Boucle principale de rendu du radar
   */
  render() {
    const ctx = this.ctx;
    const w = this.displayWidth;
    const h = this.displayHeight;
    const dpr = window.devicePixelRatio || 1;

    this.camera.update();

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Fond sombre de la console radar
    ctx.fillStyle = '#060c17';
    ctx.fillRect(0, 0, w, h);

    // 2. Graticules & Méridiens
    this.renderGraticules(ctx, w, h);

    // 3. Réseau des routes aériennes internationales
    this.renderRoutes(ctx, w, h);

    // 4. Aéroports et balises radio
    this.renderAirports(ctx, w, h);

    // 6. Avions en vol et au sol
    this.renderAircrafts(ctx, w, h);

    // 7. Effet de balayage radar (Radar Sweep)
    if (this.enableRadarSweep) {
      this.renderRadarSweep(ctx, w, h);
    }

    // 8. Viseur / Anneaux tactiques du HUD
    this.renderTacticalHUD(ctx, w, h);

    // 9. Tooltip d'aéroport survolé
    if (this.hoveredAirport) {
      this.renderAirportTooltip(ctx, this.hoveredAirport, w, h);
    }

    ctx.restore();
  }

  renderGraticules(ctx, w, h) {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 180, 216, 0.12)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);

    // Parallèles (Latitude)
    for (const lat of GRATICULES.parallels) {
      ctx.beginPath();
      for (let lon = -180; lon <= 180; lon += 10) {
        const pt = geoToScreen(lat, lon, this.camera, w, h);
        if (lon === -180) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }

    // Méridiens (Longitude)
    for (const lon of GRATICULES.meridians) {
      ctx.beginPath();
      for (let lat = -75; lat <= 75; lat += 5) {
        const pt = geoToScreen(lat, lon, this.camera, w, h);
        if (lat === -75) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }

    // Équateur en surbrillance
    ctx.strokeStyle = 'rgba(0, 240, 168, 0.25)';
    ctx.setLineDash([]);
    ctx.beginPath();
    for (let lon = -180; lon <= 180; lon += 10) {
      const pt = geoToScreen(0, lon, this.camera, w, h);
      if (lon === -180) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();

    ctx.restore();
  }

  renderRoutes(ctx, w, h) {
    ctx.save();

    for (const route of ROUTES) {
      const arc = this.cachedRoutes.get(route.id);
      if (!arc || arc.length < 2) continue;

      const ownerId = this.state.routeOwners[route.id];
      const owner = ownerId ? this.state.getPlayerById(ownerId) : null;

      // Style de la ligne
      if (owner) {
        ctx.strokeStyle = owner.color;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([]);
        ctx.shadowColor = owner.color;
        ctx.shadowBlur = 8;
      } else {
        ctx.strokeStyle = 'rgba(0, 210, 255, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 4]);
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      for (let i = 0; i < arc.length; i++) {
        const pt = geoToScreen(arc[i].lat, arc[i].lon, this.camera, w, h);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();

      // Badge d'exclusivité au centre de la route
      if (owner) {
        const midPoint = arc[Math.floor(arc.length / 2)];
        const midScreen = geoToScreen(midPoint.lat, midPoint.lon, this.camera, w, h);
        
        ctx.fillStyle = owner.color;
        ctx.beginPath();
        ctx.arc(midScreen.x, midScreen.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  renderAirports(ctx, w, h) {
    ctx.save();
    const time = performance.now() * 0.003;

    for (const key in AIRPORTS) {
      const airport = AIRPORTS[key];
      const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);
      const isHovered = this.hoveredAirport && this.hoveredAirport.id === airport.id;
      const isSelected = this.selectedAirport && this.selectedAirport.id === airport.id;

      // Détecter si un joueur ou bot est présent à cet aéroport
      const presentPlayers = this.state.players.filter(
        p => p.status === 'ground' && p.currentAirport === airport.id
      );

      // Halo pulsant
      const pulse = Math.sin(time + airport.lat) * 2;
      const baseRadius = isHovered ? 8 : 5.5;

      ctx.shadowColor = isHovered ? '#00ffcc' : airport.color;
      ctx.shadowBlur = isHovered ? 14 : 8;

      // Cercle externe de portée
      ctx.strokeStyle = isHovered ? '#00ffcc' : 'rgba(0, 210, 255, 0.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, baseRadius + 4 + pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Balise centrale
      ctx.fillStyle = isHovered ? '#ffffff' : (airport.color || '#00d2ff');
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, baseRadius, 0, Math.PI * 2);
      ctx.fill();

      // Étiquette de l'aéroport
      ctx.font = isHovered ? 'bold 12px "Share Tech Mono", monospace' : '10px "Share Tech Mono", monospace';
      ctx.fillStyle = isHovered ? '#00ffcc' : '#b0e0f8';
      ctx.textAlign = 'center';
      ctx.shadowBlur = 4;
      ctx.fillText(`${airport.name.toUpperCase()} [${airport.iata}]`, pos.x, pos.y - 12);

      // Indicateurs des flottes au sol
      if (presentPlayers.length > 0) {
        presentPlayers.forEach((p, idx) => {
          const offsetX = (idx - (presentPlayers.length - 1) / 2) * 12;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(pos.x + offsetX, pos.y + 14, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }

    ctx.restore();
  }

  renderAircrafts(ctx, w, h) {
    ctx.save();

    for (const player of this.state.players) {
      if (player.status === 'in_flight' && player.flightData) {
        const { from, to, progress } = player.flightData;
        const fromAp = AIRPORTS[from];
        const toAp = AIRPORTS[to];

        if (fromAp && toAp) {
          const curPos = interpolatePosition(fromAp.lat, fromAp.lon, toAp.lat, toAp.lon, progress);
          const screenPos = geoToScreen(curPos.lat, curPos.lon, this.camera, w, h);

          this.drawSupersonicPlane(ctx, screenPos.x, screenPos.y, curPos.heading, player);
          this.drawFlightDataTag(ctx, screenPos.x, screenPos.y, player, curPos);
        }
      }
    }

    ctx.restore();
  }

  /**
   * Dessine la silhouette d'un Concorde / avion supersonique orienté selon son cap
   */
  drawSupersonicPlane(ctx, x, y, headingDeg, player) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((headingDeg * Math.PI) / 180);

    // Traînée lumineuse arrière
    const gradient = ctx.createLinearGradient(0, 18, 0, 4);
    gradient.addColorStop(0, 'rgba(0, 210, 255, 0)');
    gradient.addColorStop(1, player.color);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(-3, 6);
    ctx.lineTo(0, 22);
    ctx.lineTo(3, 6);
    ctx.closePath();
    ctx.fill();

    // Silhouette delta supersonique
    ctx.fillStyle = player.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.shadowColor = player.color;
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.moveTo(0, -14); // Nez effilé
    ctx.lineTo(2.5, -4);
    ctx.lineTo(10, 4);  // Aile droite
    ctx.lineTo(4, 6);
    ctx.lineTo(0, 8);   // Empennage
    ctx.lineTo(-4, 6);
    ctx.lineTo(-10, 4); // Aile gauche
    ctx.lineTo(-2.5, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Étiquette de données radar du vol (Callsign, Mach, FL, PAX)
   */
  drawFlightDataTag(ctx, x, y, player, curPos) {
    ctx.save();
    const tagX = x + 16;
    const tagY = y - 10;

    // Ligne directrice
    ctx.strokeStyle = 'rgba(0, 240, 168, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tagX - 4, tagY + 6);
    ctx.lineTo(tagX + 70, tagY + 6);
    ctx.stroke();

    // Bloc texte
    ctx.font = '9px "Share Tech Mono", monospace';
    ctx.fillStyle = '#00f0a8';
    ctx.textAlign = 'left';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 4;

    const paxText = player.flightData.isFerry ? 'FERRY' : `${player.flightData.passengers} PAX`;
    ctx.fillText(`${player.name.substring(0, 10).toUpperCase()}`, tagX, tagY);
    ctx.fillText(`FL550 | M2.0 | ${paxText}`, tagX, tagY + 12);

    ctx.restore();
  }

  renderRadarSweep(ctx, w, h) {
    ctx.save();
    this.radarSweepAngle += this.radarSweepSpeed;
    if (this.radarSweepAngle > Math.PI * 2) {
      this.radarSweepAngle -= Math.PI * 2;
    }

    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.max(w, h);

    // Cône de balayage dégradé
    const sweepGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    sweepGradient.addColorStop(0, 'rgba(0, 240, 168, 0.08)');
    sweepGradient.addColorStop(1, 'rgba(0, 240, 168, 0)');

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, this.radarSweepAngle - 0.35, this.radarSweepAngle);
    ctx.closePath();
    ctx.fillStyle = sweepGradient;
    ctx.fill();

    // Ligne de balayage principale
    ctx.strokeStyle = 'rgba(0, 255, 200, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(this.radarSweepAngle) * radius, cy + Math.sin(this.radarSweepAngle) * radius);
    ctx.stroke();

    ctx.restore();
  }

  renderTacticalHUD(ctx, w, h) {
    ctx.save();
    const cx = w / 2;
    const cy = h / 2;

    // Anneaux de portée concentriques
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.06)';
    ctx.lineWidth = 1;
    [150, 300, 450, 600].forEach(r => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Réticule central
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.2)';
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy);
    ctx.lineTo(cx + 15, cy);
    ctx.moveTo(cx, cy - 15);
    ctx.lineTo(cx, cy + 15);
    ctx.stroke();

    // Affichage des coordonnées GPS sous le curseur
    const geo = screenToGeo(this.mouseX, this.mouseY, this.camera, w, h);
    ctx.font = '10px "Share Tech Mono", monospace';
    ctx.fillStyle = 'rgba(0, 210, 255, 0.7)';
    ctx.textAlign = 'right';
    const latStr = `${Math.abs(geo.lat).toFixed(2)}°${geo.lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(geo.lon).toFixed(2)}°${geo.lon >= 0 ? 'E' : 'W'}`;
    ctx.fillText(`GPS: ${latStr} ${lonStr} | ZOOM: ${(this.camera.zoom * 100).toFixed(0)}%`, w - 20, h - 20);

    ctx.restore();
  }

  renderAirportTooltip(ctx, airport, w, h) {
    const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);
    const boxW = 190;
    const boxH = 75;
    let boxX = pos.x + 15;
    let boxY = pos.y - 40;

    // Clamp à l'écran
    if (boxX + boxW > w - 10) boxX = pos.x - boxW - 15;
    if (boxY < 10) boxY = 10;
    if (boxY + boxH > h - 10) boxY = h - boxH - 10;

    ctx.save();
    // Fond semi-transparent
    ctx.fillStyle = 'rgba(6, 16, 30, 0.92)';
    ctx.strokeStyle = '#00f0a8';
    ctx.lineWidth = 1;
    ctx.shadowColor = '#00f0a8';
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.rect(boxX, boxY, boxW, boxH);
    ctx.fill();
    ctx.stroke();

    // Textes
    ctx.font = 'bold 11px "Share Tech Mono", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(`${airport.fullName} (${airport.iata})`, boxX + 10, boxY + 18);

    ctx.font = '10px "Share Tech Mono", monospace';
    ctx.fillStyle = '#00d2ff';
    ctx.fillText(`Région: ${airport.region}`, boxX + 10, boxY + 34);
    ctx.fillText(`GPS: ${airport.lat.toFixed(2)}°, ${airport.lon.toFixed(2)}°`, boxX + 10, boxY + 48);

    // Contrats au départ disponibles
    const availContracts = this.state.contracts.filter(c => c.from === airport.id).length;
    ctx.fillStyle = availContracts > 0 ? '#00f0a8' : '#94a3b8';
    ctx.fillText(`Contrats au départ: ${availContracts}`, boxX + 10, boxY + 64);

    ctx.restore();
  }
}


// ========== js/core/game-engine.js ==========
/**
 * Moteur de jeu et Machine à États du tour par tour
 * Gère l'exécution des vols, les calculs économiques, les cartes météo/hasard et les victoires.
 */






class GameEngine {
  constructor(state, aiController, audio) {
    this.state = state;
    this.aiController = aiController;
    this.audio = audio;
    this.animationTimer = null;
  }

  /**
   * Démarre une nouvelle partie
   */
  startNewGame() {
    this.state.reset();
    this.startTurn();
  }

  /**
   * Débute le tour du joueur actif
   */
  startTurn() {
    if (this.state.winner) return;

    const player = this.state.getActivePlayer();
    this.state.phase = 'DECISION';

    if (player.isAi) {
      this.state.isAiTurnProcessing = true;
      this.state.emitStateChange();
      eventBus.emit('turn:bot_thinking', { player });

      // Léger délai pour un rythme de jeu fluide et réaliste
      const delay = Math.max(400, 1400 / this.state.gameSpeed);
      setTimeout(() => {
        this.aiController.playTurn(this, player);
      }, delay);
    } else {
      this.state.isAiTurnProcessing = false;
      this.state.emitStateChange();
      eventBus.emit('turn:player_ready', { player });
      this.state.addLog(`À votre tour commandant (${player.name}). Aéroport actuel : ${AIRPORTS[player.currentAirport].name}.`, 'info');
      if (this.audio) this.audio.playTurnStart();
    }
  }

  /**
   * Lance un vol commercial avec un contrat passagers
   */
  dispatchFlight(contractId) {
    const player = this.state.getActivePlayer();
    const contract = this.state.contracts.find(c => c.id === contractId);

    if (!contract) {
      console.error(`Contrat ${contractId} introuvable.`);
      return false;
    }

    if (player.currentAirport !== contract.from) {
      this.state.addLog(`Action impossible : Votre appareil n'est pas à ${AIRPORTS[contract.from].name}.`, 'warning');
      return false;
    }

    const route = findRoute(contract.from, contract.to);
    if (!route) {
      this.state.addLog(`Aucune route directe entre ${contract.from} et ${contract.to}.`, 'warning');
      return false;
    }

    // Retirer le contrat du tableau
    this.state.removeContract(contractId);

    // Tirer une carte Plan de Vol
    const card = drawFlightPlanCard();

    this.executeFlightSequence({
      player,
      from: contract.from,
      to: contract.to,
      route,
      passengers: contract.passengers,
      distanceKm: contract.distanceKm,
      baseFuelCost: route.fuelCost,
      isFerry: false,
      card
    });

    return true;
  }

  /**
   * Lance un vol à vide (repositionnement sans passagers)
   */
  dispatchFerryFlight(targetAirportId) {
    const player = this.state.getActivePlayer();
    const route = findRoute(player.currentAirport, targetAirportId);

    if (!route) {
      this.state.addLog(`Liaison directe inexistante vers ${AIRPORTS[targetAirportId]?.name || targetAirportId}.`, 'warning');
      return false;
    }

    const card = drawFlightPlanCard();

    this.executeFlightSequence({
      player,
      from: player.currentAirport,
      to: targetAirportId,
      route,
      passengers: 0,
      distanceKm: route.distanceKm,
      baseFuelCost: route.fuelCost,
      isFerry: true,
      card
    });

    return true;
  }

  /**
   * Achète l'exclusivité d'une route aérienne (Cavalier d'exclusivité Nathan 1974)
   */
  buyRouteExclusivity(routeId) {
    const player = this.state.getActivePlayer();
    const route = ROUTES.find(r => r.id === routeId);

    if (!route) return false;

    if (this.state.routeOwners[routeId]) {
      this.state.addLog(`Cette ligne appartient déjà à ${this.state.getPlayerById(this.state.routeOwners[routeId])?.name}.`, 'warning');
      return false;
    }

    if (player.cash < GAME_RULES.ROUTE_EXCLUSIVITY_COST) {
      this.state.addLog(`Fonds insuffisants pour acquérir l'exclusivité (${GAME_RULES.ROUTE_EXCLUSIVITY_COST.toLocaleString('fr-FR')} UCI requis).`, 'warning');
      return false;
    }

    // Achat
    player.cash -= GAME_RULES.ROUTE_EXCLUSIVITY_COST;
    player.totalExpenses += GAME_RULES.ROUTE_EXCLUSIVITY_COST;
    player.exclusiveRoutes.push(routeId);
    this.state.routeOwners[routeId] = player.id;

    const fromName = AIRPORTS[route.from].name;
    const toName = AIRPORTS[route.to].name;
    this.state.addLog(`${player.name} acquiert la concession exclusive de la ligne [${fromName} ⇄ ${toName}] pour ${GAME_RULES.ROUTE_EXCLUSIVITY_COST.toLocaleString('fr-FR')} UCI !`, 'money');

    if (this.audio) this.audio.playCash();
    this.state.emitStateChange();
    eventBus.emit('route:purchased', { player, routeId });

    return true;
  }

  /**
   * Passe le tour du joueur
   */
  passTurn() {
    const player = this.state.getActivePlayer();
    this.state.addLog(`${player.name} reste en escale à ${AIRPORTS[player.currentAirport].name} et passe son tour.`, 'info');
    this.endTurn();
  }

  /**
   * Exécute le déplacement visuel et les calculs du vol
   */
  executeFlightSequence(flightParams) {
    const { player, from, to, route, passengers, distanceKm, baseFuelCost, isFerry, card } = flightParams;

    this.state.phase = 'FLIGHT_ANIMATION';
    player.status = 'in_flight';

    const originName = AIRPORTS[from].name;
    const destName = AIRPORTS[to].name;

    const flightData = {
      from,
      to,
      routeId: route.id,
      passengers,
      distanceKm,
      progress: 0,
      startTime: performance.now(),
      // Durée d'animation en millisecondes selon la vitesse du jeu
      duration: Math.max(1200, 3200 / this.state.gameSpeed),
      card,
      isFerry,
      baseFuelCost
    };

    player.flightData = flightData;

    this.state.addLog(
      `Décollage : ${player.name} [${flightData.isFerry ? 'Vol à vide' : `${passengers} passagers`}] : ${originName} ➔ ${destName}.`,
      'flight'
    );

    if (this.audio) this.audio.playFlightDepart();
    eventBus.emit('flight:started', { player, flightData });
    this.state.emitStateChange();

    // Démarrage de l'animation d'interpolation
    this.runFlightAnimation(player, flightData, () => {
      this.resolveFlightArrival(player, flightParams);
    });
  }

  /**
   * Boucle d'animation fluide du vol sur le radar
   */
  runFlightAnimation(player, flightData, onComplete) {
    const updateProgress = () => {
      const now = performance.now();
      const elapsed = now - flightData.startTime;
      const progress = Math.min(1, elapsed / flightData.duration);

      flightData.progress = progress;
      eventBus.emit('flight:progress', { player, progress });

      if (progress < 1) {
        requestAnimationFrame(updateProgress);
      } else {
        onComplete();
      }
    };

    requestAnimationFrame(updateProgress);
  }

  /**
   * Résolution financière et règles à l'atterrissage
   */
  resolveFlightArrival(player, flightParams) {
    const { from, to, route, passengers, distanceKm, baseFuelCost, isFerry, card } = flightParams;

    player.status = 'ground';
    player.currentAirport = to;
    player.flightData = null;
    player.flightsCompleted++;

    const destName = AIRPORTS[to].name;

    // 1. Calcul du revenu de base
    let baseRevenue = isFerry ? 0 : calculateTicketRevenue(passengers, distanceKm);
    
    // 2. Application de la carte Plan de Vol
    const flightResult = {
      fuelCostAdjust: 0,
      revenueMultiplier: 1.0,
      bonusRevenue: 0,
      bonusExpenses: 0,
      waiveRoyalties: false,
      log: ''
    };

    if (card && typeof card.apply === 'function') {
      card.apply(flightResult);
    }

    let finalRevenue = Math.round(baseRevenue * flightResult.revenueMultiplier + flightResult.bonusRevenue);
    let finalFuelCost = Math.max(0, baseFuelCost + flightResult.fuelCostAdjust);
    let totalExpenses = finalFuelCost + flightResult.bonusExpenses;

    // 3. Gestion des taxes de ligne exclusive (Royalties versées au propriétaire de la route)
    let royaltyPaid = 0;
    const routeOwnerId = this.state.routeOwners[route.id];
    if (routeOwnerId && routeOwnerId !== player.id && !flightResult.waiveRoyalties) {
      royaltyPaid = GAME_RULES.ROUTE_ROYALTY_TAX;
      totalExpenses += royaltyPaid;

      const ownerPlayer = this.state.getPlayerById(routeOwnerId);
      if (ownerPlayer) {
        ownerPlayer.cash += royaltyPaid;
        this.state.addLog(`Redevance de ligne : ${player.name} verse ${royaltyPaid.toLocaleString('fr-FR')} UCI à ${ownerPlayer.name}.`, 'money');
      }
    }

    // 4. Bilan net du vol
    const netProfit = finalRevenue - totalExpenses;
    player.cash += netProfit;
    player.totalRevenue += finalRevenue;
    player.totalExpenses += totalExpenses;

    if (this.audio) {
      if (netProfit >= 0) this.audio.playCash();
      else this.audio.playAlert();
    }

    this.state.addLog(
      `Atterrissage réussi à ${destName}. Bilan : Recettes = +${finalRevenue.toLocaleString('fr-FR')} UCI | Dépenses = -${totalExpenses.toLocaleString('fr-FR')} UCI (Net: ${netProfit >= 0 ? '+' : ''}${netProfit.toLocaleString('fr-FR')} UCI). Solde : ${player.cash.toLocaleString('fr-FR')} UCI.`,
      netProfit >= 0 ? 'money' : 'warning'
    );

    eventBus.emit('flight:completed', {
      player,
      flightParams,
      flightResult,
      netProfit,
      finalRevenue,
      totalExpenses
    });

    // 5. Vérification de la condition de victoire Nathan 1974
    if (this.checkVictory(player)) {
      return;
    }

    // 6. Fin du tour
    this.endTurn();
  }

  /**
   * Vérifie si un joueur a gagné selon les règles de Nathan 1974
   * (Avoir atteint 2 000 000 UCI ET être revenu à son aéroport de départ)
   */
  checkVictory(player) {
    if (player.cash >= GAME_RULES.VICTORY_CASH && player.currentAirport === player.homeAirport) {
      this.state.phase = 'GAME_OVER';
      this.state.winner = player;
      this.state.addLog(`🏆 VICTOIRE ÉCLATANTE ! ${player.name} a amassé ${player.cash.toLocaleString('fr-FR')} UCI et est rentré à sa base de ${AIRPORTS[player.homeAirport].name} !`, 'alert');

      if (this.audio) this.audio.playVictory();
      this.state.emitStateChange();
      eventBus.emit('game:victory', { winner: player });
      return true;
    }
    return false;
  }

  /**
   * Clôture le tour et passe au joueur suivant
   */
  endTurn() {
    if (this.state.winner) return;

    let nextIndex = (this.state.activePlayerIndex + 1) % this.state.players.length;
    
    // Si nous bouclons vers le premier joueur, nous entamons un nouveau tour de jeu
    if (nextIndex === 0) {
      this.state.round++;
      this.state.generateMarketContracts(GAME_RULES.BOARD_CONTRACTS_PER_ROUND);
      this.state.addLog(`--- DÉBUT DU TOUR GÉNÉRAL N°${this.state.round} ---`, 'system');
    }

    this.state.activePlayerIndex = nextIndex;
    this.state.emitStateChange();
    this.startTurn();
  }

  /**
   * Règle la vitesse du jeu
   */
  setGameSpeed(speed) {
    this.state.gameSpeed = speed;
    this.state.emitStateChange();
  }
}


// ========== js/ui/hud-controller.js ==========
/**
 * Contrôleur d'interface HUD (DOM)
 * Connecte l'état du jeu au tableau de bord, aux volets tactiques et aux boutons d'action.
 */






class HudController {
  constructor(state, engine, audio, camera) {
    this.state = state;
    this.engine = engine;
    this.audio = audio;
    this.camera = camera;

    this.cacheElements();
    this.bindEvents();
    this.renderAll();
  }

  cacheElements() {
    // Barre supérieure
    this.elRoundBadge = document.getElementById('hud-round-badge');
    this.elActivePlayerName = document.getElementById('hud-active-player-name');
    this.elActivePlayerTag = document.getElementById('hud-active-player-tag');
    this.elSpeedBtns = document.querySelectorAll('.speed-btn');
    this.elSoundToggle = document.getElementById('btn-sound-toggle');
    this.elRulesToggle = document.getElementById('btn-rules-toggle');

    // Tableau d'affichage des contrats (Dispatch Board)
    this.elContractsContainer = document.getElementById('contracts-list-container');
    this.elContractsFilterBtn = document.getElementById('btn-filter-local-contracts');
    this.showOnlyLocalContracts = false;

    // Cockpit joueur
    this.elPlayerAirline = document.getElementById('cockpit-airline-name');
    this.elPlayerCash = document.getElementById('cockpit-cash-value');
    this.elCashProgress = document.getElementById('cockpit-cash-bar');
    this.elPlayerAirport = document.getElementById('cockpit-current-airport');
    this.elPlayerHome = document.getElementById('cockpit-home-airport');
    this.elPlayerStatus = document.getElementById('cockpit-flight-status');
    this.elPlayerExclusives = document.getElementById('cockpit-exclusive-routes');

    // Boutons d'action joueur
    this.elBtnFerry = document.getElementById('btn-action-ferry');
    this.elBtnBuyRoute = document.getElementById('btn-action-buy-route');
    this.elBtnPass = document.getElementById('btn-action-pass');

    // Volet concurrents / bots
    this.elLeaderboardContainer = document.getElementById('leaderboard-container');

    // Terminal radio log
    this.elLogTerminal = document.getElementById('radar-terminal-logs');

    // Boutons de contrôle caméra
    this.elBtnZoomIn = document.getElementById('btn-zoom-in');
    this.elBtnZoomOut = document.getElementById('btn-zoom-out');
    this.elBtnResetCam = document.getElementById('btn-reset-cam');
    this.elBtnFocusMe = document.getElementById('btn-focus-me');
  }

  bindEvents() {
    // Écouteurs de changement d'état
    eventBus.on('state:changed', () => this.renderAll());
    eventBus.on('contracts:updated', () => this.renderContracts());
    eventBus.on('log:added', (logEntry) => this.appendLog(logEntry));

    // Contrôles de vitesse
    this.elSpeedBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const speed = parseInt(btn.dataset.speed, 10);
        this.engine.setGameSpeed(speed);
        this.elSpeedBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (this.audio) this.audio.playClick();
      });
    });

    // Mute sonore
    if (this.elSoundToggle) {
      this.elSoundToggle.addEventListener('click', () => {
        const isMuted = this.audio.toggleMute();
        this.elSoundToggle.textContent = isMuted ? '🔇 MUET' : '🔊 SON';
        this.elSoundToggle.classList.toggle('muted', isMuted);
      });
    }

    // Filtre des contrats locaux
    if (this.elContractsFilterBtn) {
      this.elContractsFilterBtn.addEventListener('click', () => {
        this.showOnlyLocalContracts = !this.showOnlyLocalContracts;
        this.elContractsFilterBtn.classList.toggle('active', this.showOnlyLocalContracts);
        this.renderContracts();
        if (this.audio) this.audio.playClick();
      });
    }

    // Actions du cockpit
    if (this.elBtnPass) {
      this.elBtnPass.addEventListener('click', () => {
        const active = this.state.getActivePlayer();
        if (!active.isAi && this.state.phase === 'DECISION') {
          if (this.audio) this.audio.playClick();
          this.engine.passTurn();
        }
      });
    }

    if (this.elBtnFerry) {
      this.elBtnFerry.addEventListener('click', () => {
        const active = this.state.getActivePlayer();
        if (!active.isAi && this.state.phase === 'DECISION') {
          if (this.audio) this.audio.playClick();
          eventBus.emit('ui:open_ferry_modal');
        }
      });
    }

    if (this.elBtnBuyRoute) {
      this.elBtnBuyRoute.addEventListener('click', () => {
        const active = this.state.getActivePlayer();
        if (!active.isAi && this.state.phase === 'DECISION') {
          if (this.audio) this.audio.playClick();
          eventBus.emit('ui:open_routes_modal');
        }
      });
    }

    // Contrôles Caméra
    if (this.elBtnZoomIn) {
      this.elBtnZoomIn.addEventListener('click', () => {
        this.camera.zoomIn();
        if (this.audio) this.audio.playClick();
      });
    }

    if (this.elBtnZoomOut) {
      this.elBtnZoomOut.addEventListener('click', () => {
        this.camera.zoomOut();
        if (this.audio) this.audio.playClick();
      });
    }

    if (this.elBtnResetCam) {
      this.elBtnResetCam.addEventListener('click', () => {
        this.camera.resetView();
        if (this.audio) this.audio.playClick();
      });
    }

    if (this.elBtnFocusMe) {
      this.elBtnFocusMe.addEventListener('click', () => {
        const human = this.state.getHumanPlayer();
        if (human) {
          const ap = AIRPORTS[human.currentAirport];
          if (ap) this.camera.focusOnGeo(ap.lat, ap.lon, 2.0);
          if (this.audio) this.audio.playClick();
        }
      });
    }
  }

  renderAll() {
    this.renderTopBar();
    this.renderCockpit();
    this.renderContracts();
    this.renderLeaderboard();
  }

  renderTopBar() {
    if (this.elRoundBadge) {
      this.elRoundBadge.textContent = `TOUR ${this.state.round}`;
    }

    const activePlayer = this.state.getActivePlayer();
    if (this.elActivePlayerName && activePlayer) {
      this.elActivePlayerName.textContent = activePlayer.name;
      this.elActivePlayerName.style.color = activePlayer.color;
    }

    if (this.elActivePlayerTag && activePlayer) {
      this.elActivePlayerTag.textContent = activePlayer.isAi ? 'IA EN COURS...' : 'VOTRE TOUR';
      this.elActivePlayerTag.className = `player-tag ${activePlayer.isAi ? 'bot' : 'human'}`;
    }
  }

  renderCockpit() {
    const human = this.state.getHumanPlayer();
    if (!human) return;

    const activePlayer = this.state.getActivePlayer();
    const isHumanTurn = activePlayer.id === human.id && this.state.phase === 'DECISION';

    if (this.elPlayerAirline) {
      this.elPlayerAirline.textContent = human.name;
      this.elPlayerAirline.style.color = human.color;
    }

    if (this.elPlayerCash) {
      this.elPlayerCash.textContent = `${human.cash.toLocaleString('fr-FR')} UCI`;
    }

    if (this.elCashProgress) {
      const pct = Math.min(100, Math.max(0, (human.cash / GAME_RULES.VICTORY_CASH) * 100));
      this.elCashProgress.style.width = `${pct}%`;
    }

    if (this.elPlayerAirport) {
      const ap = AIRPORTS[human.currentAirport];
      this.elPlayerAirport.textContent = ap ? `${ap.name} (${ap.iata})` : human.currentAirport;
    }

    if (this.elPlayerHome) {
      const homeAp = AIRPORTS[human.homeAirport];
      this.elPlayerHome.textContent = homeAp ? `${homeAp.name} (${homeAp.iata})` : human.homeAirport;
    }

    if (this.elPlayerStatus) {
      if (human.status === 'in_flight') {
        this.elPlayerStatus.innerHTML = '<span class="status-flying">✈ EN VOL</span>';
      } else {
        this.elPlayerStatus.innerHTML = '<span class="status-ground">● AU SOL</span>';
      }
    }

    if (this.elPlayerExclusives) {
      this.elPlayerExclusives.textContent = human.exclusiveRoutes.length > 0
        ? `${human.exclusiveRoutes.length} ligne(s) [${human.exclusiveRoutes.join(', ')}]`
        : 'Aucune';
    }

    // Activation / désactivation des boutons selon le tour
    if (this.elBtnFerry) this.elBtnFerry.disabled = !isHumanTurn;
    if (this.elBtnBuyRoute) this.elBtnBuyRoute.disabled = !isHumanTurn;
    if (this.elBtnPass) this.elBtnPass.disabled = !isHumanTurn;
  }

  renderContracts() {
    if (!this.elContractsContainer) return;

    const human = this.state.getHumanPlayer();
    const isHumanTurn = this.state.getActivePlayer().id === human.id && this.state.phase === 'DECISION';

    let contractsToDisplay = [...this.state.contracts];

    if (this.showOnlyLocalContracts && human) {
      contractsToDisplay = contractsToDisplay.filter(c => c.from === human.currentAirport);
    }

    if (contractsToDisplay.length === 0) {
      this.elContractsContainer.innerHTML = `
        <div class="empty-contracts-msg">
          ${this.showOnlyLocalContracts 
            ? `Aucun contrat passager au départ de ${AIRPORTS[human.currentAirport]?.name || 'cet aéroport'}. Effectuez un vol à vide ou passez votre tour.`
            : 'Aucun contrat disponible sur le réseau.'}
        </div>
      `;
      return;
    }

    this.elContractsContainer.innerHTML = contractsToDisplay.map(contract => {
      const fromAp = AIRPORTS[contract.from];
      const toAp = AIRPORTS[contract.to];
      const isOriginMatching = human && human.currentAirport === contract.from;
      const isBoardable = isHumanTurn && isOriginMatching;

      // Calcul rentabilité estimée
      const routeOwner = this.state.routeOwners[contract.routeId];
      const tax = (routeOwner && routeOwner !== human.id) ? GAME_RULES.ROUTE_ROYALTY_TAX : 0;
      const netEstimate = contract.potentialRevenue - contract.fuelCost - tax;
      const fillRatio = Math.round((contract.passengers / GAME_RULES.MAX_PASSENGERS) * 100);

      return `
        <div class="contract-card ${isOriginMatching ? 'local-match' : ''}">
          <div class="contract-header">
            <span class="route-badge">${fromAp?.iata || contract.from} ➔ ${toAp?.iata || contract.to}</span>
            <span class="pax-badge">${contract.passengers} PAX (${fillRatio}%)</span>
          </div>
          <div class="contract-cities">
            <strong>${fromAp?.name || contract.from}</strong> ➔ <strong>${toAp?.name || contract.to}</strong>
          </div>
          <div class="contract-finance-grid">
            <div>Recette : <span class="val-green">+${contract.potentialRevenue.toLocaleString('fr-FR')}</span></div>
            <div>Kérosène : <span class="val-red">-${contract.fuelCost.toLocaleString('fr-FR')}</span></div>
            ${tax > 0 ? `<div>Taxe de ligne : <span class="val-red">-${tax.toLocaleString('fr-FR')}</span></div>` : ''}
            <div class="net-estimate">Marge estimée : <strong class="${netEstimate >= 0 ? 'val-green' : 'val-red'}">${netEstimate >= 0 ? '+' : ''}${netEstimate.toLocaleString('fr-FR')} UCI</strong></div>
          </div>
          <div class="contract-actions">
            <button 
              class="btn-dispatch ${isBoardable ? 'btn-primary' : 'btn-disabled'}" 
              data-contract-id="${contract.id}"
              ${isBoardable ? '' : 'disabled'}
            >
              ${isOriginMatching ? '🚀 EMBARQUER & VOLER' : `✈ Décolle de ${fromAp?.iata || contract.from}`}
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Attacher les écouteurs de clic sur les boutons d'embarquement
    this.elContractsContainer.querySelectorAll('.btn-dispatch').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const contractId = e.currentTarget.dataset.contractId;
        if (contractId) {
          this.engine.dispatchFlight(contractId);
        }
      });
    });
  }

  renderLeaderboard() {
    if (!this.elLeaderboardContainer) return;

    // Trier par solde décroissant
    const sorted = [...this.state.players].sort((a, b) => b.cash - a.cash);

    this.elLeaderboardContainer.innerHTML = sorted.map((p, rank) => {
      const isSelf = !p.isAi;
      const isActive = this.state.getActivePlayer().id === p.id;
      const curAp = AIRPORTS[p.currentAirport];

      return `
        <div class="leader-item ${isSelf ? 'is-self' : ''} ${isActive ? 'is-active-turn' : ''}">
          <div class="leader-rank">#${rank + 1}</div>
          <div class="leader-info">
            <div class="leader-name" style="color: ${p.color};">
              ${p.name} ${isSelf ? '(VOUS)' : ''}
            </div>
            <div class="leader-sub">
              ${p.status === 'in_flight' ? '✈ En vol' : `● ${curAp?.iata || p.currentAirport}`} | ${p.flightsCompleted} vols
            </div>
          </div>
          <div class="leader-cash">
            ${p.cash.toLocaleString('fr-FR')} UCI
          </div>
        </div>
      `;
    }).join('');
  }

  appendLog(logEntry) {
    if (!this.elLogTerminal) return;

    const item = document.createElement('div');
    item.className = `log-line log-${logEntry.category}`;
    item.innerHTML = `
      <span class="log-time">[${logEntry.time}]</span>
      <span class="log-msg">${logEntry.message}</span>
    `;

    this.elLogTerminal.prepend(item);
  }
}


// ========== js/ui/modal-controller.js ==========
/**
 * Contrôleur des fenêtres modales et dialogues tactiques
 * Gère les modales de vol à vide, d'achat d'exclusivité, de cartes plan de vol et de fin de partie.
 */






class ModalController {
  constructor(state, engine, audio) {
    this.state = state;
    this.engine = engine;
    this.audio = audio;

    this.cacheModals();
    this.bindEvents();
  }

  cacheModals() {
    this.modalOverlay = document.getElementById('modal-overlay');

    // Modale Vol à vide
    this.modalFerry = document.getElementById('modal-ferry');
    this.ferryOptionsList = document.getElementById('ferry-options-list');

    // Modale Achat Exclusivité
    this.modalRoutes = document.getElementById('modal-routes');
    this.routesList = document.getElementById('routes-market-list');

    // Modale Carte Plan de Vol
    this.modalCard = document.getElementById('modal-card');
    this.cardTitle = document.getElementById('modal-card-title');
    this.cardDesc = document.getElementById('modal-card-desc');
    this.cardEffect = document.getElementById('modal-card-effect');
    this.cardTag = document.getElementById('modal-card-tag');

    // Modale Victoire / Fin de partie
    this.modalVictory = document.getElementById('modal-victory');
    this.victoryWinner = document.getElementById('victory-winner-name');
    this.victoryStats = document.getElementById('victory-stats-details');
    this.btnRestart = document.getElementById('btn-restart-game');

    // Modale Règles & Aide
    this.modalRules = document.getElementById('modal-rules');
  }

  bindEvents() {
    // Événements d'ouverture
    eventBus.on('ui:open_ferry_modal', () => this.openFerryModal());
    eventBus.on('ui:open_routes_modal', () => this.openRoutesModal());
    eventBus.on('game:victory', ({ winner }) => this.openVictoryModal(winner));

    // Affichage animé des cartes de vol
    eventBus.on('flight:started', ({ player, flightData }) => {
      if (!player.isAi && flightData.card) {
        this.showCardModal(flightData.card);
      }
    });

    // Boutons de fermeture
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
      btn.addEventListener('click', () => this.closeAllModals());
    });

    if (this.modalOverlay) {
      this.modalOverlay.addEventListener('click', (e) => {
        if (e.target === this.modalOverlay) {
          this.closeAllModals();
        }
      });
    }

    // Bouton de redémarrage
    if (this.btnRestart) {
      this.btnRestart.addEventListener('click', () => {
        this.closeAllModals();
        this.engine.startNewGame();
      });
    }

    // Bouton règles dans le header
    const btnRules = document.getElementById('btn-rules-toggle');
    if (btnRules) {
      btnRules.addEventListener('click', () => {
        this.openRulesModal();
      });
    }
  }

  closeAllModals() {
    if (this.modalOverlay) this.modalOverlay.classList.remove('active');
    document.querySelectorAll('.tactical-modal').forEach(m => m.classList.remove('active'));
    if (this.audio) this.audio.playClick();
  }

  openModal(modalElement) {
    if (!this.modalOverlay || !modalElement) return;
    this.closeAllModals();
    this.modalOverlay.classList.add('active');
    modalElement.classList.add('active');
    if (this.audio) this.audio.playClick();
  }

  /**
   * Ouvre la fenêtre de choix de destination pour vol à vide
   */
  openFerryModal() {
    const human = this.state.getHumanPlayer();
    if (!human || !this.ferryOptionsList) return;

    const neighbors = getConnectedAirports(human.currentAirport);
    const currentAp = AIRPORTS[human.currentAirport];

    if (neighbors.length === 0) {
      this.ferryOptionsList.innerHTML = '<p>Aucune destination directement reliée depuis cet aéroport.</p>';
    } else {
      this.ferryOptionsList.innerHTML = neighbors.map(({ airportId, route }) => {
        const destAp = AIRPORTS[airportId];
        const routeOwner = this.state.routeOwners[route.id];
        const tax = (routeOwner && routeOwner !== human.id) ? GAME_RULES.ROUTE_ROYALTY_TAX : 0;
        const totalCost = route.fuelCost + tax;
        const canAfford = human.cash >= totalCost;

        return `
          <div class="modal-list-card">
            <div class="card-info">
              <div class="card-title">${destAp.name} (${destAp.iata}) - ${destAp.country}</div>
              <div class="card-meta">
                Distance: ${route.distanceKm.toLocaleString('fr-FR')} km | Kérosène: ${route.fuelCost.toLocaleString('fr-FR')} UCI
                ${tax > 0 ? ` | Taxe de ligne: ${tax.toLocaleString('fr-FR')} UCI` : ''}
              </div>
            </div>
            <div class="card-action">
              <button 
                class="btn-action ${canAfford ? 'btn-primary' : 'btn-disabled'}"
                data-dest-id="${airportId}"
                ${canAfford ? '' : 'disabled'}
              >
                Voler (-${totalCost.toLocaleString('fr-FR')} UCI)
              </button>
            </div>
          </div>
        `;
      }).join('');

      this.ferryOptionsList.querySelectorAll('button[data-dest-id]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const destId = e.currentTarget.dataset.destId;
          this.closeAllModals();
          this.engine.dispatchFerryFlight(destId);
        });
      });
    }

    this.openModal(this.modalFerry);
  }

  /**
   * Ouvre la bourse d'achat des concessions de routes (Cavaliers d'exclusivité)
   */
  openRoutesModal() {
    const human = this.state.getHumanPlayer();
    if (!human || !this.routesList) return;

    this.routesList.innerHTML = ROUTES.map(route => {
      const fromAp = AIRPORTS[route.from];
      const toAp = AIRPORTS[route.to];
      const ownerId = this.state.routeOwners[route.id];
      const owner = ownerId ? this.state.getPlayerById(ownerId) : null;
      const isOwnedByMe = ownerId === human.id;
      const isAvailable = !ownerId;
      const canAfford = human.cash >= GAME_RULES.ROUTE_EXCLUSIVITY_COST;

      return `
        <div class="modal-list-card ${isOwnedByMe ? 'owned-by-me' : ''}">
          <div class="card-info">
            <div class="card-title">${fromAp.name} ⇄ ${toAp.name}</div>
            <div class="card-meta">
              Distance: ${route.distanceKm.toLocaleString('fr-FR')} km | Rente perçue: +${GAME_RULES.ROUTE_ROYALTY_TAX.toLocaleString('fr-FR')} UCI / vol concurrent
            </div>
            <div class="card-status">
              ${owner 
                ? `<span style="color:${owner.color}">● Concession détenue par ${owner.name}</span>`
                : '<span class="val-green">● Concession disponible à l\'achat</span>'
              }
            </div>
          </div>
          <div class="card-action">
            ${isAvailable ? `
              <button 
                class="btn-action ${canAfford ? 'btn-gold' : 'btn-disabled'}"
                data-route-id="${route.id}"
                ${canAfford ? '' : 'disabled'}
              >
                Acheter (${GAME_RULES.ROUTE_EXCLUSIVITY_COST.toLocaleString('fr-FR')} UCI)
              </button>
            ` : isOwnedByMe ? `
              <span class="badge-owned">VOTRE LIGNE</span>
            ` : `
              <span class="badge-occupied">OCCUPÉE</span>
            `}
          </div>
        </div>
      `;
    }).join('');

    this.routesList.querySelectorAll('button[data-route-id]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const routeId = e.currentTarget.dataset.routeId;
        this.engine.buyRouteExclusivity(routeId);
        this.openRoutesModal(); // Rafraîchir
      });
    });

    this.openModal(this.modalRoutes);
  }

  /**
   * Affiche la carte plan de vol tirée
   */
  showCardModal(card) {
    if (!this.modalCard) return;

    this.cardTitle.textContent = card.title;
    this.cardDesc.textContent = card.description;
    this.cardEffect.textContent = card.effectText;

    if (this.cardTag) {
      this.cardTag.textContent = card.type === 'positive' ? 'BONUS MÉTÉO / MARCHÉ' : (card.type === 'negative' ? 'ALÉA / FRAIS' : 'VOL NOMINAL');
      this.cardTag.className = `card-badge badge-${card.type}`;
    }

    this.openModal(this.modalCard);

    // Fermeture automatique après 3 secondes ou clic
    setTimeout(() => {
      if (this.modalCard.classList.contains('active')) {
        this.closeAllModals();
      }
    }, 3200);
  }

  /**
   * Ouvre la modale de fin de partie avec statistiques complètes
   */
  openVictoryModal(winner) {
    if (!this.modalVictory) return;

    const isHuman = !winner.isAi;
    this.victoryWinner.textContent = `${winner.name} (${isHuman ? 'VICTOIRE HUMAINE !' : 'L\'IA L\'EMPORTE !'})`;
    this.victoryWinner.style.color = winner.color;

    this.victoryStats.innerHTML = `
      <div class="stat-row"><span>Bénéfice final :</span><strong>${winner.cash.toLocaleString('fr-FR')} UCI</strong></div>
      <div class="stat-row"><span>Vols menés à bien :</span><strong>${winner.flightsCompleted} vols</strong></div>
      <div class="stat-row"><span>Recettes totales :</span><strong>+${winner.totalRevenue.toLocaleString('fr-FR')} UCI</strong></div>
      <div class="stat-row"><span>Dépenses engagées :</span><strong>-${winner.totalExpenses.toLocaleString('fr-FR')} UCI</strong></div>
      <div class="stat-row"><span>Lignes exclusives :</span><strong>${winner.exclusiveRoutes.length} concession(s)</strong></div>
    `;

    this.openModal(this.modalVictory);
  }

  /**
   * Ouvre la modale d'aide et règles Nathan 1974
   */
  openRulesModal() {
    if (this.modalRules) {
      this.openModal(this.modalRules);
    }
  }
}


// ========== js/main.js ==========
/**
 * Point d'entrée principal du jeu Air Traffic (Nathan, 1974)
 * Initialise l'ensemble des sous-systèmes et lance la boucle de rendu.
 */










function initGame() {
  const canvas = document.getElementById('radar-canvas');
  if (!canvas) {
    console.error('Canvas #radar-canvas introuvable.');
    return;
  }

  // 1. Initialisation des composants fondamentaux
  const state = new GameState();
  const audio = new SoundEffects();
  const camera = new Camera(canvas);
  const renderer = new RadarRenderer(canvas, camera, state, audio);
  const botController = new BotController();
  const engine = new GameEngine(state, botController, audio);

  // 2. Initialisation des contrôleurs d'interface
  const hud = new HudController(state, engine, audio, camera);
  const modals = new ModalController(state, engine, audio);

  // 3. Boucle d'animation principale pour le radar
  function renderLoop() {
    renderer.render();
    requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);

  // 4. Démarrage de la partie
  engine.startNewGame();

  // 5. Centrage initial de la caméra sur Paris / Europe
  setTimeout(() => {
    camera.focusOnGeo(49.0, 2.5, 1.4);
  }, 100);

  // Exposition pour débogage ou extensions futures
  window.AirTrafficGame = {
    state,
    engine,
    renderer,
    camera,
    audio
  };

  console.log('✈ Air Traffic (Nathan, 1974) initialisé avec succès.');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}


})();
