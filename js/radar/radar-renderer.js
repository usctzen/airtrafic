/**
 * Moteur de rendu Radar Canvas 2D
 * Rendu haute performance vectoriel : carte mondiale, aéroports réels, routes géodésiques, avions et balayage radar.
 */

import { geoToScreen, screenToGeo, geoToWorld } from '../geo/projection.js';
import { WORLD_LANDMASSES, GRATICULES } from '../geo/world-data.js';
import { AIRPORTS } from '../config/airports.js';
import { ROUTES } from '../config/routes.js';
import { interpolatePosition, generateGreatCircleArc } from '../geo/great-circle.js';

export class RadarRenderer {
  constructor(canvas, camera, state, soundEffects) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.camera = camera;
    this.state = state;
    this.audio = soundEffects;

    // Configuration visuelle du radar
    this.radarSweepAngle = 0;
    this.radarSweepSpeed = 0.015;
    this.enableRadarSweep = true;
    this.enableCRTScanlines = true;

    // Cache des arcs géodésiques pré-calculés pour performance maximale
    this.cachedRoutes = new Map();
    this.precomputeRouteArcs();

    // État d'interaction
    this.hoveredAirport = null;
    this.selectedAirport = null;
    this.mouseX = 0;
    this.mouseY = 0;

    this.initCanvasSize();
    this.bindInteractions();
  }

  initCanvasSize() {
    const resize = () => {
      const parent = this.canvas.parentElement;
      const dpr = window.devicePixelRatio || 1;
      const w = parent && parent.clientWidth > 0 ? parent.clientWidth : window.innerWidth;
      const h = parent && parent.clientHeight > 0 ? parent.clientHeight : window.innerHeight;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.displayWidth = w;
      this.displayHeight = h;
    };

    window.addEventListener('resize', resize);
    resize();
  }

  precomputeRouteArcs() {
    for (const route of ROUTES) {
      const fromAp = AIRPORTS[route.from];
      const toAp = AIRPORTS[route.to];
      if (fromAp && toAp) {
        const arcPoints = generateGreatCircleArc(fromAp.lat, fromAp.lon, toAp.lat, toAp.lon, 28);
        this.cachedRoutes.set(route.id, arcPoints);
      }
    }
  }

  bindInteractions() {
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;

      this.checkHover(this.mouseX, this.mouseY);
    });

    this.canvas.addEventListener('click', (e) => {
      if (this.camera.isDragging) return;
      if (this.hoveredAirport) {
        this.selectedAirport = this.hoveredAirport;
        if (this.audio) this.audio.playClick();
        if (typeof this.onAirportSelected === 'function') {
          this.onAirportSelected(this.hoveredAirport);
        }
      }
    });
  }

  checkHover(screenX, screenY) {
    let found = null;
    const hitRadius = 24;

    for (const key in AIRPORTS) {
      const airport = AIRPORTS[key];
      const screenPos = geoToScreen(airport.lat, airport.lon, this.camera, this.displayWidth, this.displayHeight);
      const dist = Math.hypot(screenPos.x - screenX, screenPos.y - screenY);

      if (dist <= hitRadius) {
        found = airport;
        break;
      }
    }

    if (found !== this.hoveredAirport) {
      this.hoveredAirport = found;
      this.canvas.style.cursor = found ? 'pointer' : 'crosshair';
      if (found && this.audio) {
        this.audio.playRadarPing();
      }
    }
  }

  /**
   * Boucle principale de rendu du radar
   */
  render() {
    const ctx = this.ctx;
    const w = this.displayWidth;
    const h = this.displayHeight;
    const dpr = window.devicePixelRatio || 1;

    this.camera.update();

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Fond sombre de la console radar
    ctx.fillStyle = '#060c17';
    ctx.fillRect(0, 0, w, h);

    // 2. Graticules & Méridiens
    this.renderGraticules(ctx, w, h);

    // 3. Réseau des routes aériennes internationales
    this.renderRoutes(ctx, w, h);

    // 4. Aéroports et balises radio
    this.renderAirports(ctx, w, h);

    // 6. Avions en vol et au sol
    this.renderAircrafts(ctx, w, h);

    // 7. Effet de balayage radar (Radar Sweep)
    if (this.enableRadarSweep) {
      this.renderRadarSweep(ctx, w, h);
    }

    // 8. Viseur / Anneaux tactiques du HUD
    this.renderTacticalHUD(ctx, w, h);

    // 9. Tooltip d'aéroport survolé
    if (this.hoveredAirport) {
      this.renderAirportTooltip(ctx, this.hoveredAirport, w, h);
    }

    ctx.restore();
  }

  renderGraticules(ctx, w, h) {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 180, 216, 0.12)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);

    // Parallèles (Latitude)
    for (const lat of GRATICULES.parallels) {
      ctx.beginPath();
      for (let lon = -180; lon <= 180; lon += 10) {
        const pt = geoToScreen(lat, lon, this.camera, w, h);
        if (lon === -180) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }

    // Méridiens (Longitude)
    for (const lon of GRATICULES.meridians) {
      ctx.beginPath();
      for (let lat = -75; lat <= 75; lat += 5) {
        const pt = geoToScreen(lat, lon, this.camera, w, h);
        if (lat === -75) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
    }

    // Équateur en surbrillance
    ctx.strokeStyle = 'rgba(0, 240, 168, 0.25)';
    ctx.setLineDash([]);
    ctx.beginPath();
    for (let lon = -180; lon <= 180; lon += 10) {
      const pt = geoToScreen(0, lon, this.camera, w, h);
      if (lon === -180) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();

    ctx.restore();
  }

  renderRoutes(ctx, w, h) {
    ctx.save();

    for (const route of ROUTES) {
      const arc = this.cachedRoutes.get(route.id);
      if (!arc || arc.length < 2) continue;

      const ownerId = this.state.routeOwners[route.id];
      const owner = ownerId ? this.state.getPlayerById(ownerId) : null;

      // Style de la ligne
      if (owner) {
        ctx.strokeStyle = owner.color;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([]);
        ctx.shadowColor = owner.color;
        ctx.shadowBlur = 8;
      } else {
        ctx.strokeStyle = 'rgba(0, 210, 255, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 4]);
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      for (let i = 0; i < arc.length; i++) {
        const pt = geoToScreen(arc[i].lat, arc[i].lon, this.camera, w, h);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();

      // Badge d'exclusivité au centre de la route
      if (owner) {
        const midPoint = arc[Math.floor(arc.length / 2)];
        const midScreen = geoToScreen(midPoint.lat, midPoint.lon, this.camera, w, h);
        
        ctx.fillStyle = owner.color;
        ctx.beginPath();
        ctx.arc(midScreen.x, midScreen.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  renderAirports(ctx, w, h) {
    ctx.save();
    const time = performance.now() * 0.003;

    for (const key in AIRPORTS) {
      const airport = AIRPORTS[key];
      const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);
      const isHovered = this.hoveredAirport && this.hoveredAirport.id === airport.id;
      const isSelected = this.selectedAirport && this.selectedAirport.id === airport.id;

      // Détecter si un joueur ou bot est présent à cet aéroport
      const presentPlayers = this.state.players.filter(
        p => p.status === 'ground' && p.currentAirport === airport.id
      );

      // Halo pulsant
      const pulse = Math.sin(time + airport.lat) * 2;
      const baseRadius = isHovered ? 8 : 5.5;

      ctx.shadowColor = isHovered ? '#00ffcc' : airport.color;
      ctx.shadowBlur = isHovered ? 14 : 8;

      // Cercle externe de portée
      ctx.strokeStyle = isHovered ? '#00ffcc' : 'rgba(0, 210, 255, 0.4)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, baseRadius + 4 + pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Balise centrale
      ctx.fillStyle = isHovered ? '#ffffff' : (airport.color || '#00d2ff');
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, baseRadius, 0, Math.PI * 2);
      ctx.fill();

      // Étiquette de l'aéroport
      ctx.font = isHovered ? 'bold 12px "Share Tech Mono", monospace' : '10px "Share Tech Mono", monospace';
      ctx.fillStyle = isHovered ? '#00ffcc' : '#b0e0f8';
      ctx.textAlign = 'center';
      ctx.shadowBlur = 4;
      ctx.fillText(`${airport.name.toUpperCase()} [${airport.iata}]`, pos.x, pos.y - 12);

      // Indicateurs des flottes au sol
      if (presentPlayers.length > 0) {
        presentPlayers.forEach((p, idx) => {
          const offsetX = (idx - (presentPlayers.length - 1) / 2) * 12;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(pos.x + offsetX, pos.y + 14, 3.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }

    ctx.restore();
  }

  renderAircrafts(ctx, w, h) {
    ctx.save();

    for (const player of this.state.players) {
      if (player.status === 'in_flight' && player.flightData) {
        const { from, to, progress } = player.flightData;
        const fromAp = AIRPORTS[from];
        const toAp = AIRPORTS[to];

        if (fromAp && toAp) {
          const curPos = interpolatePosition(fromAp.lat, fromAp.lon, toAp.lat, toAp.lon, progress);
          const screenPos = geoToScreen(curPos.lat, curPos.lon, this.camera, w, h);

          this.drawSupersonicPlane(ctx, screenPos.x, screenPos.y, curPos.heading, player);
          this.drawFlightDataTag(ctx, screenPos.x, screenPos.y, player, curPos);
        }
      }
    }

    ctx.restore();
  }

  /**
   * Dessine la silhouette d'un Concorde / avion supersonique orienté selon son cap
   */
  drawSupersonicPlane(ctx, x, y, headingDeg, player) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((headingDeg * Math.PI) / 180);

    // Traînée lumineuse arrière
    const gradient = ctx.createLinearGradient(0, 18, 0, 4);
    gradient.addColorStop(0, 'rgba(0, 210, 255, 0)');
    gradient.addColorStop(1, player.color);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(-3, 6);
    ctx.lineTo(0, 22);
    ctx.lineTo(3, 6);
    ctx.closePath();
    ctx.fill();

    // Silhouette delta supersonique
    ctx.fillStyle = player.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.shadowColor = player.color;
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.moveTo(0, -14); // Nez effilé
    ctx.lineTo(2.5, -4);
    ctx.lineTo(10, 4);  // Aile droite
    ctx.lineTo(4, 6);
    ctx.lineTo(0, 8);   // Empennage
    ctx.lineTo(-4, 6);
    ctx.lineTo(-10, 4); // Aile gauche
    ctx.lineTo(-2.5, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Étiquette de données radar du vol (Callsign, Mach, FL, PAX)
   */
  drawFlightDataTag(ctx, x, y, player, curPos) {
    ctx.save();
    const tagX = x + 16;
    const tagY = y - 10;

    // Ligne directrice
    ctx.strokeStyle = 'rgba(0, 240, 168, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tagX - 4, tagY + 6);
    ctx.lineTo(tagX + 70, tagY + 6);
    ctx.stroke();

    // Bloc texte
    ctx.font = '9px "Share Tech Mono", monospace';
    ctx.fillStyle = '#00f0a8';
    ctx.textAlign = 'left';
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 4;

    const paxText = player.flightData.isFerry ? 'FERRY' : `${player.flightData.passengers} PAX`;
    ctx.fillText(`${player.name.substring(0, 10).toUpperCase()}`, tagX, tagY);
    ctx.fillText(`FL550 | M2.0 | ${paxText}`, tagX, tagY + 12);

    ctx.restore();
  }

  renderRadarSweep(ctx, w, h) {
    ctx.save();
    this.radarSweepAngle += this.radarSweepSpeed;
    if (this.radarSweepAngle > Math.PI * 2) {
      this.radarSweepAngle -= Math.PI * 2;
    }

    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.max(w, h);

    // Cône de balayage dégradé
    const sweepGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    sweepGradient.addColorStop(0, 'rgba(0, 240, 168, 0.08)');
    sweepGradient.addColorStop(1, 'rgba(0, 240, 168, 0)');

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, this.radarSweepAngle - 0.35, this.radarSweepAngle);
    ctx.closePath();
    ctx.fillStyle = sweepGradient;
    ctx.fill();

    // Ligne de balayage principale
    ctx.strokeStyle = 'rgba(0, 255, 200, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(this.radarSweepAngle) * radius, cy + Math.sin(this.radarSweepAngle) * radius);
    ctx.stroke();

    ctx.restore();
  }

  renderTacticalHUD(ctx, w, h) {
    ctx.save();
    const cx = w / 2;
    const cy = h / 2;

    // Anneaux de portée concentriques
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.06)';
    ctx.lineWidth = 1;
    [150, 300, 450, 600].forEach(r => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Réticule central
    ctx.strokeStyle = 'rgba(0, 210, 255, 0.2)';
    ctx.beginPath();
    ctx.moveTo(cx - 15, cy);
    ctx.lineTo(cx + 15, cy);
    ctx.moveTo(cx, cy - 15);
    ctx.lineTo(cx, cy + 15);
    ctx.stroke();

    // Affichage des coordonnées GPS sous le curseur
    const geo = screenToGeo(this.mouseX, this.mouseY, this.camera, w, h);
    ctx.font = '10px "Share Tech Mono", monospace';
    ctx.fillStyle = 'rgba(0, 210, 255, 0.7)';
    ctx.textAlign = 'right';
    const latStr = `${Math.abs(geo.lat).toFixed(2)}°${geo.lat >= 0 ? 'N' : 'S'}`;
    const lonStr = `${Math.abs(geo.lon).toFixed(2)}°${geo.lon >= 0 ? 'E' : 'W'}`;
    ctx.fillText(`GPS: ${latStr} ${lonStr} | ZOOM: ${(this.camera.zoom * 100).toFixed(0)}%`, w - 20, h - 20);

    ctx.restore();
  }

  renderAirportTooltip(ctx, airport, w, h) {
    const pos = geoToScreen(airport.lat, airport.lon, this.camera, w, h);
    const boxW = 190;
    const boxH = 75;
    let boxX = pos.x + 15;
    let boxY = pos.y - 40;

    // Clamp à l'écran
    if (boxX + boxW > w - 10) boxX = pos.x - boxW - 15;
    if (boxY < 10) boxY = 10;
    if (boxY + boxH > h - 10) boxY = h - boxH - 10;

    ctx.save();
    // Fond semi-transparent
    ctx.fillStyle = 'rgba(6, 16, 30, 0.92)';
    ctx.strokeStyle = '#00f0a8';
    ctx.lineWidth = 1;
    ctx.shadowColor = '#00f0a8';
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.rect(boxX, boxY, boxW, boxH);
    ctx.fill();
    ctx.stroke();

    // Textes
    ctx.font = 'bold 11px "Share Tech Mono", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(`${airport.fullName} (${airport.iata})`, boxX + 10, boxY + 18);

    ctx.font = '10px "Share Tech Mono", monospace';
    ctx.fillStyle = '#00d2ff';
    ctx.fillText(`Région: ${airport.region}`, boxX + 10, boxY + 34);
    ctx.fillText(`GPS: ${airport.lat.toFixed(2)}°, ${airport.lon.toFixed(2)}°`, boxX + 10, boxY + 48);

    // Contrats au départ disponibles
    const availContracts = this.state.contracts.filter(c => c.from === airport.id).length;
    ctx.fillStyle = availContracts > 0 ? '#00f0a8' : '#94a3b8';
    ctx.fillText(`Contrats au départ: ${availContracts}`, boxX + 10, boxY + 64);

    ctx.restore();
  }
}
