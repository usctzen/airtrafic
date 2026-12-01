/**
 * Contrôleur d'interface HUD (DOM)
 * Connecte l'état du jeu au tableau de bord, aux volets tactiques et aux boutons d'action.
 */

import { AIRPORTS } from '../config/airports.js';
import { ROUTES, getConnectedAirports } from '../config/routes.js';
import { GAME_RULES } from '../config/game-rules.js';
import { eventBus } from '../core/event-bus.js';

export class HudController {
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
