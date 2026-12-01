/**
 * Règles, Constantes économiques et Cartes de Plan de Vol
 * Basé sur le jeu de plateau Air Traffic (Nathan, 1974)
 */

export const GAME_RULES = {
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
export const FLIGHT_PLAN_CARDS = [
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
export function calculateTicketRevenue(passengersCount, distanceKm) {
  const pricePerPax = Math.max(
    GAME_RULES.MIN_TICKET_PRICE_PER_PAX,
    Math.round(distanceKm * GAME_RULES.BASE_TICKET_PRICE_PER_KM)
  );
  return passengersCount * pricePerPax;
}

/**
 * Tire une carte Plan de Vol aléatoire du paquet
 */
export function drawFlightPlanCard() {
  const index = Math.floor(Math.random() * FLIGHT_PLAN_CARDS.length);
  return { ...FLIGHT_PLAN_CARDS[index] };
}
