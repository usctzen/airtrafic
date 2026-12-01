/**
 * Contrôleur d'Intelligence Artificielle (Bots IA)
 * Simule les prises de décision tactiques des compagnies aériennes concurrentes.
 */

import { GAME_RULES, calculateTicketRevenue } from '../config/game-rules.js';
import { findRoute, getConnectedAirports, ROUTES } from '../config/routes.js';
import { AIRPORTS } from '../config/airports.js';

export class BotController {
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
