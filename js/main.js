/**
 * Point d'entrée principal du jeu Air Traffic (Nathan, 1974)
 * Initialise l'ensemble des sous-systèmes et lance la boucle de rendu.
 */

import { GameState } from './core/game-state.js';
import { GameEngine } from './core/game-engine.js';
import { SoundEffects } from './audio/sound-effects.js';
import { Camera } from './radar/camera.js';
import { RadarRenderer } from './radar/radar-renderer.js';
import { BotController } from './ai/bot-controller.js';
import { HudController } from './ui/hud-controller.js';
import { ModalController } from './ui/modal-controller.js';

function initGame() {
  const canvas = document.getElementById('radar-canvas');
  if (!canvas) {
    console.error('Canvas #radar-canvas introuvable.');
    return;
  }

  // 1. Initialisation des composants fondamentaux
  const state = new GameState();
  const audio = new SoundEffects();
  const camera = new Camera(canvas);
  const renderer = new RadarRenderer(canvas, camera, state, audio);
  const botController = new BotController();
  const engine = new GameEngine(state, botController, audio);

  // 2. Initialisation des contrôleurs d'interface
  const hud = new HudController(state, engine, audio, camera);
  const modals = new ModalController(state, engine, audio);

  // 3. Boucle d'animation principale pour le radar
  function renderLoop() {
    renderer.render();
    requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);

  // 4. Démarrage de la partie
  engine.startNewGame();

  // 5. Centrage initial de la caméra sur Paris / Europe
  setTimeout(() => {
    camera.focusOnGeo(49.0, 2.5, 1.4);
  }, 100);

  // Exposition pour débogage ou extensions futures
  window.AirTrafficGame = {
    state,
    engine,
    renderer,
    camera,
    audio
  };

  console.log('✈ Air Traffic (Nathan, 1974) initialisé avec succès.');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
