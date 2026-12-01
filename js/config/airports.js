/**
 * Base de données des 6 aéroports officiels du jeu Air Traffic (Nathan, 1974)
 * PAR (Paris), LON (Londres), NYC (New York), DEL (Delhi), TYO (Tokyo), SYD (Sydney)
 * Coordonnées géographiques réelles (Latitude / Longitude en degrés décimaux)
 */

export const AIRPORTS = {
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
