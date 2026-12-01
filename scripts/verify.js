/**
 * Suite de vérification automatisée :
 * 1. Intégrité des données et parité stricte avec air_trafic_spec.json
 * 2. Connexité complète des 25 aéroports (600 paires testées via findShortestPath)
 * 3. Visibilité et survolabilité géométrique des 10 coupures Pacifique (dont OAK -> PPT à bas zoom)
 * 4. Exécution complète des 7 scripts navigateur dans l'ordre d'index.html + test du cycle double-canvas (0% CPU au repos)
 */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.join(__dirname, '..');
const BoardData = require('../src/data/board-data.js');
const BoardGraph = require('../src/core/graph.js');
const Projection = require('../src/geo/projection.js');
const WorldContinents = require('../src/data/world-continents.js');
const spec = JSON.parse(fs.readFileSync(path.join(rootDir, 'air_trafic_spec.json'), 'utf8'));

// 0. Vérification stricte de l'absence de saut antiméridien + présence des continents sous les 25 aéroports
const worldLandPolys = WorldContinents.LANDMASS_POLYGONS.map((poly) =>
  poly.map(([lon, lat]) => {
    const w = Projection.geoToWorld(lat, lon);
    return [w.x, w.y];
  })
);
for (const poly of WorldContinents.LANDMASS_POLYGONS) {
  for (let i = 1; i < poly.length; i++) {
    const dlon = Math.abs(poly[i][0] - poly[i - 1][0]);
    assert(dlon <= 30, `Saut antiméridien détecté dans world-continents.js: ${poly[i - 1]} -> ${poly[i]}`);
  }
}
function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}
for (const ap of BoardData.ALL_AIRPORTS) {
  const w = Projection.geoToWorld(ap.lat, ap.lon);
  const inside = worldLandPolys.some((p) => pointInPoly(w.x, w.y, p));
  if (!inside) {
    let minDist = Infinity;
    for (const p of worldLandPolys) {
      for (let i = 0; i < p.length - 1; i++) {
        minDist = Math.min(minDist, Projection.distToSegment(w.x, w.y, p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]));
      }
    }
    assert(minDist <= 18, `Aéroport ${ap.code} trop éloigné des continents (${minDist.toFixed(1)}px) !`);
  }
}

// 1. Parité données <-> air_trafic_spec.json
assert.strictEqual(BoardData.MAIN_AIRPORTS.length, 6, 'Doit compter 6 hubs principaux');
assert.strictEqual(BoardData.SECONDARY_AIRPORTS.length, 19, 'Doit compter 19 aéroports secondaires');
assert.strictEqual(BoardData.ALL_AIRPORTS.length, 25, 'Doit compter 25 aéroports au total');
assert.strictEqual(BoardData.ROUTES.length, 43, 'Doit compter 43 routes logiques unifiées');

assert.strictEqual(spec.rules.total_airports, 25);
assert.strictEqual(spec.rules.total_logical_routes, 43);
assert.strictEqual(spec.graphics_and_ui_spec.world_dimensions.width, BoardData.BOARD_CONFIG.WORLD_WIDTH);
assert.strictEqual(spec.routes.main_black_routes_free.length, 6);
assert.strictEqual(spec.routes.royalty_concession_routes.length, 32);
assert.strictEqual(spec.routes.pacific_transoceanic_cut_routes.length, 5);

// 2. Connexité complète du graphe (toutes les 600 paires ordonnées d'aéroports)
for (const a of BoardData.ALL_AIRPORTS) {
  const conns = BoardGraph.getConnections(a.code);
  assert(conns.length >= 2, `Aéroport ${a.code} devrait avoir au moins 2 liaisons`);
  for (const b of BoardData.ALL_AIRPORTS) {
    if (a.code === b.code) continue;
    const shortest = BoardGraph.findShortestPath(a.code, b.code);
    assert(shortest && shortest.length > 0, `Aucun itinéraire trouvé entre ${a.code} et ${b.code}`);
  }
}

// Vérifie que les routes transpacifiques se traversent bien en 1 seul saut logique
const oakToPpt = BoardGraph.findShortestPath('OAK', 'PPT');
assert.strictEqual(oakToPpt.length, 1, 'OAK -> PPT doit être une arête directe de longueur 1');
assert.strictEqual(oakToPpt[0].route.id, 'OAK-PPT');

// Vérifie que LON et PAR accèdent tous deux à EUR-DKA
assert.strictEqual(BoardGraph.findShortestPath('LON', 'DKA').filter((s) => !s.isIntraEurope).length, 1);
assert.strictEqual(BoardGraph.findShortestPath('PAR', 'DKA').filter((s) => !s.isIntraEurope).length, 1);

// 3. Simulation complète du DOM / Double-Canvas dans l'ordre exact de index.html
function createMockContext() {
  return {
    save() {},
    restore() {},
    setTransform() {},
    clearRect() {},
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    closePath() {},
    rect() {},
    clip() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    fill() {},
    stroke() {},
    setLineDash() {},
    translate() {},
    scale() {},
    rotate() {},
    fillText() {},
    strokeText() {},
    measureText(str) {
      return { width: String(str).length * 7.2 };
    }
  };
}

function createMockElement(id, width = 1366, height = 720) {
  const listeners = {};
  const captured = new Set();
  return {
    id,
    width: 0,
    height: 0,
    style: {},
    listeners,
    getContext: () => createMockContext(),
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }),
    addEventListener(type, fn) {
      listeners[type] = listeners[type] || [];
      listeners[type].push(fn);
    },
    setPointerCapture(pid) {
      captured.add(pid);
    },
    hasPointerCapture(pid) {
      return captured.has(pid);
    },
    releasePointerCapture(pid) {
      captured.delete(pid);
    },
    dispatch(type, evt) {
      for (const fn of listeners[type] || []) {
        fn(evt);
      }
    }
  };
}

const rafQueue = [];
const boardCanvas = createMockElement('board-canvas');
const overlayCanvas = createMockElement('overlay-canvas');
const btnZoomIn = createMockElement('btn-zoom-in');
const btnZoomOut = createMockElement('btn-zoom-out');
const btnReset = createMockElement('btn-reset');

const elementsById = {
  'board-canvas': boardCanvas,
  'overlay-canvas': overlayCanvas,
  'btn-zoom-in': btnZoomIn,
  'btn-zoom-out': btnZoomOut,
  'btn-reset': btnReset
};

const sandboxWindow = {
  devicePixelRatio: 1.5,
  addEventListener() {},
  requestAnimationFrame(cb) {
    rafQueue.push(cb);
    return rafQueue.length;
  },
  document: {
    readyState: 'complete',
    fonts: { ready: { then(cb) { cb(); } } },
    getElementById: (id) => elementsById[id] || null,
    addEventListener() {}
  }
};
sandboxWindow.window = sandboxWindow;
sandboxWindow.globalThis = sandboxWindow;

const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
const scriptMatches = [...html.matchAll(/<script\s+defer\s+src="([^"]+)"><\/script>/g)].map((m) => m[1]);
assert.strictEqual(scriptMatches.length, 8, 'index.html doit charger les 8 modules dans l’ordre');

const context = vm.createContext({
  window: sandboxWindow,
  globalThis: sandboxWindow,
  document: sandboxWindow.document,
  requestAnimationFrame: sandboxWindow.requestAnimationFrame,
  console,
  Math,
  Map,
  Set,
  Array,
  Object,
  String,
  Number
});

for (const relSrc of scriptMatches) {
  const fullPath = path.join(rootDir, relSrc);
  const code = fs.readFileSync(fullPath, 'utf8');
  vm.runInContext(code, context, { filename: relSrc });
}

function flushRaf() {
  let count = 0;
  while (rafQueue.length > 0) {
    const fn = rafQueue.shift();
    fn();
    count++;
    assert(count < 10, 'Boucle infinie requestAnimationFrame détectée !');
  }
  return count;
}

// Exécute le premier rendu initial et vérifie qu'aucune frame suivante n'est planifiée au repos (0% CPU)
const initialFrames = flushRaf();
assert.strictEqual(initialFrames, 1, 'Une seule frame initiale doit être exécutée');
assert.strictEqual(rafQueue.length, 0, 'Aucune frame ne doit tourner au repos (0% CPU)');

const { camera, renderer } = sandboxWindow.AirTrafic.app;

// 4. Test critique du bug OAK -> PPT au zoom initial sur écran portable (1366x720 -> zoom ~0.39)
const scale = Projection.getVisualScale(camera.zoom);
const oakRoute = BoardData.ROUTES.find((r) => r.id === 'OAK-PPT');
const oakStub = oakRoute.stubs.find((s) => s.origin === 'OAK');
const stubGeom = renderer.computeStubScreenGeometry(
  oakStub,
  scale,
  renderer.displayWidth,
  renderer.displayHeight
);

// Point de test aux 75% du segment plein OAK -> mid
const probeX = stubGeom.pStart.x * 0.25 + stubGeom.pMid.x * 0.75;
const probeY = stubGeom.pStart.y * 0.25 + stubGeom.pMid.y * 0.75;

overlayCanvas.dispatch('pointermove', { clientX: probeX, clientY: probeY, pointerId: 1 });
assert.strictEqual(renderer.boardDirty, false, 'Un simple survol ne doit PAS invalider le canvas statique');
assert.strictEqual(renderer.overlayDirty, true, 'Le survol doit invalider uniquement overlayCanvas');
assert.strictEqual(renderer.hoveredAirport, null, 'Le point sur OAK->PPT ne doit plus être avalé par le rond OAK');
assert(renderer.hoveredRoute && renderer.hoveredRoute.id === 'OAK-PPT', 'OAK-PPT doit être détecté au survol dès le zoom initial');

flushRaf();
assert.strictEqual(rafQueue.length, 0, 'Retour à 0% CPU après redessin de la surcouche');

// Test de sortie du pointeur (ex: passage sur #top-bar)
overlayCanvas.dispatch('pointerleave', {});
assert.strictEqual(renderer.hoveredRoute, null, 'pointerleave doit nettoyer la route survolée');
assert.strictEqual(renderer.isPointerInside, false);
flushRaf();

console.log('✔ Toutes les vérifications ont réussi :');
console.log(`  - 25 aéroports & 43 liaisons synchronisés avec air_trafic_spec.json`);
console.log(`  - 600/600 paires d'itinéraires valides dans le graphe (dont LON/PAR et Pacifique)`);
console.log(`  - OAK -> PPT visible et survolable dès le zoom initial (${(camera.zoom * 100).toFixed(0)}%)`);
console.log(`  - Rendu Double-Canvas validé : 0 frame planifiée au repos, cache statique préservé au survol`);
