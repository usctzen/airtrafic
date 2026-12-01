/**
 * Contrôleur des fenêtres modales et dialogues tactiques
 * Gère les modales de vol à vide, d'achat d'exclusivité, de cartes plan de vol et de fin de partie.
 */

import { AIRPORTS } from '../config/airports.js';
import { ROUTES, getConnectedAirports } from '../config/routes.js';
import { GAME_RULES } from '../config/game-rules.js';
import { eventBus } from '../core/event-bus.js';

export class ModalController {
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
