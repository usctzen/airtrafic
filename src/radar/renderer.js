/**
 * AIR TRAFIC (Fernand Nathan, 1974)
 * Moteur de rendu Double-Canvas à la demande (0% CPU au repos) :
 * - boardCanvas   : fond, cadre du planisphère, liserés de contraste, rubans multi-couleurs,
 *                   pointillés transpacifiques et les 25 aéroports (recalculé uniquement sur zoom/pan/resize).
 * - overlayCanvas : surbrillance de route (y compris les 2 côtés d'une liaison Pacifique),
 *                   surbrillance d'aéroport, infobulles auto-dimensionnées et barre de statut.
 */
(function (root) {
  'use strict';

  const {
    PROJECT_META,
    BOARD_CONFIG,
    JOINT_EUROPE_HUB,
    MAIN_AIRPORTS,
    SECONDARY_AIRPORTS,
    ROUTES
  } = root.AirTrafic.BoardData;

  const {
    getNodeDisplayInfo,
    getAirport,
    getAirportCoords,
    getRouteColors,
    getRouteAirlines,
    isRouteFree
  } = root.AirTrafic.BoardGraph;

  const {
    clamp,
    geoToWorld,
    geoToScreen,
    worldToScreen,
    screenToGeo,
    getVisualScale,
    distToSegment
  } = root.AirTrafic.Projection;

  const WorldContinents = root.AirTrafic.WorldContinents || {
    LANDMASS_POLYGONS: [],
    GRATICULES: { parallels: [], meridians: [] }
  };

  const Cursors = root.AirTrafic.Cursors;

  class BoardRenderer {
    constructor(boardCanvas, overlayCanvas, camera) {
      this.boardCanvas = boardCanvas;
      this.overlayCanvas = overlayCanvas;
      this.boardCtx = boardCanvas.getContext('2d');
      this.overlayCtx = overlayCanvas.getContext('2d');
      this.camera = camera;

      this.displayWidth = 1200;
      this.displayHeight = 800;
      this.dpr = 1;

      // État du pointeur et du survol
      this.pointerX = 0;
      this.pointerY = 0;
      this.isPointerInside = false;
      this.isDragging = false;
      this.hoveredAirport = null;
      this.hoveredRoute = null;

      // Drapeaux de rendu à la demande (pas de boucle infinie au repos)
      this.boardDirty = true;
      this.overlayDirty = true;
      this.rafScheduled = false;

      // Pré-compilation unique des continents, graticules et motif de trame à points
      this.initWorldMapGeometry();
      this.landDotPattern = this.createLandDotPattern();
    }

    /**
     * Crée un motif répétitif de points circulaires suréchantillonné (4x) pour obtenir
     * une carte du monde en trame de points nette à tous les niveaux de zoom.
     */
    createLandDotPattern() {
      if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
        return null;
      }
      const oversample = 4;
      const spacing = BOARD_CONFIG.LAND_DOT_SPACING || 9;
      const radius = BOARD_CONFIG.LAND_DOT_RADIUS || 2.55;
      const tileSize = spacing * oversample;

      const tile = document.createElement('canvas');
      tile.width = tileSize;
      tile.height = tileSize;
      const tctx = tile.getContext('2d');
      if (!tctx) return null;

      tctx.fillStyle = BOARD_CONFIG.COLOR_LAND_DOT;
      tctx.beginPath();
      tctx.arc(tileSize / 2, tileSize / 2, radius * oversample, 0, Math.PI * 2);
      tctx.fill();

      const pattern = this.boardCtx.createPattern ? this.boardCtx.createPattern(tile, 'repeat') : null;
      if (pattern && typeof pattern.setTransform === 'function' && typeof DOMMatrix !== 'undefined') {
        pattern.setTransform(new DOMMatrix().scale(1 / oversample));
      }
      return pattern;
    }

    initWorldMapGeometry() {
      this.worldPolygons = WorldContinents.LANDMASS_POLYGONS.map((poly) =>
        poly.map(([lon, lat]) => geoToWorld(lat, lon))
      );

      this.worldParallels = (WorldContinents.GRATICULES.parallels || []).map((lat) => ({
        lat,
        wy: geoToWorld(lat, 0).y
      }));

      this.worldMeridians = (WorldContinents.GRATICULES.meridians || []).map((lon) => ({
        lon,
        wx: geoToWorld(0, lon).x
      }));

      if (typeof Path2D !== 'undefined') {
        const p = new Path2D();
        for (const poly of this.worldPolygons) {
          if (poly.length < 2) continue;
          p.moveTo(poly[0].x, poly[0].y);
          for (let i = 1; i < poly.length; i++) {
            p.lineTo(poly[i].x, poly[i].y);
          }
          p.closePath();
        }
        this.continentsPath2D = p;
      } else {
        this.continentsPath2D = null;
      }
    }

    resize() {
      const rect = this.overlayCanvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      this.displayWidth = Math.max(1, rect.width);
      this.displayHeight = Math.max(1, rect.height);
      this.dpr = dpr;

      const pixelW = Math.floor(this.displayWidth * dpr);
      const pixelH = Math.floor(this.displayHeight * dpr);

      this.boardCanvas.width = pixelW;
      this.boardCanvas.height = pixelH;
      this.overlayCanvas.width = pixelW;
      this.overlayCanvas.height = pixelH;

      this.camera.setViewportSize(this.displayWidth, this.displayHeight);
      this.invalidateAll();
    }

    invalidateBoard() {
      this.boardDirty = true;
      this.scheduleRender();
    }

    invalidateOverlay() {
      this.overlayDirty = true;
      this.scheduleRender();
    }

    invalidateAll() {
      this.boardDirty = true;
      this.overlayDirty = true;
      this.scheduleRender();
    }

    scheduleRender() {
      if (this.rafScheduled) return;
      this.rafScheduled = true;
      requestAnimationFrame(() => {
        this.rafScheduled = false;
        if (this.boardDirty) {
          this.boardDirty = false;
          this.drawStaticBoard();
        }
        if (this.overlayDirty) {
          this.overlayDirty = false;
          this.drawDynamicOverlay();
        }
      });
    }

    updateCursor() {
      if (this.isDragging) {
        this.overlayCanvas.style.cursor = Cursors.GRABBING;
      } else if (this.hoveredAirport || this.hoveredRoute) {
        this.overlayCanvas.style.cursor = Cursors.PLANE_HOVER;
      } else {
        this.overlayCanvas.style.cursor = Cursors.PLANE;
      }
    }

    setDragState(dragging) {
      this.isDragging = dragging;
      if (dragging) {
        this.hoveredAirport = null;
        this.hoveredRoute = null;
      }
      this.updateCursor();
      this.invalidateOverlay();
    }

    handlePointerLeave() {
      const hadState = this.isPointerInside || this.hoveredAirport || this.hoveredRoute;
      this.isPointerInside = false;
      this.hoveredAirport = null;
      this.hoveredRoute = null;
      this.updateCursor();
      if (hadState) {
        this.invalidateOverlay();
      }
    }

    handlePointerMove(screenX, screenY, dragging) {
      this.pointerX = screenX;
      this.pointerY = screenY;
      this.isPointerInside = true;
      this.isDragging = dragging;

      if (dragging) {
        this.hoveredAirport = null;
        this.hoveredRoute = null;
      } else {
        this.checkHover(screenX, screenY);
      }

      this.updateCursor();
      this.invalidateOverlay();
    }

    // ==========================================
    // GÉOMÉTRIE DES COUPURES TRANSPACIFIQUES
    // ==========================================

    computeStubScreenGeometry(stub, visualScale, w, h) {
      const originCoords = getAirportCoords(stub.origin);
      const pStart = geoToScreen(originCoords.lat, originCoords.lon, this.camera, w, h);
      const pMid = geoToScreen(stub.mid.lat, stub.mid.lon, this.camera, w, h);
      const pBorder = geoToScreen(stub.border.lat, stub.border.lon, this.camera, w, h);

      const dx = pBorder.x - pMid.x;
      const dy = pBorder.y - pMid.y;
      const borderDist = Math.hypot(dx, dy);

      const uX = borderDist > 0 ? dx / borderDist : 1;
      const uY = borderDist > 0 ? dy / borderDist : 0;

      const count = BOARD_CONFIG.TRANSPACIFIC_DASH_COUNT;
      const dashLen = BOARD_CONFIG.TRANSPACIFIC_DASH_LEN * visualScale;
      const dashGap = BOARD_CONFIG.TRANSPACIFIC_DASH_GAP * visualScale;
      const dashesEndDist = count * (dashGap + dashLen);

      const pDashEnd = {
        x: pMid.x + uX * dashesEndDist,
        y: pMid.y + uY * dashesEndDist
      };

      return {
        pStart,
        pMid,
        pBorder,
        pDashEnd,
        uX,
        uY,
        nx: -uY,
        ny: uX,
        dashCount: count,
        dashLen,
        dashGap,
        dashesEndDist
      };
    }

    // ==========================================
    // DÉTECTION DE SURVOL (AVEC HYSTÉRÉSIS)
    // ==========================================

    checkHover(screenX, screenY) {
      const w = this.displayWidth;
      const h = this.displayHeight;
      const scale = getVisualScale(this.camera.zoom);
      let foundAirport = null;

      // 1. Carré combiné Europe (LON en haut / PAR en bas)
      const europePos = geoToScreen(
        JOINT_EUROPE_HUB.lat,
        JOINT_EUROPE_HUB.lon,
        this.camera,
        w,
        h
      );
      const wasEuropeHovered =
        this.hoveredAirport &&
        (this.hoveredAirport.code === 'LON' || this.hoveredAirport.code === 'PAR');
      const boxSize = (wasEuropeHovered ? BOARD_CONFIG.EUROPE_BOX_SIZE + 6 : BOARD_CONFIG.EUROPE_BOX_SIZE) * scale;
      const left = europePos.x - boxSize / 2;
      const top = europePos.y - boxSize / 2;

      if (
        screenX >= left &&
        screenX <= left + boxSize &&
        screenY >= top &&
        screenY <= top + boxSize
      ) {
        const targetCode = screenY < top + boxSize / 2 ? 'LON' : 'PAR';
        foundAirport = getAirport(targetCode);
      }

      // 2. Carrés simples principaux (NYC, DEL, TYO, SYD)
      if (!foundAirport) {
        for (const airport of MAIN_AIRPORTS) {
          if (airport.isJoint) continue;
          const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);
          const wasThisHovered = this.hoveredAirport && this.hoveredAirport.code === airport.code;
          const half = ((wasThisHovered ? BOARD_CONFIG.HUB_SQUARE_SIZE + 6 : BOARD_CONFIG.HUB_SQUARE_SIZE) * scale) / 2 + 2;
          if (Math.abs(pos.x - screenX) <= half && Math.abs(pos.y - screenY) <= half) {
            foundAirport = airport;
            break;
          }
        }
      }

      // 3. Ronds secondaires (19 escales)
      if (!foundAirport) {
        for (const airport of SECONDARY_AIRPORTS) {
          const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);
          const wasThisHovered = this.hoveredAirport && this.hoveredAirport.code === airport.code;
          const hitRadius = (wasThisHovered ? BOARD_CONFIG.SECONDARY_RADIUS + 3 : BOARD_CONFIG.SECONDARY_RADIUS) * scale + 1.5;
          if (Math.hypot(pos.x - screenX, pos.y - screenY) <= hitRadius) {
            foundAirport = airport;
            break;
          }
        }
      }

      this.hoveredAirport = foundAirport;

      // 4. Survol des routes (directes + coupures transpacifiques complètes avec pointillés)
      let foundRoute = null;
      if (!foundAirport) {
        const routeWidth = BOARD_CONFIG.ROUTE_TOTAL_WIDTH * scale;
        const threshold = routeWidth / 2 + 5.5;
        let bestDist = threshold;

        for (const route of ROUTES) {
          if (route.isTranspacific) {
            for (const stub of route.stubs) {
              const geom = this.computeStubScreenGeometry(stub, scale, w, h);
              const dSolid = distToSegment(
                screenX,
                screenY,
                geom.pStart.x,
                geom.pStart.y,
                geom.pMid.x,
                geom.pMid.y
              );
              const dDashes = distToSegment(
                screenX,
                screenY,
                geom.pMid.x,
                geom.pMid.y,
                geom.pDashEnd.x,
                geom.pDashEnd.y
              );
              const dMin = Math.min(dSolid, dDashes);
              if (dMin <= bestDist) {
                bestDist = dMin;
                foundRoute = route;
              }
            }
          } else {
            const c1 = getAirportCoords(route.from);
            const c2 = getAirportCoords(route.to);
            const p1 = geoToScreen(c1.lat, c1.lon, this.camera, w, h);
            const p2 = geoToScreen(c2.lat, c2.lon, this.camera, w, h);
            const d = distToSegment(screenX, screenY, p1.x, p1.y, p2.x, p2.y);
            if (d <= bestDist) {
              bestDist = d;
              foundRoute = route;
            }
          }
        }
      }

      this.hoveredRoute = foundRoute;
    }

    // ==========================================
    // COUCHE 1 : PLATEAU STATIQUE (#board-canvas)
    // ==========================================

    drawStaticBoard() {
      const ctx = this.boardCtx;
      const w = this.displayWidth;
      const h = this.displayHeight;
      const scale = getVisualScale(this.camera.zoom);

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Fond extérieur hors-plateau
      ctx.fillStyle = BOARD_CONFIG.COLOR_OUTSIDE_BG;
      ctx.fillRect(0, 0, w, h);

      // Surface du plateau et cadre du planisphère
      this.drawBoardSurfaceAndFrame(ctx, w, h);

      // Lignes aériennes (passe 1 : gaines de contraste, passe 2 : rubans colorés + pointillés)
      this.drawAllRoutesStatic(ctx, w, h, scale);

      // Pions des 25 aéroports (état repos)
      this.drawSecondaryAirportsStatic(ctx, w, h, scale);
      this.drawJointEuropeStatic(ctx, w, h, scale);
      this.drawSingleHubsStatic(ctx, w, h, scale);

      ctx.restore();
    }

    drawBoardSurfaceAndFrame(ctx, w, h) {
      const topLeft = worldToScreen(0, 0, this.camera, w, h);
      const bottomRight = worldToScreen(
        BOARD_CONFIG.WORLD_WIDTH,
        BOARD_CONFIG.WORLD_HEIGHT,
        this.camera,
        w,
        h
      );
      const boardW = bottomRight.x - topLeft.x;
      const boardH = bottomRight.y - topLeft.y;
      const zoom = this.camera.zoom;

      ctx.save();

      // Rectangle océanique du plateau
      ctx.fillStyle = BOARD_CONFIG.COLOR_BOARD_BG;
      ctx.fillRect(topLeft.x, topLeft.y, boardW, boardH);

      // Découpe stricte à l'intérieur du cadre du plateau
      ctx.save();
      ctx.beginPath();
      ctx.rect(topLeft.x, topLeft.y, boardW, boardH);
      ctx.clip();

      // 1. Grille cartographique discrète (parallèles & méridiens)
      ctx.lineWidth = 1;
      for (const p of this.worldParallels) {
        const sy = (p.wy - this.camera.y) * zoom + h / 2;
        ctx.strokeStyle = p.lat === 0 ? 'rgba(0, 210, 255, 0.11)' : 'rgba(0, 210, 255, 0.045)';
        ctx.beginPath();
        ctx.moveTo(topLeft.x, sy);
        ctx.lineTo(bottomRight.x, sy);
        ctx.stroke();
      }
      for (const m of this.worldMeridians) {
        const sx = (m.wx - this.camera.x) * zoom + w / 2;
        ctx.strokeStyle = m.lon === 0 ? 'rgba(0, 210, 255, 0.09)' : 'rgba(0, 210, 255, 0.045)';
        ctx.beginPath();
        ctx.moveTo(sx, topLeft.y);
        ctx.lineTo(sx, bottomRight.y);
        ctx.stroke();
      }

      // Repères verticaux pointillés à ±180° (ligne internationale de changement de date)
      const west180 = geoToScreen(0, -180, this.camera, w, h).x;
      const east180 = geoToScreen(0, 180, this.camera, w, h).x;
      ctx.strokeStyle = 'rgba(0, 210, 255, 0.12)';
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.moveTo(west180, topLeft.y);
      ctx.lineTo(west180, bottomRight.y);
      ctx.moveTo(east180, topLeft.y);
      ctx.lineTo(east180, bottomRight.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Continents réels Natural Earth en trame de points (rendu GPU direct via Path2D + CanvasPattern)
      ctx.save();
      ctx.translate(w / 2 - this.camera.x * zoom, h / 2 - this.camera.y * zoom);
      ctx.scale(zoom, zoom);

      ctx.strokeStyle = BOARD_CONFIG.COLOR_LAND_STROKE;
      ctx.lineWidth = 0.9 / zoom;
      ctx.lineJoin = 'round';

      if (this.continentsPath2D) {
        // Légère teinte de fond pour garder lisibles les petites îles et péninsules fines
        ctx.fillStyle = BOARD_CONFIG.COLOR_LAND_TINT;
        ctx.fill(this.continentsPath2D);

        // Trame de points circulaires haute netteté
        if (this.landDotPattern) {
          ctx.fillStyle = this.landDotPattern;
          ctx.fill(this.continentsPath2D);
        }

        // Trait de côte discret
        ctx.stroke(this.continentsPath2D);
      } else {
        ctx.beginPath();
        for (const poly of this.worldPolygons) {
          if (poly.length < 2) continue;
          ctx.moveTo(poly[0].x, poly[0].y);
          for (let i = 1; i < poly.length; i++) {
            ctx.lineTo(poly[i].x, poly[i].y);
          }
          ctx.closePath();
        }
        ctx.fillStyle = BOARD_CONFIG.COLOR_LAND_TINT;
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      ctx.restore(); // Fin du clip

      // 3. Cadre double style plateau / écran radar
      ctx.strokeStyle = 'rgba(0, 210, 255, 0.32)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(topLeft.x, topLeft.y, boardW, boardH);

      ctx.strokeStyle = 'rgba(0, 210, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.strokeRect(topLeft.x + 5, topLeft.y + 5, boardW - 10, boardH - 10);

      ctx.restore();
    }

    /**
     * Trace un ruban multi-bandes sans aucune fissure sub-pixel entre bandes adjacentes.
     */
    drawRouteRibbon(ctx, p1, p2, colors, totalWidth) {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      if (len < 0.5) return;

      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const n = colors.length;

      if (n === 1) {
        ctx.strokeStyle = colors[0];
        ctx.lineWidth = totalWidth;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        return;
      }

      const stripeW = totalWidth / n;
      const seamOverlap = 0.45; // Élimine les micro-fissures d'antialiasing à 4 ou 5 bandes
      for (let i = 0; i < n; i++) {
        const leftEdge = -totalWidth / 2 + i * stripeW;
        const rightEdge = -totalWidth / 2 + (i + 1) * stripeW + (i < n - 1 ? seamOverlap : 0);
        const centerOffset = (leftEdge + rightEdge) / 2;
        const width = rightEdge - leftEdge;

        ctx.strokeStyle = colors[i];
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(p1.x + nx * centerOffset, p1.y + ny * centerOffset);
        ctx.lineTo(p2.x + nx * centerOffset, p2.y + ny * centerOffset);
        ctx.stroke();
      }
    }

    drawRouteDash(ctx, pMid, uX, uY, nx, ny, startDist, length, colors, totalWidth) {
      const n = colors.length;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (n === 1) {
        ctx.strokeStyle = colors[0];
        ctx.lineWidth = totalWidth;
        ctx.beginPath();
        ctx.moveTo(pMid.x + uX * startDist, pMid.y + uY * startDist);
        ctx.lineTo(pMid.x + uX * (startDist + length), pMid.y + uY * (startDist + length));
        ctx.stroke();
      } else {
        const stripeW = totalWidth / n;
        const seamOverlap = 0.35;
        for (let i = 0; i < n; i++) {
          const leftEdge = -totalWidth / 2 + i * stripeW;
          const rightEdge = -totalWidth / 2 + (i + 1) * stripeW + (i < n - 1 ? seamOverlap : 0);
          const centerOffset = (leftEdge + rightEdge) / 2;
          const width = rightEdge - leftEdge;

          ctx.strokeStyle = colors[i];
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(
            pMid.x + uX * startDist + nx * centerOffset,
            pMid.y + uY * startDist + ny * centerOffset
          );
          ctx.lineTo(
            pMid.x + uX * (startDist + length) + nx * centerOffset,
            pMid.y + uY * (startDist + length) + ny * centerOffset
          );
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawAllRoutesStatic(ctx, w, h, scale) {
      const routeWidth = BOARD_CONFIG.ROUTE_TOTAL_WIDTH * scale;
      const casingWidth = routeWidth + BOARD_CONFIG.ROUTE_CASING_EXTRA * scale;

      ctx.save();

      // --- PASSE 1 : Liserés / gaines extérieures de contraste (fait ressortir le noir #0d131d et le marron BA #4e230c) ---
      ctx.strokeStyle = BOARD_CONFIG.COLOR_ROUTE_CASING;
      for (const route of ROUTES) {
        if (route.isTranspacific) {
          for (const stub of route.stubs) {
            const geom = this.computeStubScreenGeometry(stub, scale, w, h);
            ctx.lineCap = 'butt';
            ctx.lineWidth = casingWidth;
            ctx.beginPath();
            ctx.moveTo(geom.pStart.x, geom.pStart.y);
            ctx.lineTo(geom.pMid.x, geom.pMid.y);
            ctx.stroke();

            ctx.lineCap = 'round';
            for (let i = 0; i < geom.dashCount; i++) {
              const startDist = (i + 1) * geom.dashGap + i * geom.dashLen;
              ctx.beginPath();
              ctx.moveTo(geom.pMid.x + geom.uX * startDist, geom.pMid.y + geom.uY * startDist);
              ctx.lineTo(
                geom.pMid.x + geom.uX * (startDist + geom.dashLen),
                geom.pMid.y + geom.uY * (startDist + geom.dashLen)
              );
              ctx.stroke();
            }
          }
        } else {
          const c1 = getAirportCoords(route.from);
          const c2 = getAirportCoords(route.to);
          const p1 = geoToScreen(c1.lat, c1.lon, this.camera, w, h);
          const p2 = geoToScreen(c2.lat, c2.lon, this.camera, w, h);
          ctx.lineCap = 'butt';
          ctx.lineWidth = casingWidth;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }

      // --- PASSE 2 : Rubans colorés, pointillés transpacifiques et libellés orientés ---
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'miter';

      for (const route of ROUTES) {
        const colors = getRouteColors(route);

        if (route.isTranspacific) {
          for (const stub of route.stubs) {
            const geom = this.computeStubScreenGeometry(stub, scale, w, h);
            this.drawRouteRibbon(ctx, geom.pStart, geom.pMid, colors, routeWidth);

            for (let i = 0; i < geom.dashCount; i++) {
              const startDist = (i + 1) * geom.dashGap + i * geom.dashLen;
              this.drawRouteDash(
                ctx,
                geom.pMid,
                geom.uX,
                geom.uY,
                geom.nx,
                geom.ny,
                startDist,
                geom.dashLen,
                colors,
                routeWidth
              );
            }

            this.drawTranspacificLabel(ctx, stub.dest, geom, scale);
          }
        } else {
          const c1 = getAirportCoords(route.from);
          const c2 = getAirportCoords(route.to);
          const p1 = geoToScreen(c1.lat, c1.lon, this.camera, w, h);
          const p2 = geoToScreen(c2.lat, c2.lon, this.camera, w, h);
          this.drawRouteRibbon(ctx, p1, p2, colors, routeWidth);
        }
      }

      ctx.restore();
    }

    drawTranspacificLabel(ctx, destCode, geom, scale) {
      const destInfo = getNodeDisplayInfo(destCode);
      const labelText = `vers ${destInfo.name.toUpperCase()} [${destInfo.code}]`;

      const textOffset = geom.dashesEndDist + 10 * scale;
      const textX = geom.pMid.x + geom.uX * textOffset;
      const textY = geom.pMid.y + geom.uY * textOffset;

      let angle = Math.atan2(geom.uY, geom.uX);
      let align = 'left';

      if (angle > Math.PI / 2 || angle < -Math.PI / 2) {
        angle += Math.PI;
        align = 'right';
      }

      const fontPx = Math.round(clamp(10 * scale, 9, 13));

      ctx.save();
      ctx.translate(textX, textY);
      ctx.rotate(angle);
      ctx.font = `bold ${fontPx}px "Share Tech Mono", monospace`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';

      // Contour sombre net (plus léger et plus lisible que shadowBlur)
      ctx.strokeStyle = 'rgba(8, 16, 28, 0.95)';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.strokeText(labelText, 0, 0);

      ctx.fillStyle = '#cbeafa';
      ctx.fillText(labelText, 0, 0);
      ctx.restore();
    }

    drawSecondaryAirportsStatic(ctx, w, h, scale) {
      const radius = BOARD_CONFIG.SECONDARY_RADIUS * scale;
      const fontPx = Math.round(clamp(11 * scale, 9, 15));

      ctx.save();
      ctx.font = `bold ${fontPx}px "Share Tech Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      for (const airport of SECONDARY_AIRPORTS) {
        const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);

        // Légère ombre portée décalée sans filtre flou coûteux
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        ctx.arc(pos.x + 1.5, pos.y + 2, radius, 0, Math.PI * 2);
        ctx.fill();

        // Disque blanc
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Bordure foncée
        ctx.strokeStyle = '#0d131d';
        ctx.lineWidth = Math.max(1.5, 2 * scale);
        ctx.stroke();

        // Code en noir
        ctx.fillStyle = '#000000';
        ctx.fillText(airport.code, pos.x, pos.y + 0.5);
      }

      ctx.restore();
    }

    drawJointEuropeBadge(ctx, w, h, scale, hoveredCode = null) {
      const pos = geoToScreen(JOINT_EUROPE_HUB.lat, JOINT_EUROPE_HUB.lon, this.camera, w, h);
      const lonAirport = getAirport('LON');
      const parAirport = getAirport('PAR');

      const isLonHovered = hoveredCode === 'LON';
      const isParHovered = hoveredCode === 'PAR';
      const isHovered = isLonHovered || isParHovered;

      const baseSize = isHovered ? BOARD_CONFIG.EUROPE_BOX_SIZE + 6 : BOARD_CONFIG.EUROPE_BOX_SIZE;
      const boxSize = baseSize * scale;
      const half = boxSize / 2;
      const left = pos.x - half;
      const top = pos.y - half;
      const fontPx = Math.round(clamp((isHovered ? 14 : 13) * scale, 10, 18));

      ctx.save();

      if (isHovered) {
        ctx.shadowColor = isLonHovered ? '#ffd000' : '#00d2ff';
        ctx.shadowBlur = 14;
      } else {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.fillRect(left + 2, top + 2.5, boxSize, boxSize);
      }

      // Moitié haute : LON (Marron BA)
      ctx.fillStyle = lonAirport.color;
      ctx.fillRect(left, top, boxSize, half);

      // Moitié basse : PAR (Bleu AF)
      ctx.shadowBlur = 0;
      ctx.fillStyle = parAirport.color;
      ctx.fillRect(left, top + half, boxSize, half);

      // Séparateur médian
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = Math.max(1.2, 1.6 * scale);
      ctx.beginPath();
      ctx.moveTo(left, top + half);
      ctx.lineTo(left + boxSize, top + half);
      ctx.stroke();

      // Bordure globale + encadré de la moitié survolée
      ctx.strokeStyle = isHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = isHovered ? 2.5 : Math.max(1.5, 2 * scale);
      ctx.strokeRect(left, top, boxSize, boxSize);

      if (isLonHovered) {
        ctx.strokeStyle = '#ffd000';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(left - 1, top - 1, boxSize + 2, half + 2);
      } else if (isParHovered) {
        ctx.strokeStyle = '#ffd000';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(left - 1, top + half - 1, boxSize + 2, half + 2);
      }

      ctx.font = `bold ${fontPx}px "Share Tech Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = lonAirport.textColor;
      ctx.fillText('LON', pos.x, top + half / 2);
      ctx.fillStyle = parAirport.textColor;
      ctx.fillText('PAR', pos.x, top + half + half / 2);

      ctx.restore();
    }

    drawJointEuropeStatic(ctx, w, h, scale) {
      this.drawJointEuropeBadge(ctx, w, h, scale, null);
    }

    drawSingleHubBadge(ctx, airport, w, h, scale, isHovered = false) {
      const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);
      const baseSize = isHovered ? BOARD_CONFIG.HUB_SQUARE_SIZE + 6 : BOARD_CONFIG.HUB_SQUARE_SIZE;
      const size = baseSize * scale;
      const half = size / 2;
      const fontPx = Math.round(clamp((isHovered ? 16 : 15) * scale, 11, 20));

      ctx.save();

      if (isHovered) {
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 14;
      } else {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillRect(pos.x - half + 2, pos.y - half + 2.5, size, size);
      }

      ctx.fillStyle = airport.color;
      ctx.fillRect(pos.x - half, pos.y - half, size, size);

      ctx.shadowBlur = 0;
      ctx.strokeStyle = isHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = isHovered ? 2.5 : Math.max(1.5, 2 * scale);
      ctx.strokeRect(pos.x - half, pos.y - half, size, size);

      ctx.font = `bold ${fontPx}px "Share Tech Mono", monospace`;
      ctx.fillStyle = airport.textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(airport.code, pos.x, pos.y + 0.5);

      ctx.restore();
    }

    drawSingleHubsStatic(ctx, w, h, scale) {
      for (const airport of MAIN_AIRPORTS) {
        if (airport.isJoint) continue;
        this.drawSingleHubBadge(ctx, airport, w, h, scale, false);
      }
    }

    // ==========================================
    // COUCHE 2 : SURCOUCHE DYNAMIQUE (#overlay-canvas)
    // ==========================================

    drawDynamicOverlay() {
      const ctx = this.overlayCtx;
      const w = this.displayWidth;
      const h = this.displayHeight;
      const scale = getVisualScale(this.camera.zoom);

      ctx.save();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (!this.isDragging) {
        // 1. Surbrillance de route (et redessin propre des pions d'extrémités par-dessus le halo)
        if (this.hoveredRoute) {
          this.drawRouteHighlight(ctx, this.hoveredRoute, w, h, scale);
        }

        // 2. Surbrillance d'aéroport
        if (this.hoveredAirport) {
          this.drawHoveredAirportBadge(ctx, this.hoveredAirport, w, h, scale);
        }

        // 3. Infobulle auto-dimensionnée
        if (this.isPointerInside && this.hoveredAirport) {
          this.drawAirportTooltip(ctx, this.hoveredAirport, w, h, scale);
        } else if (this.isPointerInside && this.hoveredRoute) {
          this.drawRouteTooltip(ctx, this.hoveredRoute, w, h);
        }
      }

      // 4. Barre de statut (coordonnées curseur, zoom et crédits)
      this.drawStatusOverlay(ctx, w, h);

      ctx.restore();
    }

    drawHoveredAirportBadge(ctx, airport, w, h, scale) {
      if (airport.isJoint) {
        this.drawJointEuropeBadge(ctx, w, h, scale, airport.code);
        return;
      }
      if (airport.isMain) {
        this.drawSingleHubBadge(ctx, airport, w, h, scale, true);
        return;
      }

      // Escale secondaire survolée
      const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);
      const radius = (BOARD_CONFIG.SECONDARY_RADIUS + 3) * scale;
      const fontPx = Math.round(clamp(13 * scale, 10, 17));

      ctx.save();
      ctx.shadowColor = 'rgba(0, 210, 255, 0.9)';
      ctx.shadowBlur = 12;

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#00d2ff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#000000';
      ctx.font = `bold ${fontPx}px "Share Tech Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(airport.code, pos.x, pos.y + 0.5);
      ctx.restore();
    }

    drawEndpointBadgeClean(ctx, nodeCode, w, h, scale) {
      if (nodeCode === 'EUR' || nodeCode === 'LON' || nodeCode === 'PAR') {
        this.drawJointEuropeBadge(ctx, w, h, scale, null);
        return;
      }
      const ap = getAirport(nodeCode);
      if (!ap) return;
      if (ap.isMain) {
        this.drawSingleHubBadge(ctx, ap, w, h, scale, false);
      } else {
        const pos = geoToScreen(ap.lat, ap.lon, this.camera, w, h);
        const radius = BOARD_CONFIG.SECONDARY_RADIUS * scale;
        const fontPx = Math.round(clamp(11 * scale, 9, 15));
        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0d131d';
        ctx.lineWidth = Math.max(1.5, 2 * scale);
        ctx.stroke();
        ctx.fillStyle = '#000000';
        ctx.font = `bold ${fontPx}px "Share Tech Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(ap.code, pos.x, pos.y + 0.5);
        ctx.restore();
      }
    }

    /**
     * Surligne la route survolée (ainsi que les DEUX amorces Ouest/Est pour une route transpacifique).
     */
    drawRouteHighlight(ctx, route, w, h, scale) {
      const routeWidth = BOARD_CONFIG.ROUTE_TOTAL_WIDTH * scale;
      const colors = getRouteColors(route);

      ctx.save();
      ctx.strokeStyle = 'rgba(0, 210, 255, 0.55)';
      ctx.lineWidth = routeWidth + 9 * scale;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#00d2ff';
      ctx.shadowBlur = 12;

      if (route.isTranspacific) {
        for (const stub of route.stubs) {
          const geom = this.computeStubScreenGeometry(stub, scale, w, h);
          ctx.beginPath();
          ctx.moveTo(geom.pStart.x, geom.pStart.y);
          ctx.lineTo(geom.pMid.x, geom.pMid.y);
          ctx.lineTo(geom.pDashEnd.x, geom.pDashEnd.y);
          ctx.stroke();
        }

        // Redessiner le ruban net par-dessus le halo
        ctx.shadowBlur = 0;
        ctx.lineCap = 'butt';
        for (const stub of route.stubs) {
          const geom = this.computeStubScreenGeometry(stub, scale, w, h);
          this.drawRouteRibbon(ctx, geom.pStart, geom.pMid, colors, routeWidth);
          for (let i = 0; i < geom.dashCount; i++) {
            const startDist = (i + 1) * geom.dashGap + i * geom.dashLen;
            this.drawRouteDash(
              ctx,
              geom.pMid,
              geom.uX,
              geom.uY,
              geom.nx,
              geom.ny,
              startDist,
              geom.dashLen,
              colors,
              routeWidth
            );
          }
        }
      } else {
        const c1 = getAirportCoords(route.from);
        const c2 = getAirportCoords(route.to);
        const p1 = geoToScreen(c1.lat, c1.lon, this.camera, w, h);
        const p2 = geoToScreen(c2.lat, c2.lon, this.camera, w, h);

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.lineCap = 'butt';
        this.drawRouteRibbon(ctx, p1, p2, colors, routeWidth);
      }

      ctx.restore();

      // Garder les pions d'extrémités nets au-dessus du halo de la route
      this.drawEndpointBadgeClean(ctx, route.from, w, h, scale);
      this.drawEndpointBadgeClean(ctx, route.to, w, h, scale);
    }

    // ==========================================
    // INFOBULLES AUTO-DIMENSIONNÉES (measureText)
    // ==========================================

    placeTooltipBox(anchorX, anchorY, offsetX, offsetY, boxW, boxH, w, h) {
      let boxX = anchorX + offsetX;
      let boxY = anchorY + offsetY;

      if (boxX + boxW > w - 12) boxX = anchorX - boxW - offsetX;
      if (boxX < 12) boxX = 12;
      if (boxY < 12) boxY = 12;
      if (boxY + boxH > h - 36) boxY = Math.max(12, h - boxH - 36);

      return { boxX, boxY };
    }

    drawAirportTooltip(ctx, airport, w, h, scale) {
      const coords = getAirportCoords(airport.code);
      const pos = geoToScreen(coords.lat, coords.lon, this.camera, w, h);

      const title = `${airport.name} [${airport.code}]`;
      const line2 = airport.isMain ? airport.airline : airport.country;
      const line3 = airport.isMain ? `Hub ${airport.colorName} (${airport.country})` : null;

      ctx.save();
      ctx.font = 'bold 12px "Share Tech Mono", monospace';
      let maxTextW = ctx.measureText(title).width;

      ctx.font = '11px "Share Tech Mono", monospace';
      maxTextW = Math.max(maxTextW, ctx.measureText(line2).width);
      if (line3) {
        maxTextW = Math.max(maxTextW, ctx.measureText(line3).width);
      }

      const boxW = Math.max(185, Math.ceil(maxTextW) + 24);
      const boxH = airport.isMain ? 66 : 48;
      const anchorOffset = Math.round(24 * scale);
      const { boxX, boxY } = this.placeTooltipBox(pos.x, pos.y, anchorOffset, -30, boxW, boxH, w, h);

      const themeColor = airport.color || '#00d2ff';

      ctx.fillStyle = 'rgba(8, 16, 28, 0.96)';
      ctx.strokeStyle = themeColor;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = themeColor;
      ctx.shadowBlur = 8;

      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.shadowBlur = 0;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      ctx.font = 'bold 12px "Share Tech Mono", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(title, boxX + 12, boxY + 19);

      ctx.font = '11px "Share Tech Mono", monospace';
      if (airport.isMain) {
        // Si la couleur du hub est très sombre (marron BA), éclaircir le texte dans l'infobulle sombre
        ctx.fillStyle = airport.code === 'LON' ? '#e09f7d' : themeColor;
        ctx.fillText(line2, boxX + 12, boxY + 36);
        ctx.fillStyle = '#82a8c3';
        ctx.fillText(line3, boxX + 12, boxY + 53);
      } else {
        ctx.fillStyle = '#82a8c3';
        ctx.fillText(line2, boxX + 12, boxY + 36);
      }

      ctx.restore();
    }

    drawRouteTooltip(ctx, route, w, h) {
      const fromInfo = getNodeDisplayInfo(route.from);
      const toInfo = getNodeDisplayInfo(route.to);

      const title = `${fromInfo.name} ⇄ ${toInfo.name}`;
      const codeLine = route.isTranspacific
        ? `Liaison Pacifique : ${fromInfo.code} ⇄ ${toInfo.code}`
        : `Liaison : ${fromInfo.code} ⇄ ${toInfo.code}`;

      const airlinesList = getRouteAirlines(route);
      const free = isRouteFree(route);

      ctx.save();
      ctx.font = 'bold 12px "Share Tech Mono", monospace';
      let maxTextW = ctx.measureText(title).width;

      ctx.font = '11px "Share Tech Mono", monospace';
      maxTextW = Math.max(maxTextW, ctx.measureText(codeLine).width);

      if (free) {
        ctx.font = 'bold 11px "Share Tech Mono", monospace';
        maxTextW = Math.max(maxTextW, ctx.measureText('● LIGNE GRATUITE (0 ROYALTY)').width);
      } else {
        ctx.font = 'bold 10px "Share Tech Mono", monospace';
        maxTextW = Math.max(maxTextW, ctx.measureText('ROYALTIES VERSÉES À :').width);
        ctx.font = '11px "Share Tech Mono", monospace';
        for (const comp of airlinesList) {
          maxTextW = Math.max(maxTextW, 18 + ctx.measureText(comp.name).width);
        }
      }

      const boxW = Math.max(210, Math.ceil(maxTextW) + 26);
      const boxH = free ? 64 : 58 + airlinesList.length * 20;
      const { boxX, boxY } = this.placeTooltipBox(
        this.pointerX,
        this.pointerY,
        18,
        -24,
        boxW,
        boxH,
        w,
        h
      );

      const themeColor = !free && airlinesList.length === 1 ? airlinesList[0].color : '#00d2ff';

      ctx.fillStyle = 'rgba(8, 16, 28, 0.96)';
      ctx.strokeStyle = themeColor === '#4e230c' ? '#c67d53' : themeColor;
      ctx.lineWidth = 1.5;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 10;

      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.shadowBlur = 0;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      ctx.font = 'bold 12px "Share Tech Mono", monospace';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(title, boxX + 12, boxY + 19);

      ctx.font = '11px "Share Tech Mono", monospace';
      ctx.fillStyle = '#82a8c3';
      ctx.fillText(codeLine, boxX + 12, boxY + 35);

      if (free) {
        ctx.font = 'bold 11px "Share Tech Mono", monospace';
        ctx.fillStyle = '#00ffcc';
        ctx.fillText('● LIGNE GRATUITE (0 ROYALTY)', boxX + 12, boxY + 52);
      } else {
        ctx.font = 'bold 10px "Share Tech Mono", monospace';
        ctx.fillStyle = '#ffd000';
        ctx.fillText('ROYALTIES VERSÉES À :', boxX + 12, boxY + 51);

        ctx.font = '11px "Share Tech Mono", monospace';
        airlinesList.forEach((comp, idx) => {
          const itemY = boxY + 69 + idx * 20;
          ctx.fillStyle = comp.color;
          ctx.fillRect(boxX + 12, itemY - 9, 10, 10);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.strokeRect(boxX + 12, itemY - 9, 10, 10);

          ctx.fillStyle = '#ffffff';
          ctx.fillText(comp.name, boxX + 28, itemY);
        });
      }

      ctx.restore();
    }

    drawStatusOverlay(ctx, w, h) {
      ctx.save();
      ctx.font = '11px "Share Tech Mono", monospace';
      ctx.fillStyle = 'rgba(0, 210, 255, 0.70)';
      ctx.textBaseline = 'alphabetic';

      let coordText = 'CURSEUR: ---';
      if (this.isPointerInside) {
        const geo = screenToGeo(this.pointerX, this.pointerY, this.camera, w, h);
        const latStr = `${Math.abs(geo.lat).toFixed(2)}°${geo.lat >= 0 ? 'N' : 'S'}`;
        const lonStr = `${Math.abs(geo.lon).toFixed(2)}°${geo.lon >= 0 ? 'E' : 'W'}`;
        coordText = `CURSEUR: ${latStr} ${lonStr}`;
      }

      const leftStatus = `${coordText}  |  ZOOM: ${(this.camera.zoom * 100).toFixed(0)}%`;
      ctx.textAlign = 'left';
      ctx.fillText(leftStatus, 20, h - 16);

      // Évite tout chevauchement sur les fenêtres étroites
      if (w >= 900) {
        ctx.textAlign = 'center';
        ctx.fillText(PROJECT_META.credits, w / 2, h - 16);
      }

      ctx.restore();
    }
  }

  root.AirTrafic = root.AirTrafic || {};
  root.AirTrafic.BoardRenderer = BoardRenderer;
})(typeof window !== 'undefined' ? window : globalThis);
