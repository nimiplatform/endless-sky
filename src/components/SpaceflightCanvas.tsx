import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Anchor, Crosshair, Navigation, Play, Zap } from 'lucide-react';
import {
  computeShipStats,
  getActiveShip,
  getStarSystem,
  getUsedCargoTons,
  STAR_SYSTEMS,
  type PilotProfileState,
} from '@/core/galaxy';

interface SpaceflightCanvasProps {
  readonly state: PilotProfileState;
  readonly onDockAtPlanet: () => void;
  readonly onUndock: () => void;
  readonly onPirateBounty: (credits: number) => void;
}

interface LaserBolt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface PirateDrone {
  x: number;
  y: number;
  angle: number;
  hp: number;
  maxHp: number;
}

export const SpaceflightCanvas: React.FC<SpaceflightCanvasProps> = ({
  state,
  onDockAtPlanet,
  onUndock,
  onPirateBounty,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const autopilotRef = useRef(false);
  const dockedRef = useRef(state.docked);
  const [autopilot, setAutopilot] = useState(false);
  const [telemetry, setTelemetry] = useState({
    speed: 0,
    headingDeg: 0,
    planetDist: 0,
    piratesCleared: 0,
  });

  const currentSys = getStarSystem(state.currentSystemId) ?? STAR_SYSTEMS[0]!;
  const activeShip = getActiveShip(state);
  const stats = useMemo(
    () => computeShipStats(activeShip, getUsedCargoTons(state)),
    [activeShip, state],
  );

  useEffect(() => {
    dockedRef.current = state.docked;
    if (state.docked) {
      autopilotRef.current = false;
      setAutopilot(false);
    }
  }, [state.docked]);

  const shipSimRef = useRef({
    x: 150,
    y: 250,
    vx: 0,
    vy: 0,
    angle: -0.35,
    cooldown: 0,
    planetOrbitAngle: 0.9,
    bolts: [] as LaserBolt[],
    drones: [] as PirateDrone[],
    piratesCleared: 0,
  });

  // Reset orbital spawns whenever star system changes
  useEffect(() => {
    const count = currentSys.dangerLevel;
    const drones: PirateDrone[] = Array.from({ length: count }, (_, idx) => ({
      x: 420 + idx * 70,
      y: 110 + idx * 120,
      angle: idx * 2.1,
      hp: 40 + currentSys.dangerLevel * 20,
      maxHp: 40 + currentSys.dangerLevel * 20,
    }));
    shipSimRef.current = {
      ...shipSimRef.current,
      x: 150,
      y: 260,
      vx: 0,
      vy: 0,
      angle: 0,
      bolts: [],
      drones,
    };
  }, [currentSys.id, currentSys.dangerLevel]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        keysRef.current.add(key);
        if (dockedRef.current && (key === 'w' || key === 'arrowup')) {
          onUndock();
        }
        if (['w', 'a', 'd', 'arrowup', 'arrowleft', 'arrowright'].includes(key)) {
          autopilotRef.current = false;
          setAutopilot(false);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onUndock]);

  useEffect(() => {
    let rafId = 0;
    let frameCount = 0;
    const W = 720;
    const H = 420;
    const starX = 360;
    const starY = 210;
    const orbitRadius = 152;
    const accelRate = Math.max(0.08, Math.min(0.26, (stats.thrust / Math.max(80, stats.totalMass)) * 1.1));
    const boltDamage = Math.max(14, Math.round(stats.dps * 0.7));

    const step = () => {
      const sim = shipSimRef.current;
      sim.planetOrbitAngle += 0.0022;
      const planetX = starX + Math.cos(sim.planetOrbitAngle) * orbitRadius;
      const planetY = starY + Math.sin(sim.planetOrbitAngle) * (orbitRadius * 0.74);

      if (dockedRef.current) {
        sim.x = planetX;
        sim.y = planetY;
        sim.vx = 0;
        sim.vy = 0;
      } else {
        const keys = keysRef.current;
        if (autopilotRef.current) {
          const dx = planetX - sim.x;
          const dy = planetY - sim.y;
          const dist = Math.hypot(dx, dy);
          const targetAngle = Math.atan2(dy, dx);
          let diff = targetAngle - sim.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          sim.angle += Math.max(-0.09, Math.min(0.09, diff));

          if (dist < 24) {
            sim.vx *= 0.8;
            sim.vy *= 0.8;
            autopilotRef.current = false;
            setAutopilot(false);
            onDockAtPlanet();
          } else {
            const desiredSpeed = Math.min(3.4, dist * 0.05);
            sim.vx += (Math.cos(sim.angle) * desiredSpeed - sim.vx) * 0.08;
            sim.vy += (Math.sin(sim.angle) * desiredSpeed - sim.vy) * 0.08;
          }
        } else {
          if (keys.has('a') || keys.has('arrowleft')) sim.angle -= 0.068;
          if (keys.has('d') || keys.has('arrowright')) sim.angle += 0.068;
          if (keys.has('w') || keys.has('arrowup')) {
            sim.vx += Math.cos(sim.angle) * accelRate;
            sim.vy += Math.sin(sim.angle) * accelRate;
          }
          if (keys.has('s') || keys.has('arrowdown')) {
            sim.vx *= 0.92;
            sim.vy *= 0.92;
          }
        }

        if (sim.cooldown > 0) sim.cooldown -= 1;
        if (keys.has(' ') && sim.cooldown <= 0 && stats.dps > 0) {
          sim.cooldown = 12;
          sim.bolts.push({
            x: sim.x + Math.cos(sim.angle) * 14,
            y: sim.y + Math.sin(sim.angle) * 14,
            vx: Math.cos(sim.angle) * 7.2 + sim.vx * 0.35,
            vy: Math.sin(sim.angle) * 7.2 + sim.vy * 0.35,
            life: 52,
          });
        }

        // Gentle space drag & speed cap
        sim.vx *= 0.986;
        sim.vy *= 0.986;
        const speed = Math.hypot(sim.vx, sim.vy);
        if (speed > 4.6) {
          sim.vx = (sim.vx / speed) * 4.6;
          sim.vy = (sim.vy / speed) * 4.6;
        }
        sim.x = (sim.x + sim.vx + W) % W;
        sim.y = (sim.y + sim.vy + H) % H;
      }

      // Move bolts & check pirate drone hits
      for (let i = sim.bolts.length - 1; i >= 0; i -= 1) {
        const b = sim.bolts[i]!;
        b.x += b.vx;
        b.y += b.vy;
        b.life -= 1;
        let hit = false;
        for (let j = sim.drones.length - 1; j >= 0; j -= 1) {
          const d = sim.drones[j]!;
          if (Math.hypot(b.x - d.x, b.y - d.y) < 16) {
            d.hp -= boltDamage;
            hit = true;
            if (d.hp <= 0) {
              sim.drones.splice(j, 1);
              sim.piratesCleared += 1;
              onPirateBounty(2500 * currentSys.dangerLevel);
            }
            break;
          }
        }
        if (hit || b.life <= 0) {
          sim.bolts.splice(i, 1);
        }
      }

      // Roam pirate drones gently around outer belt
      for (const d of sim.drones) {
        d.angle += 0.015;
        d.x = (d.x + Math.cos(d.angle) * 0.85 + W) % W;
        d.y = (d.y + Math.sin(d.angle) * 0.65 + H) % H;
      }

      // Render canvas
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#070a12';
        ctx.fillRect(0, 0, W, H);

        // Starfield
        for (let i = 0; i < 60; i += 1) {
          const sx = (i * 127 + 19) % W;
          const sy = (i * 211 + 43) % H;
          ctx.fillStyle = i % 4 === 0 ? 'rgba(125,211,252,0.45)' : 'rgba(226,232,240,0.3)';
          ctx.fillRect(sx, sy, i % 5 === 0 ? 2 : 1.2, i % 5 === 0 ? 2 : 1.2);
        }

        // Orbit ellipse
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.setLineDash([4, 5]);
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.12) {
          const ox = starX + Math.cos(a) * orbitRadius;
          const oy = starY + Math.sin(a) * (orbitRadius * 0.74);
          if (a === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
        }
        ctx.stroke();
        ctx.restore();

        // Central star corona
        const starGrad = ctx.createRadialGradient(starX, starY, 4, starX, starY, 34);
        starGrad.addColorStop(0, currentSys.starColor);
        starGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.28)');
        starGrad.addColorStop(1, 'rgba(7, 10, 18, 0)');
        ctx.fillStyle = starGrad;
        ctx.beginPath();
        ctx.arc(starX, starY, 34, 0, Math.PI * 2);
        ctx.fill();

        // Orbiting Planet & Docking Ring
        ctx.beginPath();
        ctx.arc(planetX, planetY, 26, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(planetX, planetY, 16, 0, Math.PI * 2);
        ctx.fillStyle = currentSys.planetColor;
        ctx.fill();

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(currentSys.planetName, planetX, planetY + 38);

        // Pirate Drones
        for (const d of sim.drones) {
          ctx.save();
          ctx.translate(d.x, d.y);
          ctx.rotate(d.angle);
          ctx.strokeStyle = '#f87171';
          ctx.fillStyle = 'rgba(248, 113, 113, 0.2)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(10, 0);
          ctx.lineTo(-7, 7);
          ctx.lineTo(-4, 0);
          ctx.lineTo(-7, -7);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // Laser Bolts
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        for (const b of sim.bolts) {
          ctx.beginPath();
          ctx.moveTo(b.x, b.y);
          ctx.lineTo(b.x - b.vx * 1.4, b.y - b.vy * 1.4);
          ctx.stroke();
        }

        // Player Starship Vector Silhouette
        ctx.save();
        ctx.translate(sim.x, sim.y);
        ctx.rotate(sim.angle);
        const thrusting =
          !dockedRef.current &&
          (keysRef.current.has('w') || keysRef.current.has('arrowup') || autopilotRef.current);
        if (thrusting) {
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.moveTo(-10, -3.5);
          ctx.lineTo(-20 - Math.random() * 6, 0);
          ctx.lineTo(-10, 3.5);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(15, 0);
        ctx.lineTo(-11, 9);
        ctx.lineTo(-6, 0);
        ctx.lineTo(-11, -9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      frameCount += 1;
      if (frameCount % 8 === 0) {
        const speed = Math.round(Math.hypot(sim.vx, sim.vy) * 120);
        const headingDeg = Math.round(((sim.angle * 180) / Math.PI + 360) % 360);
        const planetDist = Math.round(Math.hypot(planetX - sim.x, planetY - sim.y));
        setTelemetry({
          speed,
          headingDeg,
          planetDist,
          piratesCleared: sim.piratesCleared,
        });
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [currentSys, onDockAtPlanet, onPirateBounty, stats.dps, stats.thrust, stats.totalMass]);

  const handleToggleAutopilot = () => {
    if (state.docked) {
      onUndock();
    }
    const next = !autopilotRef.current;
    autopilotRef.current = next;
    setAutopilot(next);
  };

  const handleFirePulse = () => {
    if (state.docked) onUndock();
    const sim = shipSimRef.current;
    if (stats.dps > 0) {
      sim.bolts.push({
        x: sim.x + Math.cos(sim.angle) * 14,
        y: sim.y + Math.sin(sim.angle) * 14,
        vx: Math.cos(sim.angle) * 7.2 + sim.vx * 0.35,
        vy: Math.sin(sim.angle) * 7.2 + sim.vy * 0.35,
        life: 52,
      });
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-[var(--es-border)] bg-[#070a12] text-[#e6f0ff]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-500/20 bg-[#0a101d] px-3.5 py-2 text-xs">
        <div className="flex items-center gap-2">
          <Navigation className="h-3.5 w-3.5 text-cyan-400" />
          <span className="font-semibold tracking-wider text-cyan-300 uppercase">
            2D Orbital Flight · {currentSys.name}
          </span>
          <span
            className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
              state.docked
                ? 'bg-emerald-500/20 text-emerald-300'
                : autopilot
                  ? 'bg-amber-500/20 text-amber-300'
                  : 'bg-cyan-500/20 text-cyan-300'
            }`}
          >
            {state.docked ? `DOCKED · ${currentSys.planetName}` : autopilot ? 'AUTOPILOT APPROACH' : 'IN ORBIT'}
          </span>
        </div>
        <div className="es-mono flex items-center gap-3 text-[11px] text-slate-300">
          <span>SPD {telemetry.speed} m/s</span>
          <span>HDG {telemetry.headingDeg}°</span>
          <span>PORT {telemetry.planetDist} km</span>
          {telemetry.piratesCleared > 0 && (
            <span className="text-amber-300">BOUNTIES {telemetry.piratesCleared}</span>
          )}
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#070a12]">
        <canvas
          ref={canvasRef}
          width={720}
          height={420}
          data-testid="es-flight-canvas"
          className="h-full w-full object-contain"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-cyan-500/20 bg-[#0b1221] px-4 py-2.5 text-xs">
        <div className="text-[11px] text-slate-400">
          Controls: <strong className="text-slate-200">WASD / Arrows</strong> fly ·{' '}
          <strong className="text-slate-200">Space</strong> fire weapons ({stats.dps} DPS) · Red drones yield salvage bounties
        </div>
        <div className="flex items-center gap-2">
          {state.docked ? (
            <button
              type="button"
              onClick={onUndock}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
            >
              <Play className="h-3.5 w-3.5" /> Undock into Orbit
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleFirePulse}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/15 px-3 py-1.5 text-xs font-medium text-amber-200 hover:bg-amber-500/25"
              >
                <Zap className="h-3.5 w-3.5" /> Fire
              </button>
              <button
                type="button"
                onClick={handleToggleAutopilot}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
              >
                {autopilot ? <Crosshair className="h-3.5 w-3.5" /> : <Anchor className="h-3.5 w-3.5" />}
                {autopilot ? 'Cancel Autopilot' : `Autopilot Dock (${currentSys.planetName})`}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
