/**
 * AIR TRAFFIC (Nathan, 1974) - Étape 1
 * - LON et PAR réunis dans un MÊME CARRÉ DOUBLE (LON en haut en marron foncé, PAR en bas en bleu)
 * - Marron de LON bien distinct de l'orange de NYC
 * - NYC (Orange), DEL (Vert), TYO (Jaune), SYD (Violet) en carrés simples
 * - Zoom molette sur le pointeur & pan au clic-glisser
 */

// ==========================================
// 1. DÉFINITION DES AÉROPORTS ET COULEURS
// ==========================================
// Les 6 Aéroports Principaux (Bases des Compagnies)
const MAIN_AIRPORTS = [
  {
    code: 'LON',
    name: 'Londres',
    fullName: 'Londres',
    country: 'Royaume-Uni',
    airline: 'British Airways',
    lat: 51.4700,
    lon: -0.4543,
    color: '#4e230c', // Marron chocolat foncé bien distinct
    textColor: '#ffffff',
    colorName: 'Marron',
    isJoint: true,
    jointPosition: 'top',
    isMain: true
  },
  {
    code: 'PAR',
    name: 'Paris',
    fullName: 'Paris',
    country: 'France',
    airline: 'Air France',
    lat: 49.0097,
    lon: 2.5479,
    color: '#0077ff', // Bleu
    textColor: '#ffffff',
    colorName: 'Bleu',
    isJoint: true,
    jointPosition: 'bottom',
    isMain: true
  },
  {
    code: 'NYC',
    name: 'New York',
    fullName: 'New York',
    country: 'États-Unis',
    airline: 'American Airlines',
    lat: 40.6413,
    lon: -73.7781,
    color: '#ff6600', // Orange vif
    textColor: '#ffffff',
    colorName: 'Orange',
    isJoint: false,
    isMain: true
  },
  {
    code: 'DEL',
    name: 'Delhi',
    fullName: 'Delhi',
    country: 'Inde',
    airline: 'Air India',
    lat: 28.5562,
    lon: 77.1000,
    color: '#10b981', // Vert
    textColor: '#ffffff',
    colorName: 'Vert',
    isJoint: false,
    isMain: true
  },
  {
    code: 'TYO',
    name: 'Tokyo',
    fullName: 'Tokyo',
    country: 'Japon',
    airline: 'Japan Airlines',
    lat: 35.5494,
    lon: 139.7798,
    color: '#ffd000', // Jaune
    textColor: '#000000',
    colorName: 'Jaune',
    isJoint: false,
    isMain: true
  },
  {
    code: 'SYD',
    name: 'Sydney',
    fullName: 'Sydney',
    country: 'Australie',
    airline: 'Qantas',
    lat: -33.9399,
    lon: 151.1753,
    color: '#9933ff', // Violet
    textColor: '#ffffff',
    colorName: 'Violet',
    isJoint: false,
    isMain: true
  }
];

// Les 16 Autres Aéroports (Ronds blancs avec code en noir)
const SECONDARY_AIRPORTS = [
  { code: 'ANC', name: 'Anchorage', country: 'États-Unis (Alaska)', lat: 61.1743, lon: -149.9963, isMain: false },
  { code: 'HNU', name: 'Honolulu', country: 'États-Unis (Hawaï)', lat: 21.3187, lon: -157.9224, isMain: false },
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
  { code: 'PPT', name: 'Papeete', country: 'Polynésie Française', lat: -17.5534, lon: -149.6072, isMain: false },
  { code: 'PER', name: 'Perth', country: 'Australie', lat: -31.9403, lon: 115.9668, isMain: false },
  { code: 'OAK', name: 'Auckland', country: 'Nouvelle-Zélande', lat: -37.0082, lon: 174.7850, isMain: false }
];

// Liste combinée de tous les aéroports pour les recherches et interactions
const ALL_AIRPORTS = [...MAIN_AIRPORTS, ...SECONDARY_AIRPORTS];

// Position moyenne pour le carré combiné Europe (LON + PAR)
const JOINT_EUROPE_HUB = {
  lat: (51.4700 + 49.0097) / 2, // 50.24° N
  lon: (-0.4543 + 2.5479) / 2   // 1.05° E
};

// Fonction utilitaire pour récupérer les coordonnées GPS d'un aéroport par son code
function getAirportCoords(code) {
  if (code === 'LON' || code === 'PAR' || code === 'EUR') {
    return { lat: JOINT_EUROPE_HUB.lat, lon: JOINT_EUROPE_HUB.lon };
  }
  const ap = ALL_AIRPORTS.find(a => a.code === code);
  if (ap) return { lat: ap.lat, lon: ap.lon };
  return { lat: 0, lon: 0 };
}

// ==========================================
// Dictionnaire officiel des compagnies aériennes du jeu
const COMPANY_INFO = {
  AF: { code: 'AF', name: 'Air France', color: '#0077ff', colorName: 'Bleu', hub: 'PAR' },
  AA: { code: 'AA', name: 'American Airlines', color: '#ff6600', colorName: 'Orange', hub: 'NYC' },
  BA: { code: 'BA', name: 'British Airways', color: '#4e230c', colorName: 'Marron', hub: 'LON' },
  AI: { code: 'AI', name: 'Air India', color: '#10b981', colorName: 'Vert', hub: 'DEL' },
  JA: { code: 'JA', name: 'Japan Airlines', color: '#ffd000', colorName: 'Jaune', hub: 'TYO' },
  QA: { code: 'QA', name: 'Qantas', color: '#9933ff', colorName: 'Violet', hub: 'SYD' }
};

function getCompanyDetails(airlineOrCode) {
  if (!airlineOrCode) return null;
  if (COMPANY_INFO[airlineOrCode]) return COMPANY_INFO[airlineOrCode];
  const found = Object.values(COMPANY_INFO).find(c => c.name.toLowerCase() === String(airlineOrCode).toLowerCase());
  return found || null;
}

// Distance point (px, py) à segment [(x1, y1), (x2, y2)]
function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

// ==========================================
// 2. LIGNES AÉRIENNES (LARGEUR STANDARDISÉE 12px PRÊTE POUR LE MULTI-COULEURS)
// ==========================================
const ROUTE_TOTAL_WIDTH = 12; // Épaisseur uniforme pour toutes les routes
const COLOR_MAIN_ROUTE = '#0d131d'; // Noir d'encre plateau vintage

// Routes principales (Gratuites / Publiques / Sans royalties)
const MAIN_BLACK_ROUTES = [
  // LON/PAR ⇄ NYC
  {
    id: 'EUR-NYC',
    from: 'EUR',
    to: 'NYC',
    isFree: true,
    colors: [COLOR_MAIN_ROUTE]
  },
  // LON/PAR ⇄ DEL
  {
    id: 'EUR-DEL',
    from: 'EUR',
    to: 'DEL',
    isFree: true,
    colors: [COLOR_MAIN_ROUTE]
  },
  // NYC ⇄ ANC (Amérique du Nord)
  {
    id: 'NYC-ANC',
    from: 'NYC',
    to: 'ANC',
    isFree: true,
    colors: [COLOR_MAIN_ROUTE]
  },
  // DEL ⇄ HKG (Route des Indes / Asie du Sud-Est)
  {
    id: 'DEL-HKG',
    from: 'DEL',
    to: 'HKG',
    isFree: true,
    colors: [COLOR_MAIN_ROUTE]
  },
  // HKG ⇄ SYD (Kangaroo Route via Hong-Kong)
  {
    id: 'HKG-SYD',
    from: 'HKG',
    to: 'SYD',
    isFree: true,
    colors: [COLOR_MAIN_ROUTE]
  },
  // HKG ⇄ TYO (Route sans royalties Hong-Kong - Tokyo)
  {
    id: 'HKG-TYO',
    from: 'HKG',
    to: 'TYO',
    isFree: true,
    colors: [COLOR_MAIN_ROUTE]
  }
];

// Traversées Transpacifiques (avec coupures en 3 tirets vers les bords ouest et est du planisphère)
const PACIFIC_CUT_ROUTES = [
  // 1. ANC ⇄ TYO (Sans royalties - Noir)
  {
    from: 'ANC',
    to: 'TYO',
    dest: 'TYO',
    isFree: true,
    start: { lat: 61.1743, lon: -149.9963 }, // ANC (vers Ouest)
    mid: { lat: 56.0, lon: -170.0 },
    end: { lat: 53.0, lon: -180.0 },
    colors: [COLOR_MAIN_ROUTE]
  },
  {
    from: 'TYO',
    to: 'ANC',
    dest: 'ANC',
    isFree: true,
    start: { lat: 35.5494, lon: 139.7798 }, // TYO (vers Est)
    mid: { lat: 44.0, lon: 165.0 },
    end: { lat: 48.0, lon: 180.0 },
    colors: [COLOR_MAIN_ROUTE]
  },

  // 2. TYO ⇄ HNU (AA, QA, JA, BA - 4 couleurs)
  {
    from: 'TYO',
    to: 'HNU',
    dest: 'HNU',
    airlines: ['AA', 'QA', 'JA', 'BA'],
    start: { lat: 35.5494, lon: 139.7798 }, // TYO (vers Est)
    mid: { lat: 30.0, lon: 165.0 },
    end: { lat: 27.0, lon: 180.0 },
    colors: ['#ff6600', '#9933ff', '#ffd000', '#4e230c'] // AA, QA, JA, BA
  },
  {
    from: 'HNU',
    to: 'TYO',
    dest: 'TYO',
    airlines: ['AA', 'QA', 'JA', 'BA'],
    start: { lat: 21.3187, lon: -157.9224 }, // HNU (vers Ouest)
    mid: { lat: 24.0, lon: -173.0 },
    end: { lat: 25.0, lon: -180.0 },
    colors: ['#ff6600', '#9933ff', '#ffd000', '#4e230c'] // AA, QA, JA, BA
  },

  // 3. SYD ⇄ HNU (AA, QA, JA - 3 couleurs)
  {
    from: 'SYD',
    to: 'HNU',
    dest: 'HNU',
    airlines: ['AA', 'QA', 'JA'],
    start: { lat: -33.9399, lon: 151.1753 }, // SYD (vers Nord-Nord-Est / Tropiques)
    mid: { lat: -12.0, lon: 165.0 },
    end: { lat: -4.0, lon: 180.0 },
    colors: ['#ff6600', '#9933ff', '#ffd000'] // AA, QA, JA
  },
  {
    from: 'HNU',
    to: 'SYD',
    dest: 'SYD',
    airlines: ['AA', 'QA', 'JA'],
    start: { lat: 21.3187, lon: -157.9224 }, // HNU (vers Sud-Ouest / Équateur)
    mid: { lat: 8.0, lon: -170.0 },
    end: { lat: 0.0, lon: -180.0 },
    colors: ['#ff6600', '#9933ff', '#ffd000'] // AA, QA, JA
  },

  // 4. SYD ⇄ PPT (QA, AI - 2 couleurs)
  {
    from: 'SYD',
    to: 'PPT',
    dest: 'PPT',
    airlines: ['QA', 'AI'],
    start: { lat: -33.9399, lon: 151.1753 }, // SYD (vers Est / Pacifique Central)
    mid: { lat: -27.0, lon: 168.0 },
    end: { lat: -24.0, lon: 180.0 },
    colors: ['#9933ff', '#10b981'] // QA, AI
  },
  {
    from: 'PPT',
    to: 'SYD',
    dest: 'SYD',
    airlines: ['QA', 'AI'],
    start: { lat: -17.5534, lon: -149.6072 }, // PPT (vers Ouest)
    mid: { lat: -20.0, lon: -168.0 },
    end: { lat: -21.0, lon: -180.0 },
    colors: ['#9933ff', '#10b981'] // QA, AI
  },

  // 5. OAK ⇄ PPT (AI, AA - 2 couleurs)
  {
    from: 'OAK',
    to: 'PPT',
    dest: 'PPT',
    airlines: ['AI', 'AA'],
    start: { lat: -37.0082, lon: 174.7850 }, // OAK (vers Est-Sud-Est)
    mid: { lat: -37.5, lon: 178.5 },
    end: { lat: -37.5, lon: 180.0 },
    colors: ['#10b981', '#ff6600'] // AI, AA
  },
  {
    from: 'PPT',
    to: 'OAK',
    dest: 'OAK',
    airlines: ['AI', 'AA'],
    start: { lat: -17.5534, lon: -149.6072 }, // PPT (vers Sud-Ouest / Auckland)
    mid: { lat: -28.0, lon: -165.0 },
    end: { lat: -33.0, lon: -180.0 },
    colors: ['#10b981', '#ff6600'] // AI, AA
  }
];

// Routes à Royalties / Concessions de compagnies privées
const ROYALTY_ROUTES = [
  // --- 1. AMERICAN AIRLINES (Orange) ---
  // Ligne NYC ⇄ DKA ⇄ BZV ⇄ JOH
  {
    id: 'NYC-DKA',
    from: 'NYC',
    to: 'DKA',
    airline: 'American Airlines',
    colors: ['#ff6600'] // 1 bande Orange (12px)
  },
  {
    id: 'DKA-BZV',
    from: 'DKA',
    to: 'BZV',
    airline: 'American Airlines',
    colors: ['#ff6600'] // 1 bande Orange (12px)
  },
  {
    id: 'BZV-JOH',
    from: 'BZV',
    to: 'JOH',
    airline: 'American Airlines',
    colors: ['#ff6600'] // 1 bande Orange (12px)
  },
  // Ligne Pacifique Sud LAX ⇄ PPT ⇄ HNU
  {
    id: 'LAX-PPT',
    from: 'LAX',
    to: 'PPT',
    airline: 'American Airlines',
    colors: ['#ff6600'] // 1 bande Orange (12px)
  },
  {
    id: 'PPT-HNU',
    from: 'PPT',
    to: 'HNU',
    airline: 'American Airlines',
    colors: ['#ff6600'] // 1 bande Orange (12px)
  },
  // Ligne Caraïbes - Brésil PTP ⇄ RIO
  {
    id: 'PTP-RIO',
    from: 'PTP',
    to: 'RIO',
    airline: 'American Airlines',
    colors: ['#ff6600'] // 1 bande Orange (12px)
  },

  // --- 2. AIR FRANCE (Bleu) ---
  // Ligne PAR ⇄ DKA ⇄ RIO
  {
    id: 'PAR-DKA',
    from: 'PAR',
    to: 'DKA',
    airline: 'Air France',
    colors: ['#0077ff'] // 1 bande Bleue (12px)
  },
  {
    id: 'DKA-RIO',
    from: 'DKA',
    to: 'RIO',
    airline: 'Air France',
    colors: ['#0077ff'] // 1 bande Bleue (12px)
  },

  // Ligne NYC ⇄ MEX ⇄ PTP ⇄ LIM ⇄ BUE
  {
    id: 'NYC-MEX',
    from: 'NYC',
    to: 'MEX',
    airline: 'Air France',
    colors: ['#0077ff'] // 1 bande Bleue (12px)
  },
  {
    id: 'MEX-PTP',
    from: 'MEX',
    to: 'PTP',
    airline: 'Air France',
    colors: ['#0077ff'] // 1 bande Bleue (12px)
  },
  {
    id: 'PTP-LIM',
    from: 'PTP',
    to: 'LIM',
    airline: 'Air France',
    colors: ['#0077ff'] // 1 bande Bleue (12px)
  },
  {
    id: 'LIM-BUE',
    from: 'LIM',
    to: 'BUE',
    airline: 'Air France',
    colors: ['#0077ff'] // 1 bande Bleue (12px)
  },

  // --- 3. JAPAN AIRLINES (Jaune) ---
  // Ligne ANC ⇄ HNU (Pacifique Nord - Hawaï)
  {
    id: 'ANC-HNU',
    from: 'ANC',
    to: 'HNU',
    airline: 'Japan Airlines',
    colors: ['#ffd000'] // 1 bande Jaune (12px)
  },
  // Ligne TYO ⇄ SYD (Trans-Hémisphère Asie - Océanie)
  {
    id: 'TYO-SYD',
    from: 'TYO',
    to: 'SYD',
    airline: 'Japan Airlines',
    colors: ['#ffd000'] // 1 bande Jaune (12px)
  },

  // --- 4. AIR INDIA (Vert) ---
  // Ligne MOW ⇄ DEL (Moscou ⇄ Delhi)
  {
    id: 'MOW-DEL',
    from: 'MOW',
    to: 'DEL',
    airline: 'Air India',
    colors: ['#10b981'] // 1 bande Verte (12px)
  },
  // Ligne DEL ⇄ TNR (Delhi ⇄ Tananarive)
  {
    id: 'DEL-TNR',
    from: 'DEL',
    to: 'TNR',
    airline: 'Air India',
    colors: ['#10b981'] // 1 bande Verte (12px)
  },

  // --- 5. CONCESSIONS PARTAGÉES (MULTI-COMPAGNIES) ---
  // Ligne RIO ⇄ BUE (American Airlines Orange + Air France Bleu)
  {
    id: 'RIO-BUE',
    from: 'RIO',
    to: 'BUE',
    airlines: ['AA', 'AF'],
    colors: ['#ff6600', '#0077ff'] // 2 bandes de 6px (Orange + Bleu)
  },
  // Ligne LON/PAR ⇄ MOW (AF, QA, JA, AI, BA)
  {
    id: 'EUR-MOW',
    from: 'EUR',
    to: 'MOW',
    airlines: ['AF', 'QA', 'JA', 'AI', 'BA'],
    colors: ['#0077ff', '#9933ff', '#ffd000', '#10b981', '#4e230c'] // 5 bandes (2.4px chacune)
  },
  // Ligne MOW ⇄ TYO (AF, QA, JA, AI, BA)
  {
    id: 'MOW-TYO',
    from: 'MOW',
    to: 'TYO',
    airlines: ['AF', 'QA', 'JA', 'AI', 'BA'],
    colors: ['#0077ff', '#9933ff', '#ffd000', '#10b981', '#4e230c'] // 5 bandes (2.4px chacune)
  },
  // Ligne DEL ⇄ TYO (BA, JA, AI, QA)
  {
    id: 'DEL-TYO',
    from: 'DEL',
    to: 'TYO',
    airlines: ['BA', 'JA', 'AI', 'QA'],
    colors: ['#4e230c', '#ffd000', '#10b981', '#9933ff'] // 4 bandes de 3px chacune
  },
  // Ligne DEL ⇄ SIN (AF, QA, JA, AI, BA)
  {
    id: 'DEL-SIN',
    from: 'DEL',
    to: 'SIN',
    airlines: ['AF', 'QA', 'JA', 'AI', 'BA'],
    colors: ['#0077ff', '#9933ff', '#ffd000', '#10b981', '#4e230c'] // 5 bandes (2.4px chacune)
  },
  // Ligne TNR ⇄ PER (QA - Qantas Violet)
  {
    id: 'TNR-PER',
    from: 'TNR',
    to: 'PER',
    airline: 'Qantas',
    colors: ['#9933ff'] // 1 bande Violette (12px)
  },
  // Ligne PER ⇄ SYD (QA, JA, AI, BA, AA - 5 compagnies)
  {
    id: 'PER-SYD',
    from: 'PER',
    to: 'SYD',
    airlines: ['QA', 'JA', 'AI', 'BA', 'AA'],
    colors: ['#9933ff', '#ffd000', '#10b981', '#4e230c', '#ff6600'] // 5 bandes (2.4px chacune)
  },
  // Ligne SYD ⇄ OAK (AI, AA - 2 compagnies)
  {
    id: 'SYD-OAK',
    from: 'SYD',
    to: 'OAK',
    airlines: ['AI', 'AA'],
    colors: ['#10b981', '#ff6600'] // 2 bandes de 6px (Vert + Orange)
  },
  // Ligne DEL ⇄ JIB (AI, JA - 2 compagnies)
  {
    id: 'DEL-JIB',
    from: 'DEL',
    to: 'JIB',
    airlines: ['AI', 'JA'],
    colors: ['#10b981', '#ffd000'] // 2 bandes de 6px (Vert + Jaune)
  },
  // Ligne JIB ⇄ TNR (AF, BA - 2 compagnies)
  {
    id: 'JIB-TNR',
    from: 'JIB',
    to: 'TNR',
    airlines: ['AF', 'BA'],
    colors: ['#0077ff', '#4e230c'] // 2 bandes de 6px (Bleu + Marron)
  },
  // Ligne LON/PAR ⇄ JIB (AF, JA, AI, BA - 4 compagnies)
  {
    id: 'EUR-JIB',
    from: 'EUR',
    to: 'JIB',
    airlines: ['AF', 'JA', 'AI', 'BA'],
    colors: ['#0077ff', '#ffd000', '#10b981', '#4e230c'] // 4 bandes de 3px (Bleu + Jaune + Vert + Marron)
  },
  // Ligne JOH ⇄ TNR (BA, QA, AI - 3 compagnies)
  {
    id: 'JOH-TNR',
    from: 'JOH',
    to: 'TNR',
    airlines: ['BA', 'QA', 'AI'],
    colors: ['#4e230c', '#9933ff', '#10b981'] // 3 bandes de 4px (Marron + Violet + Vert)
  },
  // Ligne PTP ⇄ NYC (AA, BA - 2 compagnies)
  {
    id: 'PTP-NYC',
    from: 'PTP',
    to: 'NYC',
    airlines: ['AA', 'BA'],
    colors: ['#ff6600', '#4e230c'] // 2 bandes de 6px (Orange + Marron)
  },
  // Ligne NYC ⇄ LAX (QA, JA, AA/CA - 3 compagnies)
  {
    id: 'NYC-LAX',
    from: 'NYC',
    to: 'LAX',
    airlines: ['QA', 'JA', 'AA'],
    colors: ['#9933ff', '#ffd000', '#ff6600'] // 3 bandes de 4px (Violet + Jaune + Orange)
  },
  // Ligne MEX ⇄ PPT (QA - Qantas Violet)
  {
    id: 'MEX-PPT',
    from: 'MEX',
    to: 'PPT',
    airline: 'Qantas',
    colors: ['#9933ff'] // 1 bande Violette (12px)
  },
  // Ligne SIN ⇄ PER (BA, AI, QA - 3 compagnies)
  {
    id: 'SIN-PER',
    from: 'SIN',
    to: 'PER',
    airlines: ['BA', 'AI', 'QA'],
    colors: ['#4e230c', '#10b981', '#9933ff'] // 3 bandes de 4px (Marron + Vert + Violet)
  }
];

// Dimensions du planisphère monde virtuel (hauteur étirée pour donner de l'espace Nord-Sud)
const WORLD_WIDTH = 2400;
const WORLD_HEIGHT = 1650; // Plus grand pour étendre l'axe Nord-Sud
const MAX_LAT = 75;
const MIN_LAT = -65;

// ==========================================
// 2. CONVERSIONS CARTOGRAPHIQUES (GPS -> ÉCRAN)
// ==========================================

function geoToWorld(lat, lon) {
  const clampedLon = Math.max(-180, Math.min(180, lon));
  const wx = ((clampedLon + 180) / 360) * WORLD_WIDTH;

  const clampedLat = Math.max(MIN_LAT, Math.min(MAX_LAT, lat));
  const latRad = (clampedLat * Math.PI) / 180;
  const millerY = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * latRad));
  const maxMillerY = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * ((MAX_LAT * Math.PI) / 180)));
  const minMillerY = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * ((MIN_LAT * Math.PI) / 180)));
  
  const wy = ((maxMillerY - millerY) / (maxMillerY - minMillerY)) * WORLD_HEIGHT;

  return { x: wx, y: wy };
}

function worldToScreen(wx, wy, camera, screenW, screenH) {
  const sx = (wx - camera.x) * camera.zoom + screenW / 2;
  const sy = (wy - camera.y) * camera.zoom + screenH / 2;
  return { x: sx, y: sy };
}

function geoToScreen(lat, lon, camera, screenW, screenH) {
  const world = geoToWorld(lat, lon);
  return worldToScreen(world.x, world.y, camera, screenW, screenH);
}

function screenToGeo(sx, sy, camera, screenW, screenH) {
  const wx = (sx - screenW / 2) / camera.zoom + camera.x;
  const wy = (sy - screenH / 2) / camera.zoom + camera.y;

  const lon = (wx / WORLD_WIDTH) * 360 - 180;
  const maxMillerY = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * ((MAX_LAT * Math.PI) / 180)));
  const minMillerY = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * ((MIN_LAT * Math.PI) / 180)));
  const millerY = maxMillerY - (wy / WORLD_HEIGHT) * (maxMillerY - minMillerY);
  const latRad = (Math.atan(Math.exp(millerY / 1.25)) - Math.PI / 4) / 0.4;
  const lat = (latRad * 180) / Math.PI;

  return {
    lat: Math.max(-90, Math.min(90, lat)),
    lon: Math.max(-180, Math.min(180, lon))
  };
}

const CURSOR_PLANE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cdefs%3E%3Cfilter id='cs' x='-30%25' y='-30%25' width='160%25' height='160%25'%3E%3CfeDropShadow dx='2' dy='3' stdDeviation='1.5' flood-color='%23000000' flood-opacity='0.6'/%3E%3C/filter%3E%3C/defs%3E%3Cg filter='url(%23cs)'%3E%3Cpath d='M 3 3 L 28 11 L 17 17 Z' fill='%230033cc' stroke='%23001a66' stroke-width='0.8' stroke-linejoin='round'/%3E%3Cpath d='M 3 3 L 17 17 L 11 28 Z' fill='%230055ff' stroke='%230022aa' stroke-width='0.8' stroke-linejoin='round'/%3E%3Cpath d='M 4 4 L 22 9.5 L 14 13.5 Z' fill='%2388bbff' opacity='0.65'/%3E%3Cline x1='3' y1='3' x2='17' y2='17' stroke='%23ffffff' stroke-width='1' stroke-linecap='round'/%3E%3Cpath d='M 3 3 L 28 11 L 17 17 L 11 28 Z' fill='none' stroke='%2366aaff' stroke-width='0.8' stroke-linejoin='round'/%3E%3C/g%3E%3C/svg%3E") 3 3, default`;
const CURSOR_PLANE_HOVER = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cdefs%3E%3Cfilter id='csh' x='-30%25' y='-30%25' width='160%25' height='160%25'%3E%3CfeDropShadow dx='2' dy='3' stdDeviation='2' flood-color='%23ffd000' flood-opacity='0.8'/%3E%3C/filter%3E%3C/defs%3E%3Cg filter='url(%23csh)'%3E%3Cpath d='M 3 3 L 28 11 L 17 17 Z' fill='%230044ee' stroke='%23ffd000' stroke-width='1' stroke-linejoin='round'/%3E%3Cpath d='M 3 3 L 17 17 L 11 28 Z' fill='%230066ff' stroke='%23ffd000' stroke-width='1' stroke-linejoin='round'/%3E%3Cpath d='M 4 4 L 22 9.5 L 14 13.5 Z' fill='%23ffffff' opacity='0.75'/%3E%3Cline x1='3' y1='3' x2='17' y2='17' stroke='%23ffd000' stroke-width='1.2' stroke-linecap='round'/%3E%3Cpath d='M 3 3 L 28 11 L 17 17 L 11 28 Z' fill='none' stroke='%23ffd000' stroke-width='1.2' stroke-linejoin='round'/%3E%3C/g%3E%3C/svg%3E") 3 3, pointer`;

// ==========================================
// 3. APPLICATION RADAR
// ==========================================
class RadarApp {
  constructor() {
    this.canvas = document.getElementById('radar-canvas');
    this.ctx = this.canvas.getContext('2d');

    // Caméra (initialisée via resetView)
    this.camera = {
      x: WORLD_WIDTH / 2,
      y: WORLD_HEIGHT * 0.48,
      zoom: 1.0,
      minZoom: 0.4,
      maxZoom: 5.0
    };

    // État d'interaction
    this.isDragging = false;
    this.lastMouseX = 0;
    this.lastMouseY = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.hoveredAirport = null;
    this.hoveredRoute = null;

    this.initCanvasSize();
    this.resetView();
    this.bindEvents();
    this.startRenderLoop();
  }

  resetView() {
    this.camera.x = WORLD_WIDTH / 2;
    // Centrage vertical équilibré sur le barycentre des aéroports
    this.camera.y = WORLD_HEIGHT * 0.47;

    // Zoom calculé pour afficher l'ensemble de la carte avec de belles marges
    if (this.displayWidth && this.displayHeight) {
      const scaleX = (this.displayWidth - 80) / WORLD_WIDTH;
      const scaleY = (this.displayHeight - 90) / WORLD_HEIGHT;
      this.camera.zoom = Math.max(0.4, Math.min(scaleX, scaleY, 1.05));
    } else {
      this.camera.zoom = 0.95;
    }
  }

  initCanvasSize() {
    const resize = () => {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      this.displayWidth = rect.width;
      this.displayHeight = rect.height;
      this.canvas.width = Math.floor(rect.width * dpr);
      this.canvas.height = Math.floor(rect.height * dpr);
    };

    window.addEventListener('resize', resize);
    resize();
  }

  bindEvents() {
    const canvas = this.canvas;

    // Zoom molette centré sur le curseur
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      this.zoomAt(mouseX, mouseY, factor);
    }, { passive: false });

    // Pan (clic & glisser)
    canvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      this.isDragging = true;
      this.lastMouseX = e.clientX;
      this.lastMouseY = e.clientY;
      canvas.style.cursor = 'grabbing';
    });

    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;

      if (this.isDragging) {
        const dx = e.clientX - this.lastMouseX;
        const dy = e.clientY - this.lastMouseY;

        this.camera.x -= dx / this.camera.zoom;
        this.camera.y -= dy / this.camera.zoom;

        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }

      this.checkHover(this.mouseX, this.mouseY);
    });

    window.addEventListener('mouseup', () => {
      if (this.isDragging) {
        this.isDragging = false;
        canvas.style.cursor = (this.hoveredAirport || this.hoveredRoute) ? CURSOR_PLANE_HOVER : CURSOR_PLANE;
      }
    });

    // Boutons caméra
    document.getElementById('btn-zoom-in')?.addEventListener('click', () => {
      this.zoomAt(this.displayWidth / 2, this.displayHeight / 2, 1.3);
    });

    document.getElementById('btn-zoom-out')?.addEventListener('click', () => {
      this.zoomAt(this.displayWidth / 2, this.displayHeight / 2, 1 / 1.3);
    });

    document.getElementById('btn-reset')?.addEventListener('click', () => {
      this.resetView();
    });
  }

  zoomAt(sx, sy, factor) {
    const screenW = this.displayWidth;
    const screenH = this.displayHeight;

    const oldZoom = this.camera.zoom;
    const newZoom = Math.max(this.camera.minZoom, Math.min(this.camera.maxZoom, oldZoom * factor));

    if (newZoom === oldZoom) return;

    const worldX = (sx - screenW / 2) / oldZoom + this.camera.x;
    const worldY = (sy - screenH / 2) / oldZoom + this.camera.y;

    this.camera.x = worldX - (sx - screenW / 2) / newZoom;
    this.camera.y = worldY - (sy - screenH / 2) / newZoom;
    this.camera.zoom = newZoom;
  }

  checkHover(screenX, screenY) {
    let found = null;

    // 1. Vérification du carré combiné Europe (LON en haut / PAR en bas)
    const europePos = geoToScreen(JOINT_EUROPE_HUB.lat, JOINT_EUROPE_HUB.lon, this.camera, this.displayWidth, this.displayHeight);
    const boxW = 54;
    const boxH = 54;
    const left = europePos.x - boxW / 2;
    const top = europePos.y - boxH / 2;

    if (screenX >= left && screenX <= left + boxW && screenY >= top && screenY <= top + boxH) {
      if (screenY < top + boxH / 2) {
        found = MAIN_AIRPORTS.find(a => a.code === 'LON');
      } else {
        found = MAIN_AIRPORTS.find(a => a.code === 'PAR');
      }
    }

    // 2. Vérification des carrés simples principaux (NYC, DEL, TYO, SYD)
    if (!found) {
      const squareSize = 44;
      for (const airport of MAIN_AIRPORTS) {
        if (airport.isJoint) continue;
        const pos = geoToScreen(airport.lat, airport.lon, this.camera, this.displayWidth, this.displayHeight);
        if (
          Math.abs(pos.x - screenX) <= squareSize / 2 + 4 &&
          Math.abs(pos.y - screenY) <= squareSize / 2 + 4
        ) {
          found = airport;
          break;
        }
      }
    }

    // 3. Vérification des ronds secondaires (blancs)
    if (!found) {
      const hitRadius = 19;
      for (const airport of SECONDARY_AIRPORTS) {
        const pos = geoToScreen(airport.lat, airport.lon, this.camera, this.displayWidth, this.displayHeight);
        if (Math.hypot(pos.x - screenX, pos.y - screenY) <= hitRadius) {
          found = airport;
          break;
        }
      }
    }

    this.hoveredAirport = found;

    // 4. Vérification du survol d'une route (uniquement si aucun aéroport n'est survolé)
    let foundRoute = null;
    if (!found) {
      const threshold = ROUTE_TOTAL_WIDTH / 2 + 6;

      // a) Routes à royalties
      for (const route of ROYALTY_ROUTES) {
        const c1 = getAirportCoords(route.from);
        const c2 = getAirportCoords(route.to);
        const p1 = geoToScreen(c1.lat, c1.lon, this.camera, this.displayWidth, this.displayHeight);
        const p2 = geoToScreen(c2.lat, c2.lon, this.camera, this.displayWidth, this.displayHeight);
        if (distToSegment(screenX, screenY, p1.x, p1.y, p2.x, p2.y) <= threshold) {
          foundRoute = route;
          break;
        }
      }

      // b) Routes transpacifiques
      if (!foundRoute) {
        for (const cut of PACIFIC_CUT_ROUTES) {
          const pStart = geoToScreen(cut.start.lat, cut.start.lon, this.camera, this.displayWidth, this.displayHeight);
          const pMid = geoToScreen(cut.mid.lat, cut.mid.lon, this.camera, this.displayWidth, this.displayHeight);
          if (distToSegment(screenX, screenY, pStart.x, pStart.y, pMid.x, pMid.y) <= threshold) {
            foundRoute = cut;
            break;
          }
        }
      }

      // c) Routes principales noires gratuites
      if (!foundRoute) {
        for (const route of MAIN_BLACK_ROUTES) {
          const c1 = getAirportCoords(route.from);
          const c2 = getAirportCoords(route.to);
          const p1 = geoToScreen(c1.lat, c1.lon, this.camera, this.displayWidth, this.displayHeight);
          const p2 = geoToScreen(c2.lat, c2.lon, this.camera, this.displayWidth, this.displayHeight);
          if (distToSegment(screenX, screenY, p1.x, p1.y, p2.x, p2.y) <= threshold) {
            foundRoute = route;
            break;
          }
        }
      }
    }

    this.hoveredRoute = foundRoute;

    if (!this.isDragging) {
      this.canvas.style.cursor = (found || foundRoute) ? CURSOR_PLANE_HOVER : CURSOR_PLANE;
    }
  }

  // ==========================================
  // 4. RENDU VISUEL
  // ==========================================
  startRenderLoop() {
    const render = () => {
      this.draw();
      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);
  }

  draw() {
    const ctx = this.ctx;
    const w = this.displayWidth;
    const h = this.displayHeight;
    const dpr = window.devicePixelRatio || 1;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fond bleu plateau vintage épuré
    ctx.fillStyle = '#18283e';
    ctx.fillRect(0, 0, w, h);

    // 1. Dessiner les LIGNES AÉRIENNES (sous les aéroports)
    this.drawMainRoutes(ctx, w, h);

    // 2. Dessiner les AÉROPORTS SECONDAIRES (Ronds blancs avec code noir)
    this.drawSecondaryAirports(ctx, w, h);

    // 3. Dessiner le CARRÉ COMBINÉ Europe (LON en haut, PAR en bas)
    this.drawJointEuropeSquare(ctx, w, h);

    // 4. Dessiner les CARRÉS SIMPLES (NYC, DEL, TYO, SYD)
    this.drawSingleAirports(ctx, w, h);

    // 5. Infobulle au survol (Aéroport prioritaire, puis Route)
    if (this.hoveredAirport) {
      this.drawTooltip(ctx, this.hoveredAirport, w, h);
    } else if (this.hoveredRoute) {
      this.drawRouteTooltip(ctx, this.hoveredRoute, w, h);
    }

    // 6. Statut coordonnées & Zoom
    this.drawStatusOverlay(ctx, w, h);

    ctx.restore();
  }

  /**
   * Dessine les 16 aéroports secondaires sous forme de ronds blancs avec leur code en noir
   */
  drawSecondaryAirports(ctx, w, h) {
    ctx.save();

    for (const airport of SECONDARY_AIRPORTS) {
      const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);
      const isHovered = this.hoveredAirport && this.hoveredAirport.code === airport.code;

      // Rayon agrandi des ronds blancs
      const radius = isHovered ? 21 : 18;

      if (isHovered) {
        ctx.shadowColor = 'rgba(255, 255, 255, 0.9)';
        ctx.shadowBlur = 12;
      } else {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 3;
      }

      // Disque blanc
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Bordure noire
      ctx.strokeStyle = isHovered ? '#00d2ff' : '#0d131d';
      ctx.lineWidth = isHovered ? 2.5 : 2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Code aéroport en NOIR à l'intérieur
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#000000';
      ctx.font = isHovered ? 'bold 13px "Share Tech Mono", monospace' : 'bold 11px "Share Tech Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(airport.code, pos.x, pos.y + 0.5);
    }

    ctx.restore();
  }

  /**
   * Dessine un tronçon de route avec épaisseur uniforme standard (divisible en 1, 2, 3 ou 4 bandes de couleur)
   */
  drawRouteRibbon(ctx, p1, p2, colors = [COLOR_MAIN_ROUTE], totalWidth = ROUTE_TOTAL_WIDTH) {
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;

    const ux = dx / len;
    const uy = dy / len;
    const nx = -uy;
    const ny = ux;
    const n = colors.length;

    if (n === 1) {
      ctx.strokeStyle = colors[0];
      ctx.lineWidth = totalWidth;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    } else {
      const stripeW = totalWidth / n;
      for (let i = 0; i < n; i++) {
        const offset = -totalWidth / 2 + (i + 0.5) * stripeW;
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = stripeW;
        ctx.beginPath();
        ctx.moveTo(p1.x + nx * offset, p1.y + ny * offset);
        ctx.lineTo(p2.x + nx * offset, p2.y + ny * offset);
        ctx.stroke();
      }
    }
  }

  /**
   * Dessine un tiret/point multi-bandes de largeur uniforme aux extrémités arrondies
   */
  drawRouteDash(ctx, pMid, uX, uY, nx, ny, startDist, length, colors, totalWidth = ROUTE_TOTAL_WIDTH) {
    const n = colors.length;
    ctx.save();
    ctx.lineCap = 'round'; // Points de suspension arrondis
    ctx.lineJoin = 'round';

    if (n === 1) {
      ctx.strokeStyle = colors[0];
      ctx.lineWidth = totalWidth;
      ctx.beginPath();
      ctx.moveTo(pMid.x + uX * startDist, pMid.y + uY * startDist);
      ctx.lineTo(pMid.x + uX * (startDist + length), pMid.y + uY * (startDist + length));
      ctx.stroke();
    } else {
      const stripeW = totalWidth / n;
      for (let i = 0; i < n; i++) {
        const offset = -totalWidth / 2 + (i + 0.5) * stripeW;
        ctx.strokeStyle = colors[i];
        ctx.lineWidth = stripeW;
        ctx.beginPath();
        ctx.moveTo(pMid.x + uX * startDist + nx * offset, pMid.y + uY * startDist + ny * offset);
        ctx.lineTo(pMid.x + uX * (startDist + length) + nx * offset, pMid.y + uY * (startDist + length) + ny * offset);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /**
   * Surligne la route activement survolée
   */
  drawRouteHighlight(ctx, route, w, h) {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.4)';
    ctx.lineWidth = ROUTE_TOTAL_WIDTH + 8;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#00d2ff';
    ctx.shadowBlur = 12;

    if (route.start && route.mid) {
      const pStart = geoToScreen(route.start.lat, route.start.lon, this.camera, w, h);
      const pMid = geoToScreen(route.mid.lat, route.mid.lon, this.camera, w, h);
      ctx.beginPath();
      ctx.moveTo(pStart.x, pStart.y);
      ctx.lineTo(pMid.x, pMid.y);
      ctx.stroke();
    } else if (route.from && route.to) {
      const c1 = getAirportCoords(route.from);
      const c2 = getAirportCoords(route.to);
      const p1 = geoToScreen(c1.lat, c1.lon, this.camera, w, h);
      const p2 = geoToScreen(c2.lat, c2.lon, this.camera, w, h);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Dessine l'ensemble des routes principales
   */
  drawMainRoutes(ctx, w, h) {
    ctx.save();
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'miter';

    // 0. Surlignage de la route survolée
    if (this.hoveredRoute) {
      this.drawRouteHighlight(ctx, this.hoveredRoute, w, h);
    }

    // 1. Lignes directes principales noires (gratuites)
    for (const route of MAIN_BLACK_ROUTES) {
      const c1 = getAirportCoords(route.from);
      const c2 = getAirportCoords(route.to);
      const p1 = geoToScreen(c1.lat, c1.lon, this.camera, w, h);
      const p2 = geoToScreen(c2.lat, c2.lon, this.camera, w, h);
      this.drawRouteRibbon(ctx, p1, p2, route.colors, ROUTE_TOTAL_WIDTH);
    }

    // 2. Lignes à royalties / concessions de compagnies (ex: American Airlines Orange)
    for (const route of ROYALTY_ROUTES) {
      const c1 = getAirportCoords(route.from);
      const c2 = getAirportCoords(route.to);
      const p1 = geoToScreen(c1.lat, c1.lon, this.camera, w, h);
      const p2 = geoToScreen(c2.lat, c2.lon, this.camera, w, h);
      this.drawRouteRibbon(ctx, p1, p2, route.colors, ROUTE_TOTAL_WIDTH);
    }

    // 3. Lignes Transpacifiques à coupures : segment plein + 3 petits pointillés arrondis + libellé orienté
    for (const cutRoute of PACIFIC_CUT_ROUTES) {
      const pStart = geoToScreen(cutRoute.start.lat, cutRoute.start.lon, this.camera, w, h);
      const pMid = geoToScreen(cutRoute.mid.lat, cutRoute.mid.lon, this.camera, w, h);
      const pEnd = geoToScreen(cutRoute.end.lat, cutRoute.end.lon, this.camera, w, h);

      // Segment plein
      this.drawRouteRibbon(ctx, pStart, pMid, cutRoute.colors, ROUTE_TOTAL_WIDTH);

      // Vecteurs directeurs
      const dx = pEnd.x - pMid.x;
      const dy = pEnd.y - pMid.y;
      const len = Math.hypot(dx, dy);

      if (len > 0) {
        const uX = dx / len;
        const uY = dy / len;
        const nx = -uY;
        const ny = uX;
        const dashLen = 7; // Pointillés réduits et élégants
        const dashGap = 7;

        // 3 petits pointillés arrondis
        for (let i = 0; i < 3; i++) {
          const startDist = (i + 1) * dashGap + i * dashLen;
          this.drawRouteDash(ctx, pMid, uX, uY, nx, ny, startDist, dashLen, cutRoute.colors, ROUTE_TOTAL_WIDTH);
        }

        // Libellé orienté "vers [AEROPORT]"
        if (cutRoute.dest) {
          const destAp = ALL_AIRPORTS.find(a => a.code === cutRoute.dest) || { name: cutRoute.dest, code: cutRoute.dest };
          const labelText = `vers ${destAp.name.toUpperCase()} [${destAp.code}]`;

          const endDist = 3 * (dashGap + dashLen) + 12;
          const textX = pMid.x + uX * endDist;
          const textY = pMid.y + uY * endDist;

          let angle = Math.atan2(uY, uX);
          let align = 'left';

          // Retourner le texte de 180° s'il pointe vers l'ouest pour qu'il ne soit jamais à l'envers
          if (angle > Math.PI / 2 || angle < -Math.PI / 2) {
            angle += Math.PI;
            align = 'right';
          }

          ctx.save();
          ctx.translate(textX, textY);
          ctx.rotate(angle);
          ctx.font = 'bold 10px "Share Tech Mono", monospace';
          ctx.fillStyle = '#bce2f5';
          ctx.shadowColor = 'rgba(8, 16, 28, 0.95)';
          ctx.shadowBlur = 4;
          ctx.textAlign = align;
          ctx.textBaseline = 'middle';
          ctx.fillText(labelText, 0, 0);
          ctx.restore();
        }
      }
    }

    ctx.restore();
  }

  /**
   * Dessine le carré double pour Londres (haut / marron) et Paris (bas / bleu)
   */
  drawJointEuropeSquare(ctx, w, h) {
    const pos = geoToScreen(JOINT_EUROPE_HUB.lat, JOINT_EUROPE_HUB.lon, this.camera, w, h);
    const lonAirport = MAIN_AIRPORTS.find(a => a.code === 'LON');
    const parAirport = MAIN_AIRPORTS.find(a => a.code === 'PAR');

    const isLonHovered = this.hoveredAirport && this.hoveredAirport.code === 'LON';
    const isParHovered = this.hoveredAirport && this.hoveredAirport.code === 'PAR';
    const isJointHovered = isLonHovered || isParHovered;

    // Dimensions plus grandes du carré double
    const boxW = isJointHovered ? 60 : 54;
    const boxH = isJointHovered ? 60 : 54;
    const halfW = boxW / 2;
    const halfH = boxH / 2;
    const left = pos.x - halfW;
    const top = pos.y - halfH;

    ctx.save();

    // Ombre de surbrillance
    if (isJointHovered) {
      ctx.shadowColor = isLonHovered ? lonAirport.color : parAirport.color;
      ctx.shadowBlur = 14;
    } else {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 4;
    }

    // Moitié supérieure : LON (Marron)
    ctx.fillStyle = lonAirport.color;
    ctx.fillRect(left, top, boxW, halfH);

    // Moitié inférieure : PAR (Bleu)
    ctx.fillStyle = parAirport.color;
    ctx.fillRect(left, top + halfH, boxW, halfH);

    // Ligne de séparation médiane
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(left, top + halfH);
    ctx.lineTo(left + boxW, top + halfH);
    ctx.stroke();

    // Bordure globale du carré
    ctx.strokeStyle = isJointHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = isJointHovered ? 2.5 : 2;
    ctx.strokeRect(left, top, boxW, boxH);

    // Textes internes LON / PAR
    ctx.font = 'bold 13px "Share Tech Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // LON
    ctx.fillStyle = '#ffffff';
    ctx.fillText('LON', pos.x, top + halfH / 2);

    // PAR
    ctx.fillStyle = '#ffffff';
    ctx.fillText('PAR', pos.x, top + halfH + halfH / 2);

    ctx.restore();
  }

  /**
   * Dessine les 4 autres aéroports principaux sous forme de carrés simples
   */
  drawSingleAirports(ctx, w, h) {
    ctx.save();

    for (const airport of MAIN_AIRPORTS) {
      if (airport.isJoint) continue;

      const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);
      const isHovered = this.hoveredAirport && this.hoveredAirport.code === airport.code;

      // Taille du carré
      const size = isHovered ? 50 : 44;
      const halfSize = size / 2;

      if (isHovered) {
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 14;
      } else {
        ctx.shadowColor = airport.color;
        ctx.shadowBlur = 6;
      }

      // Remplissage
      ctx.fillStyle = airport.color;
      ctx.fillRect(pos.x - halfSize, pos.y - halfSize, size, size);

      // Contour
      ctx.strokeStyle = isHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = isHovered ? 2.5 : 2;
      ctx.strokeRect(pos.x - halfSize, pos.y - halfSize, size, size);

      // Code à l'intérieur du carré
      ctx.font = 'bold 15px "Share Tech Mono", monospace';
      ctx.fillStyle = airport.textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(airport.code, pos.x, pos.y);
    }

    ctx.restore();
  }

  drawTooltip(ctx, airport, w, h) {
    const isJoint = airport.isJoint;
    const targetLat = isJoint ? JOINT_EUROPE_HUB.lat : airport.lat;
    const targetLon = isJoint ? JOINT_EUROPE_HUB.lon : airport.lon;

    const pos = geoToScreen(targetLat, targetLon, this.camera, w, h);
    const boxW = 185;
    const boxH = airport.isMain ? 64 : 46;
    let boxX = pos.x + 22;
    let boxY = pos.y - 30;

    if (boxX + boxW > w - 10) boxX = pos.x - boxW - 22;
    if (boxY < 10) boxY = 10;
    if (boxY + boxH > h - 10) boxY = h - boxH - 10;

    const themeColor = airport.color || '#00d2ff';

    ctx.save();
    ctx.fillStyle = 'rgba(8, 16, 28, 0.96)';
    ctx.strokeStyle = themeColor;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = themeColor;
    ctx.shadowBlur = 8;

    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    ctx.font = 'bold 12px "Share Tech Mono", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(`${airport.name} [${airport.code}]`, boxX + 10, boxY + 18);

    ctx.font = '11px "Share Tech Mono", monospace';
    if (airport.isMain) {
      ctx.fillStyle = themeColor;
      ctx.fillText(`${airport.airline}`, boxX + 10, boxY + 34);
      ctx.fillStyle = '#82a8c3';
      ctx.fillText(`Hub ${airport.colorName} (${airport.country})`, boxX + 10, boxY + 50);
    } else {
      ctx.fillStyle = '#82a8c3';
      ctx.fillText(`${airport.country}`, boxX + 10, boxY + 34);
    }

    ctx.restore();
  }

  /**
   * Infobulle affichant les détails d'une route et les compagnies qui perçoivent les royalties
   */
  drawRouteTooltip(ctx, route, w, h) {
    const fromAp = ALL_AIRPORTS.find(a => a.code === route.from) || (route.from === 'EUR' ? { name: 'Londres/Paris', code: 'LON/PAR' } : { name: route.from, code: route.from });
    const toAp = ALL_AIRPORTS.find(a => a.code === route.to) || (route.to === 'EUR' ? { name: 'Londres/Paris', code: 'LON/PAR' } : { name: route.to, code: route.to });

    const title = `${fromAp.name} ⇄ ${toAp.name}`;
    const codeLine = `Liaison : ${fromAp.code} ⇄ ${toAp.code}`;

    // Extraire les compagnies propriétaires
    const airlinesList = [];
    if (route.airlines && Array.isArray(route.airlines)) {
      for (const item of route.airlines) {
        const det = getCompanyDetails(item);
        if (det && !airlinesList.some(a => a.code === det.code)) {
          airlinesList.push(det);
        }
      }
    } else if (route.airline) {
      const det = getCompanyDetails(route.airline);
      if (det) airlinesList.push(det);
    }

    const isFree = route.isFree || airlinesList.length === 0;
    const boxW = 205;
    const boxH = isFree ? 62 : 56 + airlinesList.length * 20;

    let boxX = this.mouseX + 18;
    let boxY = this.mouseY - 25;

    if (boxX + boxW > w - 10) boxX = this.mouseX - boxW - 18;
    if (boxY < 10) boxY = 10;
    if (boxY + boxH > h - 10) boxY = h - boxH - 10;

    const themeColor = (!isFree && airlinesList.length === 1) ? airlinesList[0].color : '#00d2ff';

    ctx.save();
    ctx.fillStyle = 'rgba(8, 16, 28, 0.96)';
    ctx.strokeStyle = themeColor;
    ctx.lineWidth = 1.5;
    ctx.shadowColor = themeColor;
    ctx.shadowBlur = 10;

    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Titre de la route
    ctx.font = 'bold 12px "Share Tech Mono", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(title, boxX + 12, boxY + 18);

    ctx.font = '11px "Share Tech Mono", monospace';
    ctx.fillStyle = '#82a8c3';
    ctx.fillText(codeLine, boxX + 12, boxY + 33);

    if (isFree) {
      ctx.font = 'bold 11px "Share Tech Mono", monospace';
      ctx.fillStyle = '#00ffcc';
      ctx.fillText('● LIGNE GRATUITE (0 ROYALTY)', boxX + 12, boxY + 50);
    } else {
      ctx.font = 'bold 10px "Share Tech Mono", monospace';
      ctx.fillStyle = '#ffd000';
      ctx.fillText('ROYALTIES VERSÉES À :', boxX + 12, boxY + 49);

      ctx.font = '11px "Share Tech Mono", monospace';
      airlinesList.forEach((comp, idx) => {
        const itemY = boxY + 68 + idx * 20;
        // Pastille carrée de couleur de la compagnie
        ctx.fillStyle = comp.color;
        ctx.fillRect(boxX + 12, itemY - 9, 10, 10);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(boxX + 12, itemY - 9, 10, 10);

        // Nom officiel de la compagnie (sans mention de couleur)
        ctx.fillStyle = '#ffffff';
        ctx.fillText(`${comp.name}`, boxX + 28, itemY);
      });
    }

    ctx.restore();
  }

  drawStatusOverlay(ctx, w, h) {
    ctx.save();
    const geo = screenToGeo(this.mouseX, this.mouseY, this.camera, w, h);
    ctx.font = '11px "Share Tech Mono", monospace';
    ctx.fillStyle = 'rgba(0, 210, 255, 0.65)';

    // Coordonnées & Zoom à gauche
    ctx.textAlign = 'left';
    const latStr = `${Math.abs(geo.lat).toFixed(2)}°${geo.lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(geo.lon).toFixed(2)}°${geo.lon >= 0 ? 'E' : 'W'}`;
    ctx.fillText(`CURSEUR: ${latStr} ${lonStr}  |  ZOOM: ${(this.camera.zoom * 100).toFixed(0)}%`, 20, h - 20);

    // Mention de crédits au milieu de l'écran sur la même ligne
    ctx.textAlign = 'center';
    ctx.fillText('SUR UNE IDÉE DE ZEVIOKKE • ÉCRITURE PAR GOOGLE ANTIGRAVITY', w / 2, h - 20);

    ctx.restore();
  }
}

// Initialisation
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new RadarApp());
} else {
  new RadarApp();
}
