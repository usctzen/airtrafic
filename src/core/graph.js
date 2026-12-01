/**
 * AIR TRAFIC (Fernand Nathan, 1974)
 * Modèle de graphe navigable : résolution du hub double LON/PAR (EUR),
 * calcul automatique des couleurs de rubans, propriétaires de royalties et recherche d'itinéraires.
 */
(function (root) {
  'use strict';

  const BoardData =
    (root.AirTrafic && root.AirTrafic.BoardData) ||
    (typeof require === 'function' ? require('../data/board-data.js') : null);

  const {
    BOARD_CONFIG,
    COMPANY_INFO,
    JOINT_EUROPE_HUB,
    ALL_AIRPORTS,
    ROUTES
  } = BoardData;

  const airportByCode = new Map(ALL_AIRPORTS.map((a) => [a.code, a]));
  const routeById = new Map(ROUTES.map((r) => [r.id, r]));

  /**
   * Indique si un code correspond au bloc commun Europe ou à l'un de ses deux hubs (LON / PAR).
   */
  function isEuropeNode(code) {
    return code === 'EUR' || code === 'LON' || code === 'PAR';
  }

  /**
   * Retourne les métadonnées d'affichage d'un nœud (aéroport réel ou bloc commun EUR).
   */
  function getNodeDisplayInfo(code) {
    if (code === 'EUR') {
      return {
        code: JOINT_EUROPE_HUB.displayCode,
        name: JOINT_EUROPE_HUB.name,
        country: JOINT_EUROPE_HUB.country,
        isEuropeCluster: true
      };
    }
    const ap = airportByCode.get(code);
    if (ap) {
      return {
        code: ap.code,
        name: ap.name,
        country: ap.country,
        isEuropeCluster: false
      };
    }
    return { code, name: code, country: '', isEuropeCluster: false };
  }

  /**
   * Retourne l'objet aéroport par son code (ou null s'il n'existe pas).
   */
  function getAirport(code) {
    return airportByCode.get(code) || null;
  }

  /**
   * Retourne les coordonnées géographiques d'affichage sur le plateau.
   * LON, PAR et EUR partagent la position centrale du carré double européen.
   */
  function getAirportCoords(code) {
    if (isEuropeNode(code)) {
      return { lat: JOINT_EUROPE_HUB.lat, lon: JOINT_EUROPE_HUB.lon };
    }
    const ap = airportByCode.get(code);
    if (ap) return { lat: ap.lat, lon: ap.lon };
    return { lat: 0, lon: 0 };
  }

  /**
   * Déduit dynamiquement le tableau des couleurs d'un ruban de route à partir des codes compagnies.
   */
  function getRouteColors(route) {
    if (!route || !Array.isArray(route.airlines) || route.airlines.length === 0) {
      return [BOARD_CONFIG.COLOR_MAIN_ROUTE];
    }
    return route.airlines.map((code) =>
      COMPANY_INFO[code] ? COMPANY_INFO[code].color : BOARD_CONFIG.COLOR_MAIN_ROUTE
    );
  }

  /**
   * Retourne la liste détaillée des compagnies percevant des royalties sur cette route.
   */
  function getRouteAirlines(route) {
    if (!route || !Array.isArray(route.airlines)) return [];
    const result = [];
    for (const code of route.airlines) {
      const info = COMPANY_INFO[code];
      if (info && !result.some((a) => a.code === info.code)) {
        result.push(info);
      }
    }
    return result;
  }

  /**
   * Indique si une route est publique / gratuite (0 royalty).
   */
  function isRouteFree(route) {
    return !route || !Array.isArray(route.airlines) || route.airlines.length === 0;
  }

  /**
   * Développe un code de nœud de route ('EUR' -> ['LON', 'PAR'], sinon [code]).
   */
  function expandEndpoint(nodeCode) {
    return nodeCode === 'EUR' ? JOINT_EUROPE_HUB.members : [nodeCode];
  }

  // Construction de la table d'adjacence pour les 25 aéroports réels
  const adjacency = new Map();
  for (const ap of ALL_AIRPORTS) {
    adjacency.set(ap.code, []);
  }

  // Liaison locale interne au carré double LON <-> PAR (coût 0 escale / transfert intra-carré)
  adjacency.get('LON').push({ to: 'PAR', route: null, isIntraEurope: true });
  adjacency.get('PAR').push({ to: 'LON', route: null, isIntraEurope: true });

  for (const route of ROUTES) {
    const origins = expandEndpoint(route.from);
    const targets = expandEndpoint(route.to);

    for (const a of origins) {
      for (const b of targets) {
        if (a === b) continue;
        adjacency.get(a)?.push({ to: b, route, isIntraEurope: false });
        adjacency.get(b)?.push({ to: a, route, isIntraEurope: false });
      }
    }
  }

  /**
   * Retourne toutes les connexions sortantes depuis un aéroport réel (ex: 'PAR', 'LON', 'SYD').
   */
  function getConnections(airportCode, { includeIntraEurope = false } = {}) {
    const list = adjacency.get(airportCode) || [];
    return includeIntraEurope ? list.slice() : list.filter((edge) => !edge.isIntraEurope);
  }

  /**
   * Recherche le plus court chemin en nombre de tronçons aériens entre deux aéroports (prêt pour Étape 2).
   * Retourne un tableau d'étapes [{ from, to, route }] ou null si aucun chemin n'existe.
   */
  function findShortestPath(startCode, endCode) {
    if (!airportByCode.has(startCode) || !airportByCode.has(endCode)) return null;
    if (startCode === endCode) return [];

    // 0-1 BFS : un transfert LON <-> PAR a un coût 0, un tronçon aérien a un coût 1
    const dist = new Map([[startCode, 0]]);
    const prev = new Map();
    const deque = [startCode];

    while (deque.length > 0) {
      const current = deque.shift();
      if (current === endCode) break;

      const currentDist = dist.get(current);
      for (const edge of adjacency.get(current) || []) {
        const weight = edge.isIntraEurope ? 0 : 1;
        const nextDist = currentDist + weight;
        if (!dist.has(edge.to) || nextDist < dist.get(edge.to)) {
          dist.set(edge.to, nextDist);
          prev.set(edge.to, { from: current, edge });
          if (weight === 0) {
            deque.unshift(edge.to);
          } else {
            deque.push(edge.to);
          }
        }
      }
    }

    if (!prev.has(endCode)) return null;

    const steps = [];
    let cursor = endCode;
    while (cursor !== startCode) {
      const step = prev.get(cursor);
      steps.push({
        from: step.from,
        to: cursor,
        route: step.edge.route,
        isIntraEurope: step.edge.isIntraEurope
      });
      cursor = step.from;
    }
    return steps.reverse();
  }

  const BoardGraph = {
    isEuropeNode,
    getNodeDisplayInfo,
    getAirport,
    getAirportCoords,
    getRouteById: (id) => routeById.get(id) || null,
    getRouteColors,
    getRouteAirlines,
    isRouteFree,
    getConnections,
    findShortestPath
  };

  root.AirTrafic = root.AirTrafic || {};
  root.AirTrafic.BoardGraph = BoardGraph;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = BoardGraph;
  }
})(typeof window !== 'undefined' ? window : globalThis);
