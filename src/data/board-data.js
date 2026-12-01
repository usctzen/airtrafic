/**
 * AIR TRAFIC (Fernand Nathan, 1974)
 * Source unique de vérité : configuration du plateau, compagnies, 25 aéroports et 43 liaisons.
 * Compatible navigateur (window.AirTrafic.BoardData) et Node.js (CommonJS) pour vérification/sync.
 */
(function (root) {
  'use strict';

  const PROJECT_META = {
    name: 'Air Trafic',
    edition: 'Fernand Nathan, 1974',
    type: 'Digital Interactive Radar Board Game',
    credits: 'SUR UNE IDÉE DE ZEVIOKKE • ÉCRITURE PAR GOOGLE ANTIGRAVITY'
  };

  const BOARD_CONFIG = {
    // Dimensions du planisphère virtuel (échelle longitudinale identique ~6.67 px/° avec marges Pacifique Ouest/Est)
    WORLD_WIDTH: 2580,
    WORLD_HEIGHT: 1650,
    MIN_LON: -192,
    MAX_LON: 195,
    MIN_LAT: -65,
    MAX_LAT: 75,

    // Rendu des routes et des pions (tailles nominales à zoom = 1.0)
    ROUTE_TOTAL_WIDTH: 12,
    ROUTE_CASING_EXTRA: 2.8,
    COLOR_MAIN_ROUTE: '#0d131d',
    COLOR_ROUTE_CASING: 'rgba(195, 230, 255, 0.48)',
    COLOR_BOARD_BG: '#16263b',
    COLOR_OUTSIDE_BG: '#101c2b',
    COLOR_LAND_TINT: 'rgba(34, 58, 86, 0.34)',
    COLOR_LAND_DOT: 'rgba(158, 204, 236, 0.44)',
    COLOR_LAND_STROKE: 'rgba(120, 188, 232, 0.24)',
    LAND_DOT_SPACING: 9,
    LAND_DOT_RADIUS: 2.55,

    HUB_SQUARE_SIZE: 44,
    EUROPE_BOX_SIZE: 54,
    SECONDARY_RADIUS: 18,

    // Facteur d'échelle borné selon le zoom : clamp(zoom^0.45, 0.72, 1.45)
    SCALE_EXPONENT: 0.45,
    MIN_VISUAL_SCALE: 0.72,
    MAX_VISUAL_SCALE: 1.45,

    // Pointillés des coupures transpacifiques
    TRANSPACIFIC_DASH_COUNT: 3,
    TRANSPACIFIC_DASH_LEN: 7,
    TRANSPACIFIC_DASH_GAP: 7
  };

  // Les 6 compagnies aériennes officielles
  const AIRLINES = [
    {
      code: 'AF',
      name: 'Air France',
      color: '#0077ff',
      colorName: 'Bleu',
      hubCode: 'PAR',
      hubName: 'Paris',
      textColor: '#ffffff'
    },
    {
      code: 'BA',
      name: 'British Airways',
      color: '#4e230c',
      colorName: 'Marron',
      hubCode: 'LON',
      hubName: 'Londres',
      textColor: '#ffffff'
    },
    {
      code: 'AA',
      name: 'American Airlines',
      color: '#ff6600',
      colorName: 'Orange',
      hubCode: 'NYC',
      hubName: 'New York',
      textColor: '#000000'
    },
    {
      code: 'AI',
      name: 'Air India',
      color: '#10b981',
      colorName: 'Vert',
      hubCode: 'DEL',
      hubName: 'Delhi',
      textColor: '#000000'
    },
    {
      code: 'JA',
      name: 'Japan Airlines',
      color: '#ffd000',
      colorName: 'Jaune',
      hubCode: 'TYO',
      hubName: 'Tokyo',
      textColor: '#000000'
    },
    {
      code: 'QA',
      name: 'Qantas',
      color: '#9933ff',
      colorName: 'Violet',
      hubCode: 'SYD',
      hubName: 'Sydney',
      textColor: '#ffffff'
    }
  ];

  const COMPANY_INFO = Object.fromEntries(AIRLINES.map((a) => [a.code, a]));

  // Coordonnée centrale du carré double Europe (LON en haut / PAR en bas)
  const JOINT_EUROPE_HUB = {
    code: 'EUR',
    displayCode: 'LON/PAR',
    name: 'Londres / Paris',
    country: 'Europe (Royaume-Uni / France)',
    lat: (51.4700 + 49.0097) / 2, // 50.23985° N
    lon: (-0.4543 + 2.5479) / 2,  // 1.0468° E
    members: ['LON', 'PAR']
  };

  // Les 6 Aéroports Principaux (Bases des Compagnies)
  const MAIN_AIRPORTS = [
    {
      code: 'LON',
      name: 'Londres',
      country: 'Royaume-Uni',
      airlineCode: 'BA',
      airline: 'British Airways',
      lat: 51.4700,
      lon: -0.4543,
      color: COMPANY_INFO.BA.color,
      textColor: COMPANY_INFO.BA.textColor,
      colorName: COMPANY_INFO.BA.colorName,
      isJoint: true,
      jointPosition: 'top',
      isMain: true
    },
    {
      code: 'PAR',
      name: 'Paris',
      country: 'France',
      airlineCode: 'AF',
      airline: 'Air France',
      lat: 49.0097,
      lon: 2.5479,
      color: COMPANY_INFO.AF.color,
      textColor: COMPANY_INFO.AF.textColor,
      colorName: COMPANY_INFO.AF.colorName,
      isJoint: true,
      jointPosition: 'bottom',
      isMain: true
    },
    {
      code: 'NYC',
      name: 'New York',
      country: 'États-Unis',
      airlineCode: 'AA',
      airline: 'American Airlines',
      lat: 40.6413,
      lon: -73.7781,
      color: COMPANY_INFO.AA.color,
      textColor: COMPANY_INFO.AA.textColor,
      colorName: COMPANY_INFO.AA.colorName,
      isJoint: false,
      isMain: true
    },
    {
      code: 'DEL',
      name: 'Delhi',
      country: 'Inde',
      airlineCode: 'AI',
      airline: 'Air India',
      lat: 28.5562,
      lon: 77.1000,
      color: COMPANY_INFO.AI.color,
      textColor: COMPANY_INFO.AI.textColor,
      colorName: COMPANY_INFO.AI.colorName,
      isJoint: false,
      isMain: true
    },
    {
      code: 'TYO',
      name: 'Tokyo',
      country: 'Japon',
      airlineCode: 'JA',
      airline: 'Japan Airlines',
      lat: 35.5494,
      lon: 139.7798,
      color: COMPANY_INFO.JA.color,
      textColor: COMPANY_INFO.JA.textColor,
      colorName: COMPANY_INFO.JA.colorName,
      isJoint: false,
      isMain: true
    },
    {
      code: 'SYD',
      name: 'Sydney',
      country: 'Australie',
      airlineCode: 'QA',
      airline: 'Qantas',
      lat: -33.9399,
      lon: 151.1753,
      color: COMPANY_INFO.QA.color,
      textColor: COMPANY_INFO.QA.textColor,
      colorName: COMPANY_INFO.QA.colorName,
      isJoint: false,
      isMain: true
    }
  ];

  // Les 19 Aéroports Secondaires (Escales - Ronds blancs avec code en noir)
  const SECONDARY_AIRPORTS = [
    { code: 'ANC', name: 'Anchorage', country: 'Alaska (USA)', lat: 61.1743, lon: -149.9963, isMain: false },
    { code: 'HNU', name: 'Honolulu', country: 'Hawaï (USA)', lat: 21.3187, lon: -157.9224, isMain: false },
    { code: 'LAX', name: 'Los Angeles', country: 'États-Unis', lat: 33.9416, lon: -118.4085, isMain: false },
    { code: 'MEX', name: 'Mexico', country: 'Mexique', lat: 19.4361, lon: -99.0719, isMain: false },
    { code: 'PTP', name: 'Pointe-à-Pitre', country: 'Guadeloupe', lat: 16.2653, lon: -61.5318, isMain: false },
    { code: 'LIM', name: 'Lima', country: 'Pérou', lat: -12.0219, lon: -77.1143, isMain: false },
    { code: 'BUE', name: 'Buenos Aires', country: 'Argentine', lat: -34.8222, lon: -58.5358, isMain: false },
    { code: 'RIO', name: 'Rio de Janeiro', country: 'Brésil', lat: -22.8089, lon: -43.2436, isMain: false },
    { code: 'DKA', name: 'Dakar', country: 'Sénégal', lat: 14.7397, lon: -17.4902, isMain: false },
    { code: 'BZV', name: 'Brazzaville', country: 'Congo', lat: -4.2517, lon: 15.2530, isMain: false },
    { code: 'JOH', name: 'Johannesburg', country: 'Afrique du Sud', lat: -26.1367, lon: 28.2411, isMain: false },
    { code: 'TNR', name: 'Tananarive', country: 'Madagascar', lat: -18.7969, lon: 47.4788, isMain: false },
    { code: 'JIB', name: 'Djibouti', country: 'Djibouti', lat: 11.5473, lon: 43.1594, isMain: false },
    { code: 'MOW', name: 'Moscou', country: 'Russie', lat: 55.7558, lon: 37.6173, isMain: false },
    { code: 'HKG', name: 'Hong-Kong', country: 'Hong-Kong', lat: 22.3080, lon: 113.9185, isMain: false },
    { code: 'SIN', name: 'Singapour', country: 'Singapour', lat: 1.3644, lon: 103.9915, isMain: false },
    { code: 'PPT', name: 'Papeete', country: 'Polynésie française', lat: -17.5534, lon: -149.6072, isMain: false },
    { code: 'PER', name: 'Perth', country: 'Australie', lat: -31.9403, lon: 115.9668, isMain: false },
    { code: 'OAK', name: 'Auckland', country: 'Nouvelle-Zélande', lat: -37.0082, lon: 174.7850, isMain: false }
  ];

  const ALL_AIRPORTS = [...MAIN_AIRPORTS, ...SECONDARY_AIRPORTS];

  /**
   * Les 43 liaisons aériennes unifiées du jeu :
   * - 6 routes principales noires gratuites (airlines: [])
   * - 32 routes directes à royalties / concessions (airlines: [...])
   * - 5 routes transpacifiques à coupures Ouest/Est (isTranspacific: true)
   * Les couleurs ne sont jamais codées en dur ici : elles sont déduites de `airlines`.
   */
  const ROUTES = [
    // --- A. ROUTES PRINCIPALES NOIRES GRATUITES (6) ---
    { id: 'EUR-NYC', from: 'EUR', to: 'NYC', airlines: [], isTranspacific: false },
    { id: 'EUR-DEL', from: 'EUR', to: 'DEL', airlines: [], isTranspacific: false },
    { id: 'NYC-ANC', from: 'NYC', to: 'ANC', airlines: [], isTranspacific: false },
    { id: 'DEL-HKG', from: 'DEL', to: 'HKG', airlines: [], isTranspacific: false },
    { id: 'HKG-SYD', from: 'HKG', to: 'SYD', airlines: [], isTranspacific: false },
    { id: 'HKG-TYO', from: 'HKG', to: 'TYO', airlines: [], isTranspacific: false },

    // --- B. ROUTES DIRECTES À ROYALTIES — EXCLUSIVES (18) ---
    // American Airlines (Orange)
    { id: 'NYC-DKA', from: 'NYC', to: 'DKA', airlines: ['AA'], isTranspacific: false },
    { id: 'DKA-BZV', from: 'DKA', to: 'BZV', airlines: ['AA'], isTranspacific: false },
    { id: 'BZV-JOH', from: 'BZV', to: 'JOH', airlines: ['AA'], isTranspacific: false },
    { id: 'LAX-PPT', from: 'LAX', to: 'PPT', airlines: ['AA'], isTranspacific: false },
    { id: 'PPT-HNU', from: 'PPT', to: 'HNU', airlines: ['AA'], isTranspacific: false },
    { id: 'PTP-RIO', from: 'PTP', to: 'RIO', airlines: ['AA'], isTranspacific: false },

    // Air France (Bleu)
    { id: 'EUR-DKA', from: 'EUR', to: 'DKA', airlines: ['AF'], isTranspacific: false },
    { id: 'DKA-RIO', from: 'DKA', to: 'RIO', airlines: ['AF'], isTranspacific: false },
    { id: 'NYC-MEX', from: 'NYC', to: 'MEX', airlines: ['AF'], isTranspacific: false },
    { id: 'MEX-PTP', from: 'MEX', to: 'PTP', airlines: ['AF'], isTranspacific: false },
    { id: 'PTP-LIM', from: 'PTP', to: 'LIM', airlines: ['AF'], isTranspacific: false },
    { id: 'LIM-BUE', from: 'LIM', to: 'BUE', airlines: ['AF'], isTranspacific: false },

    // Japan Airlines (Jaune)
    { id: 'ANC-HNU', from: 'ANC', to: 'HNU', airlines: ['JA'], isTranspacific: false },
    { id: 'TYO-SYD', from: 'TYO', to: 'SYD', airlines: ['JA'], isTranspacific: false },

    // Air India (Vert)
    { id: 'MOW-DEL', from: 'MOW', to: 'DEL', airlines: ['AI'], isTranspacific: false },
    { id: 'DEL-TNR', from: 'DEL', to: 'TNR', airlines: ['AI'], isTranspacific: false },

    // Qantas (Violet)
    { id: 'TNR-PER', from: 'TNR', to: 'PER', airlines: ['QA'], isTranspacific: false },
    { id: 'MEX-PPT', from: 'MEX', to: 'PPT', airlines: ['QA'], isTranspacific: false },

    // --- C. ROUTES DIRECTES À ROYALTIES — CONCESSIONS PARTAGÉES (14) ---
    { id: 'RIO-BUE', from: 'RIO', to: 'BUE', airlines: ['AA', 'AF'], isTranspacific: false },
    { id: 'EUR-MOW', from: 'EUR', to: 'MOW', airlines: ['AF', 'QA', 'JA', 'AI', 'BA'], isTranspacific: false },
    { id: 'MOW-TYO', from: 'MOW', to: 'TYO', airlines: ['AF', 'QA', 'JA', 'AI', 'BA'], isTranspacific: false },
    { id: 'DEL-TYO', from: 'DEL', to: 'TYO', airlines: ['BA', 'JA', 'AI', 'QA'], isTranspacific: false },
    { id: 'DEL-SIN', from: 'DEL', to: 'SIN', airlines: ['AF', 'QA', 'JA', 'AI', 'BA'], isTranspacific: false },
    { id: 'PER-SYD', from: 'PER', to: 'SYD', airlines: ['QA', 'JA', 'AI', 'BA', 'AA'], isTranspacific: false },
    { id: 'SYD-OAK', from: 'SYD', to: 'OAK', airlines: ['AI', 'AA'], isTranspacific: false },
    { id: 'DEL-JIB', from: 'DEL', to: 'JIB', airlines: ['AI', 'JA'], isTranspacific: false },
    { id: 'JIB-TNR', from: 'JIB', to: 'TNR', airlines: ['AF', 'BA'], isTranspacific: false },
    { id: 'EUR-JIB', from: 'EUR', to: 'JIB', airlines: ['AF', 'JA', 'AI', 'BA'], isTranspacific: false },
    { id: 'JOH-TNR', from: 'JOH', to: 'TNR', airlines: ['BA', 'QA', 'AI'], isTranspacific: false },
    { id: 'PTP-NYC', from: 'PTP', to: 'NYC', airlines: ['AA', 'BA'], isTranspacific: false },
    { id: 'NYC-LAX', from: 'NYC', to: 'LAX', airlines: ['QA', 'JA', 'AA'], isTranspacific: false },
    { id: 'SIN-PER', from: 'SIN', to: 'PER', airlines: ['BA', 'AI', 'QA'], isTranspacific: false },

    // --- D. ROUTES TRANSPACIFIQUES À COUPURES OUEST / EST (5 arêtes logiques) ---
    {
      id: 'ANC-TYO',
      from: 'ANC',
      to: 'TYO',
      airlines: [],
      isTranspacific: true,
      stubs: [
        { origin: 'ANC', dest: 'TYO', mid: { lat: 56.0, lon: -172.0 }, border: { lat: 53.0, lon: -192.0 } },
        { origin: 'TYO', dest: 'ANC', mid: { lat: 44.0, lon: 168.0 }, border: { lat: 48.5, lon: 195.0 } }
      ]
    },
    {
      id: 'TYO-HNU',
      from: 'TYO',
      to: 'HNU',
      airlines: ['AA', 'QA', 'JA', 'BA'],
      isTranspacific: true,
      stubs: [
        { origin: 'TYO', dest: 'HNU', mid: { lat: 30.0, lon: 168.0 }, border: { lat: 26.5, lon: 195.0 } },
        { origin: 'HNU', dest: 'TYO', mid: { lat: 24.0, lon: -175.0 }, border: { lat: 25.5, lon: -192.0 } }
      ]
    },
    {
      id: 'SYD-HNU',
      from: 'SYD',
      to: 'HNU',
      airlines: ['AA', 'QA', 'JA'],
      isTranspacific: true,
      stubs: [
        { origin: 'SYD', dest: 'HNU', mid: { lat: -12.0, lon: 168.0 }, border: { lat: -2.0, lon: 195.0 } },
        { origin: 'HNU', dest: 'SYD', mid: { lat: 8.0, lon: -173.0 }, border: { lat: -1.0, lon: -192.0 } }
      ]
    },
    {
      id: 'SYD-PPT',
      from: 'SYD',
      to: 'PPT',
      airlines: ['QA', 'AI'],
      isTranspacific: true,
      stubs: [
        { origin: 'SYD', dest: 'PPT', mid: { lat: -27.0, lon: 171.0 }, border: { lat: -23.5, lon: 195.0 } },
        { origin: 'PPT', dest: 'SYD', mid: { lat: -20.0, lon: -170.0 }, border: { lat: -21.5, lon: -192.0 } }
      ]
    },
    {
      id: 'OAK-PPT',
      from: 'OAK',
      to: 'PPT',
      airlines: ['AI', 'AA'],
      isTranspacific: true,
      stubs: [
        { origin: 'OAK', dest: 'PPT', mid: { lat: -36.2, lon: 184.5 }, border: { lat: -35.5, lon: 195.0 } },
        { origin: 'PPT', dest: 'OAK', mid: { lat: -28.0, lon: -168.0 }, border: { lat: -33.5, lon: -192.0 } }
      ]
    }
  ];

  const BoardData = {
    PROJECT_META,
    BOARD_CONFIG,
    AIRLINES,
    COMPANY_INFO,
    JOINT_EUROPE_HUB,
    MAIN_AIRPORTS,
    SECONDARY_AIRPORTS,
    ALL_AIRPORTS,
    ROUTES
  };

  root.AirTrafic = root.AirTrafic || {};
  root.AirTrafic.BoardData = BoardData;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BoardData;
  }
})(typeof window !== 'undefined' ? window : globalThis);
