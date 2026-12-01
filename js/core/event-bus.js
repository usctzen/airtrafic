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

export const eventBus = new EventBus();
