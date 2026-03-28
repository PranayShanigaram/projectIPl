// src/pages/ArenaPage.tsx - Minimal 1v1 Bubble Brawl
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "../App.css";
import { recordHit, recordKill } from "../utils/statsClient";

// Types
export interface BubbleData {
  x: number;
  y: number;
  radius: number;
  health: number;
  imgSrc: string;
  vx: number;
  vy: number;
  id: number;
  name?: string;
}

export interface Spike {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

interface SuperPower {
  name: string;
  damage: number;
}

// Powers - 5 core powers only
const SUPER_BUBBLE_TYPES: { [k: string]: SuperPower } = {
  shuriken: { name: "Shuriken", damage: 7 },
  flame: { name: "Flame Shot", damage: 5 },
  laser: { name: "Laser Beam", damage: 7 },
  missile: { name: "Missile", damage: 8 },
  bomb: { name: "Bomb", damage: 7.5 },
};

const ARENA_SHAPES = {
  RECTANGLE: "rectangle",
  CIRCLE: "circle",
  HEXAGON: "hexagon",
  HOURGLASS: "hourglass",
  DIAMOND: "diamond",
  CROSS: "cross",
  PENTAGON: "pentagon",
  SPIRAL: "spiral",
  FUNNEL: "funnel",
  WAVE: "wave",
} as const;

type ArenaShape = typeof ARENA_SHAPES[keyof typeof ARENA_SHAPES];

// Helper functions
const dist = (x1: number, y1: number, x2: number, y2: number) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy) || 0.0001;
};

const separatePair = (ax: number, ay: number, ar: number, bx: number, by: number, br: number) => {
  const dx = bx - ax;
  const dy = by - ay;
  const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
  const overlap = ar + br - d;
  if (overlap > 0) {
    const ux = dx / d;
    const uy = dy / d;
    return {
      ax: ax - ux * (overlap / 2),
      ay: ay - uy * (overlap / 2),
      bx: bx + ux * (overlap / 2),
      by: by + uy * (overlap / 2),
    };
  }
  return { ax, ay, bx, by };
};

const bouncePairVel = (avx: number, avy: number, bvx: number, bvy: number, ax: number, ay: number, bx: number, by: number) => {
  const vx = avx - bvx;
  const vy = avy - bvy;
  const dx = ax - bx;
  const dy = ay - by;
  const d2 = dx * dx + dy * dy;
  if (d2 === 0) return { avx, avy, bvx, bvy };
  const dot = vx * dx + vy * dy;
  if (dot > 0) return { avx, avy, bvx, bvy };
  const collisionScale = dot / d2;
  const cx = dx * collisionScale;
  const cy = dy * collisionScale;
  return { avx: avx - cx, avy: avy - cy, bvx: bvx + cx, bvy: bvy + cy };
};

type Projectile = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  type: keyof typeof SUPER_BUBBLE_TYPES;
  fromBubbleId?: number;
  createdAt?: number;
};

type BubblePower = {
  type: keyof typeof SUPER_BUBBLE_TYPES;
  expiresAt: number;
  lastShot: number;
};

let nextBubbleId = 1;
let nextProjectileId = Date.now();
const spikeSize = 15;

// Main Component
const ArenaPage: React.FC = () => {
  const speed = 3;
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageListRef = useRef<string[]>([]);

  // State
  const [arenaShape] = useState<ArenaShape>(ARENA_SHAPES.RECTANGLE);
  const [isRunning, setIsRunning] = useState(false);
  const [, setUiBubblesSnapshot] = useState<BubbleData[]>([]);
  const [, setProjectiles] = useState<Projectile[]>([]);
  const [winner, setWinner] = useState<BubbleData | null>(null);

  const [speedMultiplier, setSpeedMultiplier] = useState(1.5);
  const [pageBackgroundColor, setPageBackgroundColor] = useState('#111111');
  const [arenaInsideColor, setArenaInsideColor] = useState('#0d0d0d');

  // Spikes & Blades
  const [spikeEnabled, setSpikeEnabled] = useState(false);
  const [spikeCount, setSpikeCount] = useState(1);
  const [spikePositions, setSpikePositions] = useState<Omit<Spike, "size">[]>([]);

  const [bladeEnabled, setBladeEnabled] = useState(false);

  // Powers
  const [selectedPowers, setSelectedPowers] = useState<{ [k in keyof typeof SUPER_BUBBLE_TYPES]?: boolean }>({
    shuriken: true,
    flame: true,
    laser: true,
    missile: true,
    bomb: true,
  });

  // Refs
  const countRef = useRef(0);
  const xRef = useRef<Float32Array>(new Float32Array(2));
  const yRef = useRef<Float32Array>(new Float32Array(2));
  const vxRef = useRef<Float32Array>(new Float32Array(2));
  const vyRef = useRef<Float32Array>(new Float32Array(2));
  const rRef = useRef<Float32Array>(new Float32Array(2));
  const healthRef = useRef<Float32Array>(new Float32Array(2));
  const idListRef = useRef<Uint32Array>(new Uint32Array(2));
  const imageUrlsRef = useRef<string[]>([]);
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const projectilesRef = useRef<Projectile[]>([]);
  const bubblePowersRef = useRef<Map<number, BubblePower>>(new Map());
  const bladeRotationRef = useRef<number>(0);
  const bladeAssignmentsRef = useRef<Set<number>>(new Set());
  const gameStartTimeRef = useRef<number>(0);
  const preAssignedAppliedRef = useRef<boolean>(false);

  // Initialize game
  useEffect(() => {
    const initGame = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/brawl1v1imgs");
        const images = await res.json();
        imageListRef.current = images;

        if (images.length < 2) {
          console.warn("Not enough images for 1v1 brawl");
          return;
        }

        // Create 2 bubbles
        const bubble1 = {
          id: nextBubbleId++,
          x: 150,
          y: 400,
          vx: 2,
          vy: 0,
          radius: 30,
          health: 100,
          imgSrc: images[0],
          name: images[0],
        };

        const bubble2 = {
          id: nextBubbleId++,
          x: 950,
          y: 400,
          vx: -2,
          vy: 0,
          radius: 30,
          health: 100,
          imgSrc: images[1],
          name: images[1],
        };

        // Populate refs
        countRef.current = 2;
        xRef.current[0] = bubble1.x;
        xRef.current[1] = bubble2.x;
        yRef.current[0] = bubble1.y;
        yRef.current[1] = bubble2.y;
        vxRef.current[0] = bubble1.vx;
        vxRef.current[1] = bubble2.vx;
        vyRef.current[0] = bubble1.vy;
        vyRef.current[1] = bubble2.vy;
        rRef.current[0] = bubble1.radius;
        rRef.current[1] = bubble2.radius;
        healthRef.current[0] = bubble1.health;
        healthRef.current[1] = bubble2.health;
        idListRef.current[0] = bubble1.id;
        idListRef.current[1] = bubble2.id;
        imageUrlsRef.current = [bubble1.imgSrc, bubble2.imgSrc];

        setUiBubblesSnapshot([bubble1, bubble2]);
        preAssignedAppliedRef.current = false;
      } catch (e) {
        console.error("Failed to load 1v1 images:", e);
      }
    };

    initGame();
  }, []);

  // Load images
  useEffect(() => {
    imageUrlsRef.current.forEach((url: string) => {
      if (!imagesRef.current.has(url)) {
        const img = new Image();
        img.src = `http://localhost:5000/api/brawlimgs/${url}`;
        img.onload = () => imagesRef.current.set(url, img);
      }
    });
  }, []);

  // Preassign powers for 1v1
  useEffect(() => {
    if (!preAssignedAppliedRef.current && countRef.current >= 2) {
      const powerKeys = Object.keys(selectedPowers).filter(k => selectedPowers[k as keyof typeof SUPER_BUBBLE_TYPES]);
      if (powerKeys.length > 0) {
        for (let i = 0; i < countRef.current; i++) {
          const power = powerKeys[Math.floor(Math.random() * powerKeys.length)] as keyof typeof SUPER_BUBBLE_TYPES;
          const bubblePower: BubblePower = {
            type: power,
            expiresAt: 0,
            lastShot: 0,
          };
          bubblePowersRef.current.set(idListRef.current[i], bubblePower);
        }
        preAssignedAppliedRef.current = true;
      }
    }
  }, [selectedPowers]);

  // Main game loop
  useLayoutEffect(() => {
    if (!isRunning || countRef.current < 2) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    const gameLoop = () => {
      const n = countRef.current;
      const x = xRef.current;
      const y = yRef.current;
      const vx = vxRef.current;
      const vy = vyRef.current;
      const r = rRef.current;
      const health = healthRef.current;

      // Physics update
      for (let i = 0; i < n; i++) {
        if (health[i] <= 0) continue;

        // Gravity
        vy[i] += 0.15;

        // Movement
        x[i] += vx[i] * speed * speedMultiplier;
        y[i] += vy[i] * speed * speedMultiplier;

        // Boundary collision
        const padding = 20;
        if (arenaShape === ARENA_SHAPES.RECTANGLE) {
          if (y[i] - r[i] < padding) {
            y[i] = padding + r[i];
            vy[i] *= -0.8;
          }
          if (y[i] + r[i] > 780) {
            y[i] = 780 - r[i];
            vy[i] *= -0.8;
          }
          if (x[i] - r[i] < padding) {
            x[i] = padding + r[i];
            vx[i] *= -0.8;
          }
          if (x[i] + r[i] > 1100) {
            x[i] = 1100 - r[i];
            vx[i] *= -0.8;
          }
        }
      }

      // Bubble collision
      for (let i = 0; i < n; i++) {
        if (health[i] <= 0) continue;
        for (let j = i + 1; j < n; j++) {
          if (health[j] <= 0) continue;

          const dx = x[j] - x[i];
          const dy = y[j] - y[i];
          const d = Math.sqrt(dx * dx + dy * dy);

          if (d < r[i] + r[j]) {
            const sep = separatePair(x[i], y[i], r[i], x[j], y[j], r[j]);
            x[i] = sep.ax;
            y[i] = sep.ay;
            x[j] = sep.bx;
            y[j] = sep.by;

            const bvel = bouncePairVel(vx[i], vy[i], vx[j], vy[j], x[i], y[i], x[j], y[j]);
            vx[i] = bvel.avx;
            vy[i] = bvel.avy;
            vx[j] = bvel.bvx;
            vy[j] = bvel.bvy;

            // Damage on collision
            health[i] -= 2;
            health[j] -= 2;
            try {
              recordHit(imageUrlsRef.current[j]);
            } catch (e) {}
          }
        }
      }

      // Spike collision
      if (spikeEnabled && spikePositions.length > 0) {
        for (let i = 0; i < n; i++) {
          if (health[i] <= 0) continue;
          for (const spike of spikePositions) {
            const d = dist(x[i], y[i], spike.x, spike.y);
            if (d < r[i] + spikeSize) {
              health[i] -= 15;
              const push = (r[i] + spikeSize - d) * 0.5;
              const ux = (x[i] - spike.x) / (d + 0.0001);
              const uy = (y[i] - spike.y) / (d + 0.0001);
              x[i] += ux * push;
              y[i] += uy * push;
            }
          }
        }
      }

      // Blade collision
      if (bladeEnabled) {
        bladeRotationRef.current += 0.05;
        for (let i = 0; i < n; i++) {
          if (health[i] <= 0 || !bladeAssignmentsRef.current.has(idListRef.current[i])) continue;

          for (let j = 0; j < n; j++) {
            if (i === j || health[j] <= 0) continue;
            const d = dist(x[i], y[i], x[j], y[j]);
            if (d < r[i] + r[j] + 30) {
              health[j] -= 12;
              const push = 5;
              const ux = (x[j] - x[i]) / (d + 0.0001);
              const uy = (y[j] - y[i]) / (d + 0.0001);
              vx[j] += ux * push;
              vy[j] += uy * push;
            }
          }
        }
      }

      // Projectile physics and collision
      projectilesRef.current = projectilesRef.current.filter((p: Projectile) => {
        p.x += p.vx * speed * speedMultiplier;
        p.y += p.vy * speed * speedMultiplier;

        // Out of bounds check
        if (p.x < -50 || p.x > 1150 || p.y < -50 || p.y > 850) return false;

        // Hit bubble
        for (let i = 0; i < n; i++) {
          if (health[i] <= 0 || p.fromBubbleId === idListRef.current[i]) continue;
          const d = dist(p.x, p.y, x[i], y[i]);
          if (d < r[i] + 5) {
            const damage = SUPER_BUBBLE_TYPES[p.type]?.damage || 5;
            health[i] -= damage;
            try {
              recordHit(imageUrlsRef.current[i]);
            } catch (e) {}
            return false;
          }
        }
        return true;
      });

      // Fire projectiles
      for (let i = 0; i < n; i++) {
        if (health[i] <= 0) continue;
        const bubblePower = bubblePowersRef.current.get(idListRef.current[i]);
        if (bubblePower) {
          const now = Date.now();
          if (now - bubblePower.lastShot > 500) {
            const angle = Math.atan2(i === 0 ? 1 : -1, 0);
            const speed = 8;
            projectilesRef.current.push({
              id: nextProjectileId++,
              x: x[i],
              y: y[i],
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              type: bubblePower.type,
              fromBubbleId: idListRef.current[i],
            });
            bubblePower.lastShot = now;
          }
        }
      }

      // Update UI snapshot
      const bubbles: BubbleData[] = [];
      for (let i = 0; i < n; i++) {
        if (health[i] > 0) {
          bubbles.push({
            id: idListRef.current[i],
            x: x[i],
            y: y[i],
            radius: r[i],
            health: health[i],
            imgSrc: imageUrlsRef.current[i],
            vx: vx[i],
            vy: vy[i],
            name: imageUrlsRef.current[i],
          });
        }
      }
      setUiBubblesSnapshot(bubbles);
      setProjectiles([...projectilesRef.current]);

      // Check winner
      let aliveCount = 0;
      let lastBubble: BubbleData | null = null;
      for (let i = 0; i < n; i++) {
        if (health[i] > 0) {
          aliveCount++;
          lastBubble = bubbles.find(b => b.id === idListRef.current[i]) || null;
        }
      }

      if (aliveCount === 1 && lastBubble) {
        setWinner(lastBubble);
        recordKill(lastBubble.name);
        setIsRunning(false);
        return;
      }

      // Render
      ctx.fillStyle = arenaInsideColor;
      ctx.fillRect(0, 0, 1120, 800);

      // Draw arena
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.strokeRect(20, 20, 1080, 760);

      // Draw spikes
      if (spikeEnabled && spikePositions.length > 0) {
        ctx.fillStyle = "#ff6600";
        for (const spike of spikePositions) {
          ctx.beginPath();
          ctx.moveTo(spike.x, spike.y);
          ctx.lineTo(spike.x - 15, spike.y + 25);
          ctx.lineTo(spike.x + 15, spike.y + 25);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Draw blades (rotating ring with teeth)
      if (bladeEnabled) {
        for (let i = 0; i < n; i++) {
          if (!bladeAssignmentsRef.current.has(idListRef.current[i])) continue;
          
          const bx = x[i];
          const by = y[i];
          const br = r[i];
          const ringMiddle = br + 15;
          const innerRadius = br + 8;
          const outerRadius = br + 22;
          const toothSize = 4;

          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(bladeRotationRef.current);

          // Draw ring (donut shape)
          ctx.fillStyle = "rgba(200, 100, 50, 0.7)";
          ctx.beginPath();
          ctx.arc(0, 0, outerRadius, 0, Math.PI * 2);
          ctx.arc(0, 0, innerRadius, 0, Math.PI * 2, true);
          ctx.fill();

          // Draw teeth pointing outward
          ctx.fillStyle = "rgba(220, 120, 60, 0.9)";
          const toothCount = 12;
          for (let t = 0; t < toothCount; t++) {
            const angle = (Math.PI * 2 * t) / toothCount;
            const tx = Math.cos(angle) * ringMiddle;
            const ty = Math.sin(angle) * ringMiddle;
            const tax = Math.cos(angle) * (ringMiddle + toothSize);
            const tay = Math.sin(angle) * (ringMiddle + toothSize);

            ctx.beginPath();
            ctx.moveTo(tx, ty);
            ctx.lineTo(tax - Math.sin(angle) * toothSize * 0.5, tay + Math.cos(angle) * toothSize * 0.5);
            ctx.lineTo(tax + Math.sin(angle) * toothSize * 0.5, tay - Math.cos(angle) * toothSize * 0.5);
            ctx.closePath();
            ctx.fill();
          }

          ctx.restore();
        }
      }

      // Draw bubbles
      for (const bubble of bubbles) {
        let strokeColor = "#2ecc71"; // Green
        if (bubble.health > 60) strokeColor = "#2ecc71"; // Green
        else if (bubble.health > 30) strokeColor = "#f1c40f"; // Yellow
        else strokeColor = "#ff4d4d"; // Red

        // Draw image if loaded
        const img = imagesRef.current.get(bubble.imgSrc);
        if (img && img.complete) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, bubble.x - bubble.radius, bubble.y - bubble.radius, bubble.radius * 2, bubble.radius * 2);
          ctx.restore();
        } else {
          // Fallback circle if image not loaded
          ctx.fillStyle = "rgba(100, 150, 200, 0.5)";
          ctx.beginPath();
          ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Draw circular health bar arc around bubble
        if (bubble.radius >= 8) {
          ctx.beginPath();
          ctx.arc(bubble.x, bubble.y, bubble.radius + 2, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (bubble.health / 100)));
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        // Draw bubble outline
        ctx.beginPath();
        ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw projectiles
      ctx.fillStyle = "#ffff00";
      for (const p of projectilesRef.current) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [isRunning, speedMultiplier, arenaShape, spikeEnabled, bladeEnabled, selectedPowers]);

  // Generate spikes
  useEffect(() => {
    if (spikeEnabled) {
      const spikes: Omit<Spike, "size">[] = [];
      const spacing = 1120 / (spikeCount + 1);
      for (let i = 0; i < spikeCount; i++) {
        spikes.push({
          x: spacing * (i + 1),
          y: 350,
          nx: 0,
          ny: -1,
        });
      }
      setSpikePositions(spikes);
    }
  }, [spikeEnabled, spikeCount]);

  const startGame = () => {
    if (countRef.current < 2) return;
    gameStartTimeRef.current = Date.now();
    setIsRunning(true);
    setWinner(null);
  };

  const resetGame = () => {
    setIsRunning(false);
    setWinner(null);
    setUiBubblesSnapshot([]);
    countRef.current = 0;
    preAssignedAppliedRef.current = false;
    bubblePowersRef.current.clear();
    projectilesRef.current = [];
  };

  return (
    <div ref={arenaRef} style={{ display: "flex", height: "100vh", background: pageBackgroundColor, gap: 10, padding: 10, overflow: "hidden" }}>
      {/* Canvas */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <canvas
          ref={canvasRef}
          width={1120}
          height={800}
          style={{ background: arenaInsideColor, border: "2px solid #fff", flex: 1 }}
        />
      </div>

      {/* Controls */}
      <div style={{ width: 350, background: "rgba(0,0,0,0.5)", border: "1px solid #fff", borderRadius: 8, padding: 20, overflowY: "auto", color: "#fff" }}>
        <h2>🥊 1v1 Brawl</h2>

        {winner ? (
          <div style={{ background: "#4caf50", padding: 20, borderRadius: 8, textAlign: "center", marginBottom: 20 }}>
            <h3>🏆 {winner.name} Wins!</h3>
            <button onClick={resetGame} style={{ padding: "10px 20px", marginTop: 10, background: "#ff9800", border: "none", borderRadius: 4, cursor: "pointer", color: "#000", fontWeight: "bold" }}>
              Play Again
            </button>
          </div>
        ) : (
          <>
            <button onClick={startGame} disabled={isRunning} style={{ width: "100%", padding: "10px", background: "#6b44ff", color: "#fff", border: "none", borderRadius: 4, cursor: isRunning ? "default" : "pointer", marginBottom: 10 }}>
              {isRunning ? "Running..." : "Start Game"}
            </button>
            {isRunning && (
              <button onClick={() => setIsRunning(false)} style={{ width: "100%", padding: "10px", background: "#ff4081", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", marginBottom: 10 }}>
                Pause
              </button>
            )}
          </>
        )}

        {/* Speed */}
        <div style={{ marginTop: 20 }}>
          <label>Speed: {speedMultiplier.toFixed(1)}x</label>
          <input type="range" min="0.5" max="3" step="0.1" value={speedMultiplier} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSpeedMultiplier(parseFloat(e.target.value))} style={{ width: "100%" }} />
        </div>

        {/* Spikes */}
        <div style={{ marginTop: 10 }}>
          <label>
            <input type="checkbox" checked={spikeEnabled} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSpikeEnabled(e.target.checked)} /> Spikes
          </label>
          {spikeEnabled && (
            <>
              <label style={{ display: "block", marginTop: 5 }}>Count: {spikeCount}</label>
              <input type="range" min="1" max="5" value={spikeCount} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSpikeCount(parseInt(e.target.value))} style={{ width: "100%" }} />
            </>
          )}
        </div>

        {/* Blades */}
        <div style={{ marginTop: 10 }}>
          <label>
            <input type="checkbox" checked={bladeEnabled} onChange={(e) => setBladeEnabled(e.target.checked)} /> Blades on Bubble 1
          </label>
          {bladeEnabled && (
            <button onClick={() => {
              const set = bladeAssignmentsRef.current;
              if (set.has(idListRef.current[0])) {
                set.delete(idListRef.current[0]);
              } else {
                set.add(idListRef.current[0]);
              }
            }} style={{ width: "100%", padding: "5px", marginTop: 5, background: "#ff9800", border: "none", borderRadius: 4, cursor: "pointer", color: "#000" }}>
              Toggle Blade
            </button>
          )}
        </div>

        {/* Colors */}
        <div style={{ marginTop: 10 }}>
          <label style={{ display: "block" }}>Page BG:</label>
          <input type="color" value={pageBackgroundColor} onChange={(e) => setPageBackgroundColor(e.target.value)} style={{ width: "100%", height: 30, cursor: "pointer" }} />
          <label style={{ display: "block", marginTop: 5 }}>Arena BG:</label>
          <input type="color" value={arenaInsideColor} onChange={(e) => setArenaInsideColor(e.target.value)} style={{ width: "100%", height: 30, cursor: "pointer" }} />
        </div>

        {/* Powers */}
        <div style={{ marginTop: 10 }}>
          <h4>Powers</h4>
          {Object.entries(selectedPowers).map(([key, enabled]) => (
            <label key={key} style={{ display: "block", marginTop: 5 }}>
              <input type="checkbox" checked={enabled || false} onChange={(e) => setSelectedPowers(p => ({ ...p, [key]: e.target.checked }))} /> {SUPER_BUBBLE_TYPES[key]?.name}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ArenaPage;
