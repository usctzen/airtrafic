/**
 * Régénère air_trafic_spec.json directement depuis src/data/board-data.js et src/core/graph.js
 * afin de garantir zéro divergence entre le code exécuté et la spécification JSON.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const BoardData = require('../src/data/board-data.js');
const BoardGraph = require('../src/core/graph.js');

const {
  PROJECT_META,
  BOARD_CONFIG,
  AIRLINES,
  JOINT_EUROPE_HUB,
  MAIN_AIRPORTS,
  SECONDARY_AIRPORTS,
  ALL_AIRPORTS,
  ROUTES
} = BoardData;

const mainBlackRoutes = ROUTES.filter((r) => !r.isTranspacific && BoardGraph.isRouteFree(r)).map((r) => ({
  id: r.id,
  from: r.from,
  to: r.to,
  colors: BoardGraph.getRouteColors(r)
}));

const royaltyRoutes = ROUTES.filter((r) => !r.isTranspacific && !BoardGraph.isRouteFree(r)).map((r) => ({
  id: r.id,
  from: r.from,
  to: r.to,
  airlines: r.airlines,
  colors: BoardGraph.getRouteColors(r)
}));

const pacificRoutes = ROUTES.filter((r) => r.isTranspacific).map((r) => ({
  id: r.id,
  from: r.from,
  to: r.to,
  name: `${r.from} ⇄ ${r.to}`,
  isFree: BoardGraph.isRouteFree(r),
  airlines: r.airlines,
  colors: BoardGraph.getRouteColors(r),
  segments: r.stubs.map((s) => ({
    from: s.origin,
    dest: s.dest,
    start: BoardGraph.getAirportCoords(s.origin),
    mid: s.mid,
    end: s.border
  }))
}));

const spec = {
  project: PROJECT_META,
  rules: {
    absolute_routes_rule: "Toutes les lignes dessinées sont des routes et aucun avion ne peut voler en dehors d'une route.",
    hubs_count: MAIN_AIRPORTS.length,
    secondary_airports_count: SECONDARY_AIRPORTS.length,
    total_airports: ALL_AIRPORTS.length,
    total_logical_routes: ROUTES.length,
    route_total_width_px: BOARD_CONFIG.ROUTE_TOTAL_WIDTH
  },
  airlines: AIRLINES,
  airports: {
    hubs: MAIN_AIRPORTS.map((h) => ({
      code: h.code,
      name: h.name,
      country: h.country,
      airlineCode: h.airlineCode,
      airline: h.airline,
      lat: h.lat,
      lon: h.lon,
      color: h.color,
      textColor: h.textColor,
      isJointEurope: h.isJoint,
      ...(h.isJoint ? { jointPosition: h.jointPosition } : {})
    })),
    joint_europe_coordinates: {
      code: JOINT_EUROPE_HUB.code,
      displayCode: JOINT_EUROPE_HUB.displayCode,
      lat: Number(JOINT_EUROPE_HUB.lat.toFixed(5)),
      lon: Number(JOINT_EUROPE_HUB.lon.toFixed(5)),
      members: JOINT_EUROPE_HUB.members
    },
    secondary: SECONDARY_AIRPORTS.map((s) => ({
      code: s.code,
      name: s.name,
      country: s.country,
      lat: s.lat,
      lon: s.lon
    }))
  },
  routes: {
    main_black_routes_free: mainBlackRoutes,
    royalty_concession_routes: royaltyRoutes,
    pacific_transoceanic_cut_routes: pacificRoutes
  },
  graphics_and_ui_spec: {
    world_dimensions: {
      width: BOARD_CONFIG.WORLD_WIDTH,
      height: BOARD_CONFIG.WORLD_HEIGHT,
      min_lon: BOARD_CONFIG.MIN_LON,
      max_lon: BOARD_CONFIG.MAX_LON,
      min_lat: BOARD_CONFIG.MIN_LAT,
      max_lat: BOARD_CONFIG.MAX_LAT
    },
    map_projection: `Miller Cylindrical Stretched (${BOARD_CONFIG.MIN_LAT}°S to ${BOARD_CONFIG.MAX_LAT}°N, ${BOARD_CONFIG.MIN_LON}°W to ${BOARD_CONFIG.MAX_LON}°E with Pacific margins)`,
    world_background: 'Contours géographiques réels Natural Earth 110m (126 masses terrestres, domaine public) en trame de points (CanvasPattern 4x) sur Path2D pré-compilé (#board-canvas)',
    rendering_architecture: 'Dual layered Canvas (#board-canvas static cache + #overlay-canvas on-demand dirty rendering, 0% idle CPU)',
    route_rendering: {
      total_width_px: BOARD_CONFIG.ROUTE_TOTAL_WIDTH,
      casing_extra_px: BOARD_CONFIG.ROUTE_CASING_EXTRA,
      multi_stripe_rule: 'Largeur par bande = totalWidth / N avec recouvrement interne +0.45px anti-fissure, couleurs déduites de airlines',
      transpacific_cut_rule: `Segment plein + ${BOARD_CONFIG.TRANSPACIFIC_DASH_COUNT} pointillés arrondis + libellé orienté vers [NOM] [CODE] + surbrillance couplée Ouest/Est`
    },
    hub_rendering: {
      square_size_px: BOARD_CONFIG.HUB_SQUARE_SIZE,
      europe_box_size_px: BOARD_CONFIG.EUROPE_BOX_SIZE,
      europe_double_square: 'Carré unique divisé en deux (LON en haut marron / PAR en bas bleu)'
    },
    secondary_airport_rendering: {
      circle_radius_px: BOARD_CONFIG.SECONDARY_RADIUS,
      style: 'Rond blanc opaque, bordure foncée, texte noir'
    },
    zoom_scaling: `Clamped visual scale: clamp(zoom^${BOARD_CONFIG.SCALE_EXPONENT}, ${BOARD_CONFIG.MIN_VISUAL_SCALE}, ${BOARD_CONFIG.MAX_VISUAL_SCALE})`,
    cursor: 'Flèche 3D bleue symétrique centralisée dans src/ui/cursors.js (halo doré au survol)',
    tooltip: 'Largeur auto-calculée via measureText(), détails des royalties et pastilles carrées sans mention textuelle de couleur'
  }
};

const outPath = path.join(__dirname, '..', 'air_trafic_spec.json');
fs.writeFileSync(outPath, JSON.stringify(spec, null, 2) + '\n', 'utf8');
console.log('air_trafic_spec.json synchronisé avec succès.');
