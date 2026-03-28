// src/pages/ArenaPage.tsx — IPL 1v1 Brawl (full BubbleBash logic)
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import "../App.css";
import statsClient, { recordHit, recordKill } from "../utils/statsClient";

/* ═══════════════════════════════════════════════════════
   Exported types (used by helpers.ts etc.)
   ═══════════════════════════════════════════════════════ */
export interface BubbleData {
  x: number; y: number; radius: number; health: number;
  imgSrc: string; vx: number; vy: number; id: number; name?: string;
}
export interface Spike { x: number; y: number; nx: number; ny: number; }

/* ═══════════════════════════════════════════════════════
   Super-power catalogue (same as BubbleBash)
   ═══════════════════════════════════════════════════════ */
interface SuperPower { name: string; damage: number; }

const SUPER_BUBBLE_TYPES: { [k: string]: SuperPower } = {
  // CLASSIC WEAPONS
  missile:      { name: "Missile",        damage: 8   },
  bomb:         { name: "Bomb",           damage: 7.5 },
  drone:        { name: "Drone Strike",   damage: 6.5 },
  rocket:       { name: "Rocket",         damage: 8.5 },
  grenade:      { name: "Grenade",        damage: 6   },
  laser:        { name: "Laser Beam",     damage: 7   },
  plasma:       { name: "Plasma Blast",   damage: 8   },
  emp_pulse:    { name: "EMP Pulse",      damage: 5.5 },
  flamethrower: { name: "Flamethrower",   damage: 7.5 },
  sonic_boom:   { name: "Sonic Boom",     damage: 6.5 },
  shockwave:    { name: "Shockwave",      damage: 7   },
  acid_spray:   { name: "Acid Spray",     damage: 6   },
  // ORIGINAL
  flame:        { name: "Flame Shot",     damage: 5   },
  arrow:        { name: "Arrow Shot",     damage: 5   },
  bullet:       { name: "Bullet Shot",    damage: 7   },
  kunai:        { name: "Kunai",          damage: 7.5 },
  shuriken:     { name: "Shuriken",       damage: 7   },
  katana:       { name: "Katana Slash",   damage: 5.5 },
  energy_blast: { name: "Energy Blast",   damage: 8   },
  ice_shard:    { name: "Ice Shard",      damage: 3   },
  // ANIME
  kamehameha:     { name: "Kamehameha",     damage: 8   },
  rasengan:       { name: "Rasengan",       damage: 6.5 },
  chidori:        { name: "Chidori",        damage: 7.5 },
  spirit_bomb:    { name: "Spirit Bomb",    damage: 9   },
  phoenix_strike: { name: "Phoenix Strike", damage: 7   },
  void_slash:     { name: "Void Slash",     damage: 8.5 },
  holy_light:     { name: "Holy Light",     damage: 6   },
  // MARVEL
  repulsor_blast: { name: "Repulsor Blast", damage: 7   },
  mjolnir_strike: { name: "Mjolnir Strike", damage: 8.5 },
  gamma_smash:    { name: "Gamma Smash",    damage: 9.5 },
  web_shot:       { name: "Web Shot",       damage: 5.5 },
  frost_bolt:     { name: "Frost Bolt",     damage: 6.5 },
  captain_energy: { name: "Captain Energy", damage: 8   },
  mystic_spell:   { name: "Mystic Spell",   damage: 7.5 },
  widow_bite:     { name: "Widow Bite",     damage: 6   },
  scarlet_hex:    { name: "Scarlet Hex",    damage: 8.5 },
  vision_beam:    { name: "Vision Beam",    damage: 9   },
  // DC
  heat_vision:      { name: "Heat Vision",      damage: 9   },
  freeze_ray:       { name: "Freeze Ray",       damage: 6.5 },
  lightning_power:  { name: "Lightning Power",  damage: 7.5 },
  lasso_energy:     { name: "Lasso Energy",     damage: 7   },
  green_lantern:    { name: "Green Lantern",    damage: 8   },
  aqua_surge:       { name: "Aqua Surge",       damage: 7   },
  kryptonite_pulse: { name: "Kryptonite Pulse", damage: 8.5 },
  dark_side:        { name: "Dark Side",        damage: 9.5 },
  cyborg_cannon:    { name: "Cyborg Cannon",    damage: 8   },
  crow_strike:      { name: "Crow Strike",      damage: 7   },
  // DRAGON BALL Z
  solar_flare:      { name: "Solar Flare",      damage: 5   },
  galick_gun:       { name: "Galick Gun",       damage: 9   },
  destructo_disk:   { name: "Destructo Disk",   damage: 7   },
  special_beam:     { name: "Special Beam",     damage: 8.5 },
  final_flash:      { name: "Final Flash",      damage: 9.5 },
  spirit_ball:      { name: "Spirit Ball",      damage: 6   },
  dodon_ray:        { name: "Dodon Ray",        damage: 7.5 },
  potential_unlock: { name: "Potential Unlock",  damage: 8   },
  // NARUTO
  sand_shield:    { name: "Sand Shield",    damage: 6.5 },
  paper_storm:    { name: "Paper Storm",    damage: 7.5 },
  needle_barrage: { name: "Needle Barrage", damage: 6   },
  genjutsu_trap:  { name: "Genjutsu Trap",  damage: 7   },
  wind_blade:     { name: "Wind Blade",     damage: 7.5 },
  earth_spear:    { name: "Earth Spear",    damage: 6.5 },
  lightning_cage: { name: "Lightning Cage", damage: 8.5 },
  ice_crystal:    { name: "Ice Crystal",    damage: 7   },
  lava_flow:      { name: "Lava Flow",      damage: 8   },
  wood_style:     { name: "Wood Style",     damage: 8   },
  // ONE PIECE
  gum_gum_pistol: { name: "Gum Gum Pistol", damage: 7   },
  flame_kick:     { name: "Flame Kick",      damage: 8   },
  sword_slash:    { name: "Sword Slash",     damage: 8.5 },
  thunder_tempo:  { name: "Thunder Tempo",   damage: 7.5 },
  cannon_strike:  { name: "Cannon Strike",   damage: 7   },
  soul_surge:     { name: "Soul Surge",      damage: 6.5 },
  shadow_clone:   { name: "Shadow Clone",    damage: 7   },
  magma_fist:     { name: "Magma Fist",      damage: 9   },
  // BLEACH
  getsuga_tensho: { name: "Getsuga Tensho", damage: 9   },
  senbonzakura:   { name: "Senbonzakura",   damage: 7.5 },
  hyorinmaru:     { name: "Hyorinmaru",     damage: 8.5 },
  bakudo_spell:   { name: "Bakudo Spell",   damage: 6.5 },
  cero_blast:     { name: "Cero Blast",     damage: 8.5 },
  hadou_spell:    { name: "Hadou Spell",    damage: 7.5 },
  bankai_power:   { name: "Bankai Power",   damage: 9.5 },
  // MY HERO ACADEMIA
  one_for_all:       { name: "One For All",       damage: 9   },
  explosion_strike:  { name: "Explosion Strike",  damage: 8.5 },
  half_cold_hot:     { name: "Half Cold Half Hot", damage: 8   },
  dark_erase:        { name: "Dark Erase",        damage: 5.5 },
  dna_boost:         { name: "DNA Boost",          damage: 6   },
  compression_pulse: { name: "Compression Pulse", damage: 7   },
  // OTHER
  force_push:      { name: "Force Push",      damage: 7.5 },
  atomic_breath:   { name: "Atomic Breath",   damage: 9.5 },
  infinity_snap:   { name: "Infinity Snap",   damage: 10  },
  time_stop_burst: { name: "Time Stop Burst", damage: 8   },
  dimension_rift:  { name: "Dimension Rift",  damage: 8.5 },
};

/* ═══════════════════════════════════════════════════════
   Small helpers (same as BubbleBash)
   ═══════════════════════════════════════════════════════ */
const _clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const dist = (x1: number, y1: number, x2: number, y2: number) => {
  const dx = x2 - x1, dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy) || 0.0001;
};

const separatePair = (
  ax: number, ay: number, ar: number,
  bx: number, by: number, br: number,
) => {
  const dx = bx - ax, dy = by - ay;
  const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
  const overlap = ar + br - d;
  if (overlap > 0) {
    const ux = dx / d, uy = dy / d;
    return {
      ax: ax - ux * (overlap / 2), ay: ay - uy * (overlap / 2),
      bx: bx + ux * (overlap / 2), by: by + uy * (overlap / 2),
    };
  }
  return { ax, ay, bx, by };
};

const bouncePairVel = (
  avx: number, avy: number, bvx: number, bvy: number,
  ax: number, ay: number, bx: number, by: number,
) => {
  const vx = avx - bvx, vy = avy - bvy;
  const dx = ax - bx, dy = ay - by;
  const d2 = dx * dx + dy * dy;
  if (d2 === 0) return { avx, avy, bvx, bvy };
  const dot = vx * dx + vy * dy;
  if (dot > 0) return { avx, avy, bvx, bvy };
  const s = dot / d2;
  return { avx: avx - dx * s, avy: avy - dy * s, bvx: bvx + dx * s, bvy: bvy + dy * s };
};

/* ═══════════════════════════════════════════════════════
   Type helpers
   ═══════════════════════════════════════════════════════ */
type Projectile = {
  id: number; x: number; y: number; vx: number; vy: number;
  type: keyof typeof SUPER_BUBBLE_TYPES;
  fromBubbleId?: number; createdAt?: number;
};

type BubblePower = {
  type: keyof typeof SUPER_BUBBLE_TYPES;
  expiresAt: number;
  lastShot: number;
};

/* ═══════════════════════════════════════════════════════
   Constants matching BubbleBash
   ═══════════════════════════════════════════════════════ */
let nextBubbleId = 1;
let nextProjectileId = Date.now();

const CANVAS_W = 1120;
const CANVAS_H = 800;
const BUBBLE_RADIUS = 50;          // BubbleBash 1v1 radius
const STARTING_HEALTH = 100;
const BASE_SPEED = 3;
const COLLISION_DAMAGE = 5;        // brawlBubbleCollisionDamage
const SPIKE_DAMAGE = 18;           // brawlSpikeDamage
const BLADE_DAMAGE = 15;           // brawlBladeDamage
const SPIKE_COOLDOWN_MS = 250;
const BLADE_COOLDOWN_MS = 150;
const COLLISION_COOLDOWN_MS = 150;
const PROJECTILE_FIRE_RATE_MS = 3000;
const PROJECTILE_STAGGER_MS = 750;
const PROJECTILE_SPEED = 4;
// const DEATH_DELAY_MS = 30;
const GROW_DURATION_MS = 700;
const INITIAL_RADIUS = 10;
const BOUNCE_DEVIATION = 0.25;     // radians
const WALL_PADDING = 20;
const BLADE_RING_OFFSET = 15;
const PROJECTILE_LIFETIME_MS = 10000;

/* ═══════════════════════════════════════════════════════
   Component
   ═══════════════════════════════════════════════════════ */
const ArenaPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageListRef = useRef<string[]>([]);

  // UI state
  const [isRunning, setIsRunning] = useState(false);
  const [winner, setWinner] = useState<BubbleData | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.5);
  const [pageBackgroundColor, setPageBackgroundColor] = useState('#111111');
  const [arenaInsideColor, setArenaInsideColor] = useState('#0d0d0d');
  const [spikeEnabled, setSpikeEnabled] = useState(false);
  const [spikeCount, setSpikeCount] = useState(1);
  const [bladeEnabled, setBladeEnabled] = useState(false);
  const [powersEnabled, setPowersEnabled] = useState(true);
  const [selectedPowers, setSelectedPowers] = useState<{ [k in keyof typeof SUPER_BUBBLE_TYPES]?: boolean }>({
    shuriken: true,
  });
  const [spikePositions, setSpikePositions] = useState<Spike[]>([]);
  const [bubbles, setBubbles] = useState<BubbleData[]>([]);
  const [expandedSections, setExpandedSections] = useState({
    gameplay: true,
    physics: true,
    appearance: false,
    powers: false,
    damage: false,
  });

  // Configurable damage values
  const [collisionDamage, setCollisionDamage] = useState(COLLISION_DAMAGE);
  const [spikeDamage, setSpikeDamage] = useState(SPIKE_DAMAGE);
  const [bladeDamage, setBladeDamage] = useState(BLADE_DAMAGE);
  const [bounceDeviation, setBounceDeviation] = useState(BOUNCE_DEVIATION);

  // Typed-array refs (BubbleBash perf approach)
  const countRef = useRef(0);
  const xRef = useRef(new Float32Array(2));
  const yRef = useRef(new Float32Array(2));
  const vxRef = useRef(new Float32Array(2));
  const vyRef = useRef(new Float32Array(2));
  const rRef = useRef(new Float32Array(2));
  const rTargetRef = useRef(new Float32Array(2));
  const healthRef = useRef(new Float32Array(2));
  const idListRef = useRef(new Uint32Array(2));
  const imgIndexRef = useRef(new Uint32Array(2));
  const imgSrcsRef = useRef<string[]>([]);
  const imagesRef = useRef<Map<string, HTMLImageElement>>(new Map());
  // const imageBitmapCache = useRef<Map<string, ImageBitmap>>(new Map());

  // Game logic refs
  const projectilesRef = useRef<Projectile[]>([]);
  const bubblePowersRef = useRef<Map<number, BubblePower>>(new Map());
  const bladeRotationRef = useRef<number>(0);
  const bladeAssignmentsRef = useRef<Set<number>>(new Set());
  const preAssignedAppliedRef = useRef(false);
  const damageCooldownRef = useRef<Record<string, number>>({});
  const gameStartTimeRef = useRef<number>(0);
  const gameIdRef = useRef<string>("");
  const growStartRef = useRef<number>(0);

  // Mask worker for circular images
  const maskWorkerRef = useRef<Worker | null>(null);
  const maskedBitmapCache = useRef<Map<string, ImageBitmap>>(new Map());

  /* ─── Init mask worker ─── */
  useEffect(() => {
    const w = new Worker(new URL('../workers/imageMaskWorker.js', import.meta.url), { type: 'classic' });
    w.onmessage = (ev: MessageEvent) => {
      const msg = ev.data;
      if (msg && msg.type === 'masked' && msg.success && msg.bitmap) {
        maskedBitmapCache.current.set(msg.src, msg.bitmap);
      }
    };
    maskWorkerRef.current = w;
    return () => w.terminate();
  }, []);

  /* ─── Fetch images & create 2 bubbles ─── */
  useEffect(() => {
    const initGame = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/brawl1v1imgs");
        const images: string[] = await res.json();
        imageListRef.current = images;

        if (images.length < 2) {
          console.warn("Not enough images for 1v1 brawl");
          return;
        }

        // Pick two distinct random images
        const idx1 = Math.floor(Math.random() * images.length);
        let idx2 = Math.floor(Math.random() * images.length);
        while (idx2 === idx1 && images.length > 1) idx2 = Math.floor(Math.random() * images.length);

        const img1 = images[idx1];
        const img2 = images[idx2];

        const id1 = nextBubbleId++;
        const id2 = nextBubbleId++;

        // Typed array init
        countRef.current = 2;
        xRef.current[0] = 250; xRef.current[1] = CANVAS_W - 250;
        yRef.current[0] = CANVAS_H / 2; yRef.current[1] = CANVAS_H / 2;
        vxRef.current[0] = (Math.random() - 0.5) * BASE_SPEED;
        vxRef.current[1] = (Math.random() - 0.5) * BASE_SPEED;
        vyRef.current[0] = (Math.random() - 0.5) * BASE_SPEED;
        vyRef.current[1] = (Math.random() - 0.5) * BASE_SPEED;
        rRef.current[0] = INITIAL_RADIUS; rRef.current[1] = INITIAL_RADIUS;
        rTargetRef.current[0] = BUBBLE_RADIUS; rTargetRef.current[1] = BUBBLE_RADIUS;
        healthRef.current[0] = STARTING_HEALTH; healthRef.current[1] = STARTING_HEALTH;
        idListRef.current[0] = id1; idListRef.current[1] = id2;
        imgIndexRef.current[0] = 0; imgIndexRef.current[1] = 1;
        imgSrcsRef.current = [img1, img2];
        growStartRef.current = Date.now();

        // Generate game ID
        gameIdRef.current = `brawl-1v1-${Date.now()}`;
        statsClient.setGame(gameIdRef.current, 'brawl', '1v1');

        setBubbles([
          { id: id1, x: xRef.current[0], y: yRef.current[0], radius: BUBBLE_RADIUS, health: STARTING_HEALTH, imgSrc: img1, vx: 0, vy: 0, name: img1 },
          { id: id2, x: xRef.current[1], y: yRef.current[1], radius: BUBBLE_RADIUS, health: STARTING_HEALTH, imgSrc: img2, vx: 0, vy: 0, name: img2 },
        ]);
        preAssignedAppliedRef.current = false;

        // Load images
        [img1, img2].forEach((src) => {
          const url = `http://localhost:5000/api/brawlimgs/${encodeURIComponent(src)}`;
          if (!imagesRef.current.has(src)) {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = url;
            img.onload = () => {
              imagesRef.current.set(src, img);
              // Also request masked bitmap
              if (maskWorkerRef.current) {
                maskWorkerRef.current.postMessage({ type: 'mask', id: src, src: url, size: BUBBLE_RADIUS * 2 });
              }
            };
          }
        });
      } catch (e) {
        console.error("Failed to load 1v1 images:", e);
      }
    };
    initGame();
  }, []);

  /* ─── Assign powers to both bubbles ─── */
  useEffect(() => {
    if (!preAssignedAppliedRef.current && countRef.current >= 2 && powersEnabled) {
      const powerKeys = Object.keys(selectedPowers).filter(k => selectedPowers[k as keyof typeof SUPER_BUBBLE_TYPES]);
      if (powerKeys.length > 0) {
        const now = Date.now();
        for (let i = 0; i < countRef.current; i++) {
          const power = powerKeys[Math.floor(Math.random() * powerKeys.length)] as keyof typeof SUPER_BUBBLE_TYPES;
          bubblePowersRef.current.set(idListRef.current[i], {
            type: power,
            expiresAt: Infinity,
            lastShot: now - 1000,
          });
        }
        preAssignedAppliedRef.current = true;
      }
    }
  }, [selectedPowers, powersEnabled]);

  /* ─── Blade assignments ─── */
  useEffect(() => {
    if (bladeEnabled) {
      const s = new Set<number>();
      for (let i = 0; i < countRef.current; i++) s.add(idListRef.current[i]);
      bladeAssignmentsRef.current = s;
    } else {
      bladeAssignmentsRef.current = new Set();
    }
  }, [bladeEnabled]);

  /* ─── Generate spikes ─── */
  useEffect(() => {
    if (spikeEnabled) {
      // spike positions generated below
      // Place spikes along top/bottom/sides of arena
      const positions: Array<{ x: number; y: number; nx: number; ny: number }> = [];
      const useCount = Math.min(spikeCount, 20);
      
      // Distribute along all walls
      for (let i = 0; i < useCount; i++) {
        const wall = i % 4;
        const t = (Math.floor(i / 4) + 1) / (Math.floor(useCount / 4) + 2);
        if (wall === 0)      positions.push({ x: WALL_PADDING + t * (CANVAS_W - 2 * WALL_PADDING), y: WALL_PADDING, nx: 0, ny: 1 });       // top
        else if (wall === 1) positions.push({ x: WALL_PADDING + t * (CANVAS_W - 2 * WALL_PADDING), y: CANVAS_H - WALL_PADDING, nx: 0, ny: -1 }); // bottom
        else if (wall === 2) positions.push({ x: WALL_PADDING, y: WALL_PADDING + t * (CANVAS_H - 2 * WALL_PADDING), nx: 1, ny: 0 });        // left
        else                 positions.push({ x: CANVAS_W - WALL_PADDING, y: WALL_PADDING + t * (CANVAS_H - 2 * WALL_PADDING), nx: -1, ny: 0 }); // right
      }
      
      setSpikePositions(positions);
    } else {
      setSpikePositions([]);
    }
  }, [spikeEnabled, spikeCount]);

  /* ═══════════════════════════════════════════════════════
     MAIN GAME LOOP (requestAnimationFrame)
     Full BubbleBash brawl physics
     ═══════════════════════════════════════════════════════ */
  useLayoutEffect(() => {
    if (!isRunning || countRef.current < 2) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    gameStartTimeRef.current = Date.now();
    let animId: number;
    let lastTickMs = 0;
    const TICK_MS = 30; // Fixed physics tick interval (same as BubbleBash)

    const gameLoop = (timestamp: number) => {
      // Fixed-step physics
      if (timestamp - lastTickMs < TICK_MS) {
        animId = requestAnimationFrame(gameLoop);
        return;
      }
      lastTickMs = timestamp;

      const nowMs = Date.now();
      const n = countRef.current;
      if (n < 1) { setIsRunning(false); return; }

      const x = xRef.current;
      const y = yRef.current;
      const vx = vxRef.current;
      const vy = vyRef.current;
      const r = rRef.current;
      const rT = rTargetRef.current;
      const h = healthRef.current;
      const ids = idListRef.current;
      const imgIdx = imgIndexRef.current;

      /* ─── Growth animation ─── */
      const growElapsed = nowMs - growStartRef.current;
      if (growElapsed < GROW_DURATION_MS) {
        const t = Math.min(1, growElapsed / GROW_DURATION_MS);
        for (let i = 0; i < n; i++) {
          r[i] = INITIAL_RADIUS + (rT[i] - INITIAL_RADIUS) * t;
        }
      } else {
        for (let i = 0; i < n; i++) r[i] = rT[i];
      }

      // Skip physics during initial growth grace period (300ms)
      const startGrace = growElapsed < 300;

      const MAX_MOVE_STEP = speedMultiplier * 1.8 + 0.7;
      const baseSpd = BASE_SPEED * 0.6; // ~1.8 normalised speed

      /* ─── Movement ─── */
      for (let i = 0; i < n; i++) {
        if (h[i] <= 0) continue;

        let nx = x[i] + vx[i] * MAX_MOVE_STEP;
        let ny = y[i] + vy[i] * MAX_MOVE_STEP;
        let nvx = vx[i];
        let nvy = vy[i];

        // Wall collision (rectangle arena)
        const left = WALL_PADDING + r[i];
        const right = CANVAS_W - WALL_PADDING - r[i];
        const top = WALL_PADDING + r[i];
        const bottom = CANVAS_H - WALL_PADDING - r[i];

        if (nx < left)  { nx = left;  nvx = Math.abs(nvx);  }
        if (nx > right)  { nx = right;  nvx = -Math.abs(nvx); }
        if (ny < top)   { ny = top;   nvy = Math.abs(nvy);  }
        if (ny > bottom) { ny = bottom; nvy = -Math.abs(nvy); }

        // Apply bounce deviation on wall hit
        if (nvx !== vx[i] || nvy !== vy[i]) {
          const curSpd = Math.sqrt(nvx * nvx + nvy * nvy) || baseSpd;
          const angle = Math.atan2(nvy, nvx) + (Math.random() - 0.5) * bounceDeviation;
          nvx = Math.cos(angle) * curSpd;
          nvy = Math.sin(angle) * curSpd;
        }

        // Speed enforcement (match BubbleBash: recalc to maintain constant speed)
        const curSpd = Math.sqrt(nvx * nvx + nvy * nvy);
        if (curSpd > 0.01) {
          nvx = (nvx / curSpd) * baseSpd;
          nvy = (nvy / curSpd) * baseSpd;
        } else {
          const a = Math.random() * Math.PI * 2;
          nvx = Math.cos(a) * baseSpd;
          nvy = Math.sin(a) * baseSpd;
        }

        x[i] = nx; y[i] = ny; vx[i] = nvx; vy[i] = nvy;
      }

      /* ─── Bubble-bubble collision ─── */
      if (!startGrace && n > 1) {
        for (let i = 0; i < n - 1; i++) {
          if (h[i] <= 0) continue;
          for (let j = i + 1; j < n; j++) {
            if (h[j] <= 0) continue;
            const dx = x[i] - x[j];
            const dy = y[i] - y[j];
            const d2 = dx * dx + dy * dy;
            const minD = r[i] + r[j];
            if (d2 < minD * minD) {
              // Separate
              const sep = separatePair(x[i], y[i], r[i], x[j], y[j], r[j]);
              x[i] = sep.ax; y[i] = sep.ay;
              x[j] = sep.bx; y[j] = sep.by;

              // Bounce velocities
              const bv = bouncePairVel(vx[i], vy[i], vx[j], vy[j], x[i], y[i], x[j], y[j]);
              vx[i] = bv.avx; vy[i] = bv.avy;
              vx[j] = bv.bvx; vy[j] = bv.bvy;

              // Collision damage (with cooldown)
              const coolKeyI = `col_${ids[i]}_${ids[j]}`;
              const coolKeyJ = `col_${ids[j]}_${ids[i]}`;
              const lastI = damageCooldownRef.current[coolKeyI] ?? 0;
              const lastJ = damageCooldownRef.current[coolKeyJ] ?? 0;

              if (nowMs - lastI > COLLISION_COOLDOWN_MS) {
                h[i] = Math.max(h[i] - collisionDamage, 0);
                damageCooldownRef.current[coolKeyI] = nowMs;
                try { recordHit(imgSrcsRef.current[imgIdx[j]]); } catch (_) {}
              }
              if (nowMs - lastJ > COLLISION_COOLDOWN_MS) {
                h[j] = Math.max(h[j] - collisionDamage, 0);
                damageCooldownRef.current[coolKeyJ] = nowMs;
                try { recordHit(imgSrcsRef.current[imgIdx[i]]); } catch (_) {}
              }
            }
          }
        }
      }

      /* ─── Spike collision ─── */
      if (spikeEnabled && spikePositions.length > 0) {
        for (let i = 0; i < n; i++) {
          if (h[i] <= 0) continue;
          for (const sp of spikePositions) {
            const spikeSize = 30;
            const tipX = sp.x + sp.nx * spikeSize;
            const tipY = sp.y + sp.ny * spikeSize;
            const d = dist(x[i], y[i], tipX, tipY);

            if (d < r[i] + spikeSize * 0.6) {
              const coolKey = `spike_${ids[i]}`;
              const last = damageCooldownRef.current[coolKey] ?? 0;
              if (nowMs - last > SPIKE_COOLDOWN_MS) {
                h[i] = Math.max(h[i] - spikeDamage, 0);
                damageCooldownRef.current[coolKey] = nowMs;
              }
              // Bounce away from spike
              const vDotN = vx[i] * sp.nx + vy[i] * sp.ny;
              if (vDotN < 0) {
                vx[i] -= 2 * vDotN * sp.nx;
                vy[i] -= 2 * vDotN * sp.ny;
              }
              // Push out
              const pushD = spikeSize * 0.8 + r[i] + 5;
              x[i] = sp.x + sp.nx * pushD;
              y[i] = sp.y + sp.ny * pushD;
            }
          }
        }
      }

      /* ─── Blade collision ─── */
      if (bladeEnabled) {
        bladeRotationRef.current += 0.05 * speedMultiplier;
        for (let i = 0; i < n; i++) {
          if (h[i] <= 0) continue;
          const iHasBlade = bladeAssignmentsRef.current.has(ids[i]);
          for (let j = 0; j < n; j++) {
            if (i === j || h[j] <= 0) continue;
            const jHasBlade = bladeAssignmentsRef.current.has(ids[j]);

            // Blade hits the OTHER bubble
            if (iHasBlade && !jHasBlade) {
              const bladeReach = r[i] + BLADE_RING_OFFSET + 22; // outerRadius of blade ring
              const d = dist(x[i], y[i], x[j], y[j]);
              if (d < bladeReach + r[j]) {
                const coolKey = `blade_${ids[j]}`;
                const last = damageCooldownRef.current[coolKey] ?? 0;
                if (nowMs - last > BLADE_COOLDOWN_MS) {
                  h[j] = Math.max(h[j] - bladeDamage, 0);
                  damageCooldownRef.current[coolKey] = nowMs;
                }
                // Push away
                const pushStr = 5;
                const ux = (x[j] - x[i]) / (d + 0.0001);
                const uy = (y[j] - y[i]) / (d + 0.0001);
                vx[j] += ux * pushStr;
                vy[j] += uy * pushStr;
              }
            }
            // Both have blades: mutual damage
            if (iHasBlade && jHasBlade) {
              const bladeReachI = r[i] + BLADE_RING_OFFSET + 22;
              const bladeReachJ = r[j] + BLADE_RING_OFFSET + 22;
              const d = dist(x[i], y[i], x[j], y[j]);
              if (d < bladeReachI + r[j]) {
                const coolKey = `blade_${ids[j]}_from_${ids[i]}`;
                const last = damageCooldownRef.current[coolKey] ?? 0;
                if (nowMs - last > BLADE_COOLDOWN_MS) {
                  h[j] = Math.max(h[j] - bladeDamage, 0);
                  damageCooldownRef.current[coolKey] = nowMs;
                }
              }
              if (d < bladeReachJ + r[i]) {
                const coolKey = `blade_${ids[i]}_from_${ids[j]}`;
                const last = damageCooldownRef.current[coolKey] ?? 0;
                if (nowMs - last > BLADE_COOLDOWN_MS) {
                  h[i] = Math.max(h[i] - bladeDamage, 0);
                  damageCooldownRef.current[coolKey] = nowMs;
                }
              }
            }
          }
        }
      }

      /* ─── Projectile movement & hit detection ─── */
      if (powersEnabled) {
        projectilesRef.current = projectilesRef.current.filter((p) => {
          p.x += p.vx * MAX_MOVE_STEP;
          p.y += p.vy * MAX_MOVE_STEP;

          // Remove out-of-bounds or expired
          if (p.x < -50 || p.x > CANVAS_W + 50 || p.y < -50 || p.y > CANVAS_H + 50) return false;
          if (p.createdAt && nowMs - p.createdAt > PROJECTILE_LIFETIME_MS) return false;

          // Hit detection
          for (let i = 0; i < n; i++) {
            if (h[i] <= 0 || p.fromBubbleId === ids[i]) continue;
            const d = dist(p.x, p.y, x[i], y[i]);
            if (d < r[i] + 5) {
              const dmg = SUPER_BUBBLE_TYPES[p.type]?.damage || 5;
              h[i] = Math.max(h[i] - dmg, 0);
              try { recordHit(imgSrcsRef.current[imgIdx[i]]); } catch (_) {}
              return false;
            }
          }
          return true;
        });

        /* ─── Fire projectiles (auto-aim at opponent) ─── */
        for (let i = 0; i < n; i++) {
          if (h[i] <= 0) continue;
          const bp = bubblePowersRef.current.get(ids[i]);
          if (!bp) continue;

          const stagger = (i % 2) * PROJECTILE_STAGGER_MS;
          if (nowMs - bp.lastShot >= PROJECTILE_FIRE_RATE_MS + stagger) {
            bp.lastShot = nowMs;

            // Find nearest enemy
            let best = -1, bestD = Infinity;
            for (let j = 0; j < n; j++) {
              if (j === i || h[j] <= 0) continue;
              const d = dist(x[i], y[i], x[j], y[j]);
              if (d < bestD) { bestD = d; best = j; }
            }
            if (best >= 0) {
              const dx = x[best] - x[i];
              const dy = y[best] - y[i];
              const d = Math.sqrt(dx * dx + dy * dy) || 1;
              const pvx = (dx / d) * PROJECTILE_SPEED;
              const pvy = (dy / d) * PROJECTILE_SPEED;
              projectilesRef.current.push({
                id: nextProjectileId++,
                x: x[i], y: y[i],
                vx: pvx, vy: pvy,
                type: bp.type,
                fromBubbleId: ids[i],
                createdAt: nowMs,
              });
            }
          }
        }
      }

      /* ─── Death check & winner detection ─── */
      // Remove dead bubbles (swap-remove)
      let alive = n;
      for (let i = alive - 1; i >= 0; i--) {
        if (h[i] <= 0) {
          const last = alive - 1;
          if (i !== last) {
            x[i] = x[last]; y[i] = y[last];
            vx[i] = vx[last]; vy[i] = vy[last];
            r[i] = r[last]; rT[i] = rT[last];
            h[i] = h[last]; ids[i] = ids[last];
            imgIdx[i] = imgIdx[last];
          }
          alive--;
        }
      }
      countRef.current = alive;

      // Winner check
      if (alive <= 1) {
        if (alive === 1) {
          const winnerData: BubbleData = {
            id: ids[0], x: x[0], y: y[0], radius: r[0], health: h[0],
            imgSrc: imgSrcsRef.current[imgIdx[0]] ?? "", vx: vx[0], vy: vy[0],
            name: imgSrcsRef.current[imgIdx[0]] ?? "",
          };
          setWinner(winnerData);
          recordKill(winnerData.name);
          // Record winner on server
          fetch("http://localhost:5000/api/stats/winner", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ game: gameIdRef.current, player: winnerData.name, brawlMode: '1v1' }),
          }).catch(() => {});
        } else {
          // Draw
          setWinner({ id: -1, x: 0, y: 0, radius: 50, health: 0, imgSrc: "draw", vx: 0, vy: 0, name: "draw" });
          fetch("http://localhost:5000/api/stats/winner", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ game: gameIdRef.current, player: "draw", brawlMode: '1v1' }),
          }).catch(() => {});
        }
        setIsRunning(false);
      }

      /* ─── Build UI snapshot ─── */
      const snap: BubbleData[] = [];
      for (let i = 0; i < alive; i++) {
        snap.push({
          id: ids[i], x: x[i], y: y[i], radius: r[i], health: h[i],
          imgSrc: imgSrcsRef.current[imgIdx[i]] ?? "",
          vx: vx[i], vy: vy[i],
          name: imgSrcsRef.current[imgIdx[i]] ?? "",
        });
      }
      setBubbles(snap);

      /* ═══════════════════════════════════════════════
         CANVAS RENDERING (same style as BubbleBash)
         ═══════════════════════════════════════════════ */
      ctx.fillStyle = arenaInsideColor;
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Arena border
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 2;
      ctx.strokeRect(WALL_PADDING, WALL_PADDING, CANVAS_W - 2 * WALL_PADDING, CANVAS_H - 2 * WALL_PADDING);

      /* ── Spikes ── */
      if (spikeEnabled && spikePositions.length > 0) {
        const spikeSize = 30;
        ctx.fillStyle = "#ff6600";
        ctx.strokeStyle = "#ff9944";
        ctx.lineWidth = 1.5;
        for (const sp of spikePositions) {
          const perpX = -sp.ny, perpY = sp.nx;
          const halfBase = spikeSize / 2;
          const tipX = sp.x + sp.nx * spikeSize;
          const tipY = sp.y + sp.ny * spikeSize;
          ctx.beginPath();
          ctx.moveTo(sp.x + perpX * halfBase, sp.y + perpY * halfBase);
          ctx.lineTo(sp.x - perpX * halfBase, sp.y - perpY * halfBase);
          ctx.lineTo(tipX, tipY);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      /* ── Blades ── */
      if (bladeEnabled) {
        for (let i = 0; i < alive; i++) {
          if (!bladeAssignmentsRef.current.has(ids[i])) continue;
          const bx = x[i], by = y[i], br = r[i];
          const innerR = br + 8;
          const outerR = br + 22;
          const ringMid = br + BLADE_RING_OFFSET;
          const toothSize = 4;

          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(bladeRotationRef.current);

          // Ring
          ctx.fillStyle = "rgba(200,100,50,0.7)";
          ctx.beginPath();
          ctx.arc(0, 0, outerR, 0, Math.PI * 2);
          ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
          ctx.fill();

          // Teeth
          ctx.fillStyle = "rgba(220,120,60,0.9)";
          const toothCount = 12;
          for (let t = 0; t < toothCount; t++) {
            const angle = (Math.PI * 2 * t) / toothCount;
            const tx = Math.cos(angle) * ringMid;
            const ty = Math.sin(angle) * ringMid;
            const tax = Math.cos(angle) * (ringMid + toothSize);
            const tay = Math.sin(angle) * (ringMid + toothSize);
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

      /* ── Bubbles ── */
      for (let i = 0; i < alive; i++) {
        const bx = x[i], by = y[i], br = r[i];
        const bh = h[i];
        const src = imgSrcsRef.current[imgIdx[i]];

        // Try masked bitmap first, then raw image, then placeholder
        const masked = maskedBitmapCache.current.get(src);
        const rawImg = imagesRef.current.get(src);

        if (masked) {
          ctx.drawImage(masked, bx - br, by - br, br * 2, br * 2);
        } else if (rawImg && rawImg.complete) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(rawImg, bx - br, by - br, br * 2, br * 2);
          ctx.restore();
        } else {
          ctx.fillStyle = "rgba(100,150,200,0.5)";
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
        }

        // Health ring
        let strokeColor = "#2ecc71";
        if (bh > 60) strokeColor = "#2ecc71";
        else if (bh > 30) strokeColor = "#f1c40f";
        else strokeColor = "#ff4d4d";

        if (br >= 8) {
          ctx.beginPath();
          ctx.arc(bx, by, br + 2, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (bh / STARTING_HEALTH)));
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        // Border
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.5)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Name label below bubble
        if (br >= 15 && src) {
          ctx.fillStyle = "#fff";
          ctx.font = "bold 11px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(src.replace(/_/g, " ").slice(0, 15), bx, by + br + 14);
        }
      }

      /* ── Projectiles ── */
      for (const p of projectilesRef.current) {
        const powerInfo = SUPER_BUBBLE_TYPES[p.type];
        // Color based on power category
        let color = "#ffff00";
        if (powerInfo) {
          const dmg = powerInfo.damage;
          if (dmg >= 9) color = "#ff3333";
          else if (dmg >= 7) color = "#ff9900";
          else if (dmg >= 5) color = "#ffff00";
          else color = "#66ccff";
        }
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Continue loop
      if (isRunning && countRef.current > 1) {
        animId = requestAnimationFrame(gameLoop);
      }
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [isRunning, speedMultiplier, spikeEnabled, spikePositions, bladeEnabled, arenaInsideColor, powersEnabled, collisionDamage, spikeDamage, bladeDamage, bounceDeviation]);

  /* ─── Game controls ─── */
  const startGame = () => {
    if (countRef.current < 2) return;
    setWinner(null);
    setIsRunning(true);
  };

  const resetGame = () => {
    setIsRunning(false);
    setWinner(null);
    countRef.current = 0;
    preAssignedAppliedRef.current = false;
    bubblePowersRef.current.clear();
    projectilesRef.current = [];
    damageCooldownRef.current = {};
    // Re-init
    location.reload();
  };

  /* ═══════════════════════════════════════════════════════
     JSX — Same layout as BubbleBash
     ═══════════════════════════════════════════════════════ */
  const imgUrl = (src: string) => `http://localhost:5000/api/brawlimgs/${encodeURIComponent(src)}`;

  return (
    <div style={{ display: "flex", height: "100vh", background: pageBackgroundColor, color: "#fff", gap: 0, overflow: "hidden", fontSize: "13px", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* LEFT — Bubble 1 */}
      <div style={{ width: "18%", background: "linear-gradient(180deg, rgba(0,0,0,0.3), rgba(0,0,0,0.5))", borderRight: "2px solid rgba(255,255,255,0.1)", padding: "30px 15px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "30px" }}>
        {bubbles.length > 0 && (
          <div style={{ textAlign: "center", width: "100%" }}>
            <div style={{ width: "160px", height: "160px", borderRadius: "50%", border: "4px solid #4caf50", overflow: "hidden", margin: "0 auto 15px", background: "rgba(100,150,200,0.3)", boxShadow: "0 0 20px rgba(76,175,80,0.4)" }}>
              <img src={imgUrl(bubbles[0]?.imgSrc || "")} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <h3 style={{ margin: "0 0 8px", fontSize: "14px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {bubbles[0]?.name?.replace(/_/g, " ") || "Bubble 1"}
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", justifyContent: "center", fontSize: "16px", fontWeight: "bold" }}>
              <span style={{ color: "#ff6b9d", fontSize: "18px" }}>❤</span>
              <span>{Math.round(bubbles[0]?.health || 0)}</span>
            </div>
            {bubblePowersRef.current.get(idListRef.current[0]) && (
              <div style={{ marginTop: "8px", fontSize: "11px", color: "#aaa" }}>
                ⚔ {SUPER_BUBBLE_TYPES[bubblePowersRef.current.get(idListRef.current[0])!.type]?.name}
              </div>
            )}
          </div>
        )}
      </div>

      {/* CENTER — Arena */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "15px", padding: "20px", background: "rgba(0,0,0,0.3)" }}>
        {winner && (
          <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "rgba(0,0,0,0.95)", padding: "40px", borderRadius: "12px", textAlign: "center", zIndex: 1000, border: "3px solid gold", boxShadow: "0 0 50px rgba(255,215,0,0.5)" }}>
            <h2 style={{ color: "#4caf50", margin: "0 0 25px", fontSize: "28px", letterSpacing: "2px" }}>
              {winner.imgSrc === "draw" ? "🤝 DRAW" : "🏆 WINNER"}
            </h2>
            {winner.imgSrc !== "draw" && (
              <>
                <div style={{ width: "120px", height: "120px", borderRadius: "50%", overflow: "hidden", margin: "0 auto 20px", border: "4px solid gold" }}>
                  <img src={imgUrl(winner.imgSrc)} alt="winner" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <h3 style={{ margin: "0 0 15px", fontSize: "18px", fontWeight: "bold" }}>{winner.name?.replace(/_/g, " ")}</h3>
              </>
            )}
            {winner.imgSrc === "draw" && (
              <p style={{ color: "#aaa", marginBottom: "15px" }}>Both bubbles were eliminated!</p>
            )}
            <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "20px" }}>
              <button onClick={resetGame} style={{ padding: "10px 25px", background: "#6b44ff", border: "none", color: "#fff", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", fontSize: "14px" }}>Play Again</button>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H} style={{ background: arenaInsideColor, border: "3px solid rgba(255,255,255,0.2)", borderRadius: "8px", maxWidth: "100%", height: "auto", aspectRatio: `${CANVAS_W} / ${CANVAS_H}` }} />

        {!winner && (
          <div style={{ fontSize: "16px", fontWeight: 600, textAlign: "center", color: "#aaa", letterSpacing: "1px" }}>
            {isRunning ? "⚡ BATTLE IN PROGRESS ⚡" : "⏸️ Ready to start"}
          </div>
        )}
      </div>

      {/* RIGHT — Controls */}
      <div style={{ width: "22%", background: "linear-gradient(180deg, rgba(0,0,0,0.5), rgba(0,0,0,0.7))", borderLeft: "2px solid rgba(255,255,255,0.1)", padding: "20px", overflowY: "auto", boxShadow: "inset 2px 0 8px rgba(0,0,0,0.5)" }}>
        <h2 style={{ margin: "0 0 18px", textAlign: "center", fontSize: "16px", fontWeight: 700, letterSpacing: "1px" }}>⚙️ CONTROLS</h2>

        {/* Action buttons */}
        {!winner ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
            <button onClick={startGame} disabled={isRunning} style={{ padding: "12px 16px", background: isRunning ? "#555" : "#6b44ff", color: "#fff", border: "none", borderRadius: "6px", cursor: isRunning ? "not-allowed" : "pointer", fontWeight: 700, fontSize: "14px", opacity: isRunning ? 0.6 : 1 }}>
              ▶️ PLAY
            </button>
            {isRunning && (
              <button onClick={() => setIsRunning(false)} style={{ padding: "12px 16px", background: "#ff4081", color: "#fff", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 700, fontSize: "14px" }}>
                ⏸️ PAUSE
              </button>
            )}
          </div>
        ) : (
          <button onClick={resetGame} style={{ width: "100%", padding: "12px", marginBottom: "20px", background: "#ff9800", color: "#000", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: 700, fontSize: "14px" }}>
            🔄 PLAY AGAIN
          </button>
        )}

        {/* ── CORE GAMEPLAY ── */}
        <Section title="⚡ CORE GAMEPLAY" color="#6b44ff" open={expandedSections.gameplay} toggle={() => setExpandedSections(s => ({ ...s, gameplay: !s.gameplay }))}>
          <Slider label="Speed" value={speedMultiplier} min={0.5} max={5} step={0.1} color="#6b44ff" onChange={setSpeedMultiplier} suffix="x" />
          <Slider label="Bounce Deviation" value={bounceDeviation} min={0} max={1} step={0.05} color="#6b44ff" onChange={setBounceDeviation} suffix=" rad" />
        </Section>

        {/* ── BALANCE & PHYSICS ── */}
        <Section title="⚙️ BALANCE & PHYSICS" color="#ff9800" open={expandedSections.physics} toggle={() => setExpandedSections(s => ({ ...s, physics: !s.physics }))}>
          <label style={{ display: "block", marginBottom: "10px", cursor: "pointer", fontSize: "12px" }}>
            <input type="checkbox" checked={spikeEnabled} onChange={e => setSpikeEnabled(e.target.checked)} style={{ marginRight: "6px" }} />
            Spikes
          </label>
          {spikeEnabled && (
            <Slider label="Spike Count" value={spikeCount} min={1} max={20} step={1} color="#ff9800" onChange={v => setSpikeCount(Math.round(v))} />
          )}
          <label style={{ display: "block", marginBottom: "10px", cursor: "pointer", fontSize: "12px" }}>
            <input type="checkbox" checked={bladeEnabled} onChange={e => setBladeEnabled(e.target.checked)} style={{ marginRight: "6px" }} />
            Rotating Blades
          </label>
          <label style={{ display: "block", marginBottom: "10px", cursor: "pointer", fontSize: "12px" }}>
            <input type="checkbox" checked={powersEnabled} onChange={e => setPowersEnabled(e.target.checked)} style={{ marginRight: "6px" }} />
            Powers (Auto-fire)
          </label>
        </Section>

        {/* ── DAMAGE CONFIG ── */}
        <Section title="💥 DAMAGE" color="#e91e63" open={expandedSections.damage} toggle={() => setExpandedSections(s => ({ ...s, damage: !s.damage }))}>
          <Slider label="Collision" value={collisionDamage} min={0} max={30} step={1} color="#e91e63" onChange={v => setCollisionDamage(Math.round(v))} />
          <Slider label="Spike" value={spikeDamage} min={0} max={50} step={1} color="#e91e63" onChange={v => setSpikeDamage(Math.round(v))} />
          <Slider label="Blade" value={bladeDamage} min={0} max={50} step={1} color="#e91e63" onChange={v => setBladeDamage(Math.round(v))} />
        </Section>

        {/* ── POWERS ── */}
        <Section title="⚔️ POWERS" color="#9c27b0" open={expandedSections.powers} toggle={() => setExpandedSections(s => ({ ...s, powers: !s.powers }))}>
          <div style={{ maxHeight: "200px", overflowY: "auto" }}>
            {Object.entries(SUPER_BUBBLE_TYPES).map(([key, info]) => (
              <label key={key} style={{ display: "block", marginBottom: "4px", fontSize: "11px", cursor: "pointer" }}>
                <input type="checkbox" checked={selectedPowers[key as keyof typeof SUPER_BUBBLE_TYPES] || false} onChange={e => setSelectedPowers(p => ({ ...p, [key]: e.target.checked }))} style={{ marginRight: "5px" }} />
                {info.name} <span style={{ color: "#888" }}>({info.damage})</span>
              </label>
            ))}
          </div>
        </Section>

        {/* ── APPEARANCE ── */}
        <Section title="🎨 APPEARANCE" color="#4caf50" open={expandedSections.appearance} toggle={() => setExpandedSections(s => ({ ...s, appearance: !s.appearance }))}>
          <label style={{ display: "block", marginBottom: "8px", fontSize: "12px" }}>Page BG:</label>
          <input type="color" value={pageBackgroundColor} onChange={e => setPageBackgroundColor(e.target.value)} style={{ width: "100%", height: "32px", borderRadius: "4px", cursor: "pointer", marginBottom: "12px", border: "none" }} />
          <label style={{ display: "block", marginBottom: "8px", fontSize: "12px" }}>Arena BG:</label>
          <input type="color" value={arenaInsideColor} onChange={e => setArenaInsideColor(e.target.value)} style={{ width: "100%", height: "32px", borderRadius: "4px", cursor: "pointer", border: "none" }} />
        </Section>
      </div>

      {/* FAR RIGHT — Bubble 2 */}
      <div style={{ width: "18%", background: "linear-gradient(180deg, rgba(0,0,0,0.3), rgba(0,0,0,0.5))", borderLeft: "2px solid rgba(255,255,255,0.1)", padding: "30px 15px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "30px" }}>
        {bubbles.length > 1 && (
          <div style={{ textAlign: "center", width: "100%" }}>
            <div style={{ width: "160px", height: "160px", borderRadius: "50%", border: "4px solid #ff4081", overflow: "hidden", margin: "0 auto 15px", background: "rgba(100,150,200,0.3)", boxShadow: "0 0 20px rgba(255,64,129,0.4)" }}>
              <img src={imgUrl(bubbles[1]?.imgSrc || "")} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <h3 style={{ margin: "0 0 8px", fontSize: "14px", fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {bubbles[1]?.name?.replace(/_/g, " ") || "Bubble 2"}
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", justifyContent: "center", fontSize: "16px", fontWeight: "bold" }}>
              <span style={{ color: "#ff6b9d", fontSize: "18px" }}>❤</span>
              <span>{Math.round(bubbles[1]?.health || 0)}</span>
            </div>
            {bubblePowersRef.current.get(idListRef.current[1]) && (
              <div style={{ marginTop: "8px", fontSize: "11px", color: "#aaa" }}>
                ⚔ {SUPER_BUBBLE_TYPES[bubblePowersRef.current.get(idListRef.current[1])!.type]?.name}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   Reusable UI components
   ═══════════════════════════════════════════════════════ */
const Section: React.FC<{
  title: string; color: string; open: boolean; toggle: () => void;
  children: React.ReactNode;
}> = ({ title, color, open, toggle, children }) => (
  <div style={{ marginBottom: "12px", border: `1px solid ${color}33`, borderRadius: "6px", overflow: "hidden", background: `${color}0d` }}>
    <div onClick={toggle} style={{ background: color, padding: "12px", cursor: "pointer", fontWeight: 700, display: "flex", justifyContent: "space-between", fontSize: "13px", letterSpacing: "0.5px", color: ["#ff9800"].includes(color) ? "#000" : "#fff" }}>
      {title}
      <span style={{ fontSize: "11px" }}>{open ? "▼" : "▶"}</span>
    </div>
    {open && <div style={{ padding: "12px", color: "#fff" }}>{children}</div>}
  </div>
);

const Slider: React.FC<{
  label: string; value: number; min: number; max: number; step: number;
  color: string; onChange: (v: number) => void; suffix?: string;
}> = ({ label, value, min, max, step, color, onChange, suffix = "" }) => (
  <div style={{ marginBottom: "10px" }}>
    <label style={{ display: "block", fontSize: "12px", marginBottom: "4px" }}>
      {label}: <span style={{ fontWeight: 700, color }}>{value}{suffix}</span>
    </label>
    <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))} style={{ width: "100%", cursor: "pointer" }} />
  </div>
);

export default ArenaPage;
