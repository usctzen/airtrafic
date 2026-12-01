/**
 * Modèle d'état réactif central (Game State)
 * Maintient l'état complet du jeu de manière prévisible et sérialisable.
 */

import { GAME_RULES, calculateTicketRevenue } from '../config/game-rules.js';
import { AIRPORTS } from '../config/airports.js';
import { ROUTES } from '../config/routes.js';
import { eventBus } from './event-bus.js';

export class GameState {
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
