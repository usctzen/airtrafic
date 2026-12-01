/**
 * Moteur de jeu et Machine à États du tour par tour
 * Gère l'exécution des vols, les calculs économiques, les cartes météo/hasard et les victoires.
 */

import { GAME_RULES, drawFlightPlanCard, calculateTicketRevenue } from '../config/game-rules.js';
import { AIRPORTS } from '../config/airports.js';
import { ROUTES, findRoute, getConnectedAirports } from '../config/routes.js';
import { eventBus } from './event-bus.js';

export class GameEngine {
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
