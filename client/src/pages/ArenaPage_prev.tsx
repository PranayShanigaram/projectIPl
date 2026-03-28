// src/pages/ArenaPage.tsx - Full BubbleBash 1v1 UI with proper layout
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "../App.css";
import { recordHit, recordKill } from "../utils/statsClient";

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

interface SuperPower {
  name: string;
  damage: number;
}

const SUPER_BUBBLE_TYPES: { [k: string]: SuperPower } = {
  shuriken: { name: "Shuriken", damage: 7 },
  flame: { name: "Flame Shot", damage: 5 },
  laser: { name: "Laser Beam", damage: 7 },
  missile: { name: "Missile", damage: 8 },
  bomb: { name: "Bomb", damage: 7.5 },
};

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
};

type BubblePower = {
  type: keyof typeof SUPER_BUBBLE_TYPES;
  expiresAt: number;
  lastShot: number;
};

let nextBubbleId = 1;
let nextProjectileId = Date.now();
const spikeSize = 15;
const speed = 3;

const ArenaPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageListRef = useRef<string[]>([]);
  
  const [isRunning, setIsRunning] = useState(false);
  const [winner, setWinner] = useState<BubbleData | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.5);
  const [pageBackgroundColor, setPageBackgroundColor] = useState('#111111');
  const [arenaInsideColor, setArenaInsideColor] = useState('#0d0d0d');
  const [spikeEnabled, setSpikeEnabled] = useState(false);
  const [spikeCount, setSpikeCount] = useState(1);
  const [bladeEnabled, setBladeEnabled] = useState(false);
  const [selectedPowers, setSelectedPowers] = useState<{ [k in keyof typeof SUPER_BUBBLE_TYPES]?: boolean }>({
    shuriken: true,
    flame: true,
    laser: true,
    missile: true,
    bomb: true,
  });
  const [spikePositions, setSpikePositions] = useState<Array<{ x: number; y: number; nx: number; ny: number }>>([]);
  const [bubbles, setBubbles] = useState<BubbleData[]>([]);
  const [expandedSections, setExpandedSections] = useState({
    gameplay: true,
    physics: true,
    appearance: true,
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

        setBubbles([bubble1, bubble2]);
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

  // Preassign powers
  useEffect(() => {
    if (!preAssignedAppliedRef.current && countRef.current >= 2) {
      const powerKeys = Object.keys(selectedPowers).filter(k => selectedPowers[k as keyof typeof SUPER_BUBBLE_TYPES]);
      if (powerKeys.length > 0) {
        for (let i = 0; i < countRef.current; i++) {
          const power = powerKeys[Math.floor(Math.random() * powerKeys.length)] as keyof typeof SUPER_BUBBLE_TYPES;
          bubblePowersRef.current.set(idListRef.current[i], {
            type: power,
            expiresAt: 0,
            lastShot: 0,
          });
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
        vy[i] += 0.15;
        x[i] += vx[i] * speed * speedMultiplier;
        y[i] += vy[i] * speed * speedMultiplier;

        const padding = 20;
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

      // Projectile physics
      projectilesRef.current = projectilesRef.current.filter((p: Projectile) => {
        p.x += p.vx * speed * speedMultiplier;
        p.y += p.vy * speed * speedMultiplier;

        if (p.x < -50 || p.x > 1150 || p.y < -50 || p.y > 850) return false;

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
            const projSpeed = 8;
            projectilesRef.current.push({
              id: nextProjectileId++,
              x: x[i],
              y: y[i],
              vx: Math.cos(angle) * projSpeed,
              vy: Math.sin(angle) * projSpeed,
              type: bubblePower.type,
              fromBubbleId: idListRef.current[i],
            });
            bubblePower.lastShot = now;
          }
        }
      }

      // Update UI
      const bubblesSnapshot: BubbleData[] = [];
      for (let i = 0; i < n; i++) {
        if (health[i] > 0) {
          bubblesSnapshot.push({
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
      setBubbles(bubblesSnapshot);

      // Render
      ctx.fillStyle = arenaInsideColor;
      ctx.fillRect(0, 0, 1120, 800);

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

      // Draw blades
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

          ctx.fillStyle = "rgba(200, 100, 50, 0.7)";
          ctx.beginPath();
          ctx.arc(0, 0, outerRadius, 0, Math.PI * 2);
          ctx.arc(0, 0, innerRadius, 0, Math.PI * 2, true);
          ctx.fill();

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
      for (const bubble of bubblesSnapshot) {
        let strokeColor = "#2ecc71";
        if (bubble.health > 60) strokeColor = "#2ecc71";
        else if (bubble.health > 30) strokeColor = "#f1c40f";
        else strokeColor = "#ff4d4d";

        const img = imagesRef.current.get(bubble.imgSrc);
        if (img && img.complete) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, bubble.x - bubble.radius, bubble.y - bubble.radius, bubble.radius * 2, bubble.radius * 2);
          ctx.restore();
        } else {
          ctx.fillStyle = "rgba(100, 150, 200, 0.5)";
          ctx.beginPath();
          ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        if (bubble.radius >= 8) {
          ctx.beginPath();
          ctx.arc(bubble.x, bubble.y, bubble.radius + 2, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (bubble.health / 100)));
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 3;
          ctx.stroke();
        }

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

      // Check winner
      let aliveCount = 0;
      let lastBubble: BubbleData | null = null;
      for (let i = 0; i < n; i++) {
        if (health[i] > 0) {
          aliveCount++;
          lastBubble = bubblesSnapshot.find(b => b.id === idListRef.current[i]) || null;
        }
      }

      if (aliveCount === 1 && lastBubble) {
        setWinner(lastBubble);
        recordKill(lastBubble.name);
        setIsRunning(false);
        return;
      }

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [isRunning, speedMultiplier, spikeEnabled, bladeEnabled, selectedPowers]);

  // Generate spikes
  useEffect(() => {
    if (spikeEnabled) {
      const spikes: Array<{ x: number; y: number; nx: number; ny: number }> = [];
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
    setIsRunning(true);
    setWinner(null);
  };

  const resetGame = () => {
    setIsRunning(false);
    setWinner(null);
    countRef.current = 0;
    preAssignedAppliedRef.current = false;
    bubblePowersRef.current.clear();
    projectilesRef.current = [];
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: pageBackgroundColor, gap: 0, overflow: "hidden", fontSize: "13px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* LEFT SECTION - Bubble 1 Info */}
      <div style={{ width: "18%", background: "linear-gradient(180deg, rgba(0,0,0,0.3), rgba(0,0,0,0.5))", borderRight: "2px solid rgba(255,255,255,0.1)", padding: "30px 15px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "30px" }}>
        {bubbles.length > 0 && (
          <>
            <div style={{ textAlign: "center", width: "100%" }}>
              <div style={{ width: "160px", height: "160px", borderRadius: "50%", border: "4px solid #4caf50", overflow: "hidden", margin: "0 auto 15px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(100,150,200,0.3)", boxShadow: "0 0 20px rgba(76,175,80,0.4)" }}>
                {bubbles[0] && imagesRef.current.get(bubbles[0].imgSrc) && (
                  <img src={bubbles[0].imgSrc} alt="bubble1" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                )}
              </div>
              <h3 style={{ margin: "0 0 8px 0", fontSize: "14px", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>
                {bubbles[0]?.name?.replace(/_/g, " ") || "Bubble 1"}
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", justifyContent: "center", fontSize: "16px", fontWeight: "bold" }}>
                <span style={{ color: "#ff6b9d", fontSize: "18px" }}>❤</span>
                <span>{Math.round(bubbles[0]?.health || 0)}</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* CENTER SECTION - Arena */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "15px", padding: "20px", background: "rgba(0,0,0,0.3)" }}>
        {winner && (
          <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", background: "rgba(0,0,0,0.95)", padding: "40px", borderRadius: "12px", textAlign: "center", zIndex: 1000, border: "3px solid gold", boxShadow: "0 0 50px rgba(255,215,0,0.5)" }}>
            <h2 style={{ color: "#4caf50", margin: "0 0 25px 0", fontSize: "28px", letterSpacing: "2px" }}>🏆 WINNER</h2>
            <div style={{ width: "120px", height: "120px", borderRadius: "50%", overflow: "hidden", margin: "0 auto 20px", border: "4px solid gold" }}>
              <img src={winner.imgSrc} alt="winner" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <h3 style={{ margin: "0 0 15px 0", fontSize: "18px", fontWeight: "bold" }}>{winner.name?.replace(/_/g, " ")}</h3>
            <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "20px" }}>
              <button onClick={() => location.reload()} style={{ padding: "10px 25px", background: "#6b44ff", border: "none", color: "#fff", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" }}>Reset Game</button>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} width={1120} height={800} style={{ background: arenaInsideColor, border: "3px solid rgba(255,255,255,0.2)", borderRadius: "8px", maxWidth: "100%", height: "auto", aspectRatio: "1120 / 800" }} />

        {!winner && (
          <div style={{ fontSize: "16px", fontWeight: "600", textAlign: "center", color: "#aaa", letterSpacing: "1px" }}>
            {isRunning ? "⚡ BATTLE IN PROGRESS ⚡" : "⏸️ Ready to start"}
          </div>
        )}
      </div>

      {/* RIGHT SECTION - Controls */}
      <div style={{ width: "22%", background: "linear-gradient(180deg, rgba(0,0,0,0.5), rgba(0,0,0,0.7))", borderLeft: "2px solid rgba(255,255,255,0.1)", padding: "20px", overflowY: "auto", boxShadow: "inset 2px 0 8px rgba(0,0,0,0.5)" }}>
        <h2 style={{ margin: "0 0 18px 0", textAlign: "center", fontSize: "16px", fontWeight: "700", letterSpacing: "1px", color: "#fff" }}>⚙️ CONTROLS</h2>

        {/* Action Buttons */}
        {!winner ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
            <button 
              onClick={startGame}
              disabled={isRunning}
              style={{ padding: "12px 16px", background: isRunning ? "#555" : "#6b44ff", color: "#fff", border: "none", borderRadius: "6px", cursor: isRunning ? "not-allowed" : "pointer", fontWeight: "700", fontSize: "14px", transition: "all 0.2s", opacity: isRunning ? 0.6 : 1 }}
            >
              ▶️ PLAY
            </button>
            {isRunning && (
              <button 
                onClick={() => setIsRunning(false)}
                style={{ padding: "12px 16px", background: "#ff4081", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "700", fontSize: "14px", transition: "all 0.2s" }}
              >
                ⏸️ PAUSE
              </button>
            )}
          </div>
        ) : (
          <button onClick={resetGame} style={{ width: "100%", padding: "12px", marginBottom: "20px", background: "#ff9800", color: "#000", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "700", fontSize: "14px" }}>
            🔄 PLAY AGAIN
          </button>
        )}

        {/* CORE GAMEPLAY Section */}
        <div style={{ marginBottom: "12px", border: "1px solid rgba(107,68,255,0.3)", borderRadius: "6px", overflow: "hidden", background: "rgba(107,68,255,0.05)" }}>
          <div 
            onClick={() => setExpandedSections(s => ({ ...s, gameplay: !s.gameplay }))}
            style={{ background: "#6b44ff", padding: "12px", cursor: "pointer", fontWeight: "700", display: "flex", justifyContent: "space-between", fontSize: "13px", letterSpacing: "0.5px" }}
          >
            ⚡ CORE GAMEPLAY
            <span style={{ fontSize: "11px" }}>{expandedSections.gameplay ? "▼" : "▶"}</span>
          </div>
          {expandedSections.gameplay && (
            <div style={{ padding: "12px" }}>
              <label style={{ display: "block", marginBottom: "10px", fontSize: "12px" }}>
                Speed: <span style={{ fontWeight: "700", color: "#6b44ff" }}>{speedMultiplier.toFixed(1)}x</span>
              </label>
              <input 
                type="range" 
                min="0.5" 
                max="3" 
                step="0.1" 
                value={speedMultiplier}
                onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
                style={{ width: "100%", marginBottom: "8px", cursor: "pointer" }}
              />
            </div>
          )}
        </div>

        {/* BALANCE & PHYSICS Section */}
        <div style={{ marginBottom: "12px", border: "1px solid rgba(255,152,0,0.3)", borderRadius: "6px", overflow: "hidden", background: "rgba(255,152,0,0.05)" }}>
          <div 
            onClick={() => setExpandedSections(s => ({ ...s, physics: !s.physics }))}
            style={{ background: "#ff9800", color: "#000", padding: "12px", cursor: "pointer", fontWeight: "700", display: "flex", justifyContent: "space-between", fontSize: "13px", letterSpacing: "0.5px" }}
          >
            ⚙️ BALANCE & PHYSICS
            <span style={{ fontSize: "11px" }}>{expandedSections.physics ? "▼" : "▶"}</span>
          </div>
          {expandedSections.physics && (
            <div style={{ padding: "12px", color: "#fff" }}>
              <label style={{ display: "block", marginBottom: "10px", cursor: "pointer", fontSize: "12px" }}>
                <input type="checkbox" checked={spikeEnabled} onChange={(e) => setSpikeEnabled(e.target.checked)} style={{ marginRight: "6px" }} />
                Spikes
              </label>
              {spikeEnabled && (
                <>
                  <label style={{ display: "block", marginBottom: "8px", marginLeft: "20px", fontSize: "12px" }}>
                    Count: <span style={{ fontWeight: "700" }}>{spikeCount}</span>
                  </label>
                  <input 
                    type="range" 
                    min="1" 
                    max="5" 
                    value={spikeCount}
                    onChange={(e) => setSpikeCount(parseInt(e.target.value))}
                    style={{ width: "100%", marginBottom: "10px", cursor: "pointer" }}
                  />
                </>
              )}

              <label style={{ display: "block", cursor: "pointer", fontSize: "12px" }}>
                <input type="checkbox" checked={bladeEnabled} onChange={(e) => setBladeEnabled(e.target.checked)} style={{ marginRight: "6px" }} />
                Rotating Blades
              </label>
            </div>
          )}
        </div>

        {/* APPEARANCE Section */}
        <div style={{ border: "1px solid rgba(76,175,80,0.3)", borderRadius: "6px", overflow: "hidden", background: "rgba(76,175,80,0.05)" }}>
          <div 
            onClick={() => setExpandedSections(s => ({ ...s, appearance: !s.appearance }))}
            style={{ background: "#4caf50", color: "#fff", padding: "12px", cursor: "pointer", fontWeight: "700", display: "flex", justifyContent: "space-between", fontSize: "13px", letterSpacing: "0.5px" }}
          >
            🎨 APPEARANCE
            <span style={{ fontSize: "11px" }}>{expandedSections.appearance ? "▼" : "▶"}</span>
          </div>
          {expandedSections.appearance && (
            <div style={{ padding: "12px", color: "#fff" }}>
              <label style={{ display: "block", marginBottom: "8px", fontSize: "12px" }}>Page BG:</label>
              <input 
                type="color" 
                value={pageBackgroundColor}
                onChange={(e) => setPageBackgroundColor(e.target.value)}
                style={{ width: "100%", height: "32px", borderRadius: "4px", cursor: "pointer", marginBottom: "12px", border: "none" }}
              />

              <label style={{ display: "block", marginBottom: "8px", fontSize: "12px" }}>Arena BG:</label>
              <input 
                type="color" 
                value={arenaInsideColor}
                onChange={(e) => setArenaInsideColor(e.target.value)}
                style={{ width: "100%", height: "32px", borderRadius: "4px", cursor: "pointer", marginBottom: "12px", border: "none" }}
              />

              <h4 style={{ margin: "12px 0 8px 0", fontSize: "12px", fontWeight: "700", letterSpacing: "0.5px" }}>POWERS:</h4>
              {Object.entries(selectedPowers).map(([key, enabled]) => (
                <label key={key} style={{ display: "block", marginBottom: "6px", fontSize: "11px", cursor: "pointer" }}>
                  <input type="checkbox" checked={enabled || false} onChange={(e) => setSelectedPowers(p => ({ ...p, [key]: e.target.checked }))} style={{ marginRight: "6px" }} />
                  {SUPER_BUBBLE_TYPES[key as keyof typeof SUPER_BUBBLE_TYPES]?.name}
                </label>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FAR RIGHT SECTION - Bubble 2 Info */}
      <div style={{ width: "18%", background: "linear-gradient(180deg, rgba(0,0,0,0.3), rgba(0,0,0,0.5))", borderLeft: "2px solid rgba(255,255,255,0.1)", padding: "30px 15px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "30px" }}>
        {bubbles.length > 1 && (
          <>
            <div style={{ textAlign: "center", width: "100%" }}>
              <div style={{ width: "160px", height: "160px", borderRadius: "50%", border: "4px solid #ff4081", overflow: "hidden", margin: "0 auto 15px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(100,150,200,0.3)", boxShadow: "0 0 20px rgba(255,64,129,0.4)" }}>
                {bubbles[1] && imagesRef.current.get(bubbles[1].imgSrc) && (
                  <img src={bubbles[1].imgSrc} alt="bubble2" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                )}
              </div>
              <h3 style={{ margin: "0 0 8px 0", fontSize: "14px", fontWeight: "600", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" }}>
                {bubbles[1]?.name?.replace(/_/g, " ") || "Bubble 2"}
              </h3>
              <div style={{ display: "flex", alignItems: "center", gap: "6px", justifyContent: "center", fontSize: "16px", fontWeight: "bold" }}>
                <span style={{ color: "#ff6b9d", fontSize: "18px" }}>❤</span>
                <span>{Math.round(bubbles[1]?.health || 0)}</span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ArenaPage;
