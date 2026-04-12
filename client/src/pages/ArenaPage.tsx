// src/pages/ArenaPage.tsx — IPL 1v1 Brawl (full BubbleBash layout + logic)
import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import "../App.css";
import statsClient, { recordHit, recordKill } from "../utils/statsClient";

/* ═══════════════════════════════════════════════════════
   Exported types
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
  flame:        { name: "Flame Shot",     damage: 5   },
  arrow:        { name: "Arrow Shot",     damage: 5   },
  bullet:       { name: "Bullet Shot",    damage: 7   },
  kunai:        { name: "Kunai",          damage: 7.5 },
  shuriken:     { name: "Shuriken",       damage: 7   },
  katana:       { name: "Katana Slash",   damage: 5.5 },
  energy_blast: { name: "Energy Blast",   damage: 8   },
  ice_shard:    { name: "Ice Shard",      damage: 3   },
  kamehameha:     { name: "Kamehameha",     damage: 8   },
  rasengan:       { name: "Rasengan",       damage: 6.5 },
  chidori:        { name: "Chidori",        damage: 7.5 },
  spirit_bomb:    { name: "Spirit Bomb",    damage: 9   },
  phoenix_strike: { name: "Phoenix Strike", damage: 7   },
  void_slash:     { name: "Void Slash",     damage: 8.5 },
  holy_light:     { name: "Holy Light",     damage: 6   },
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
  solar_flare:      { name: "Solar Flare",      damage: 5   },
  galick_gun:       { name: "Galick Gun",       damage: 9   },
  destructo_disk:   { name: "Destructo Disk",   damage: 7   },
  special_beam:     { name: "Special Beam",     damage: 8.5 },
  final_flash:      { name: "Final Flash",      damage: 9.5 },
  spirit_ball:      { name: "Spirit Ball",      damage: 6   },
  dodon_ray:        { name: "Dodon Ray",        damage: 7.5 },
  potential_unlock: { name: "Potential Unlock",  damage: 8   },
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
  gum_gum_pistol: { name: "Gum Gum Pistol", damage: 7   },
  flame_kick:     { name: "Flame Kick",      damage: 8   },
  sword_slash:    { name: "Sword Slash",     damage: 8.5 },
  thunder_tempo:  { name: "Thunder Tempo",   damage: 7.5 },
  cannon_strike:  { name: "Cannon Strike",   damage: 7   },
  soul_surge:     { name: "Soul Surge",      damage: 6.5 },
  shadow_clone:   { name: "Shadow Clone",    damage: 7   },
  magma_fist:     { name: "Magma Fist",      damage: 9   },
  getsuga_tensho: { name: "Getsuga Tensho", damage: 9   },
  senbonzakura:   { name: "Senbonzakura",   damage: 7.5 },
  hyorinmaru:     { name: "Hyorinmaru",     damage: 8.5 },
  bakudo_spell:   { name: "Bakudo Spell",   damage: 6.5 },
  cero_blast:     { name: "Cero Blast",     damage: 8.5 },
  hadou_spell:    { name: "Hadou Spell",    damage: 7.5 },
  bankai_power:   { name: "Bankai Power",   damage: 9.5 },
  one_for_all:       { name: "One For All",       damage: 9   },
  explosion_strike:  { name: "Explosion Strike",  damage: 8.5 },
  half_cold_hot:     { name: "Half Cold Half Hot", damage: 8   },
  dark_erase:        { name: "Dark Erase",        damage: 5.5 },
  dna_boost:         { name: "DNA Boost",          damage: 6   },
  compression_pulse: { name: "Compression Pulse", damage: 7   },
  force_push:      { name: "Force Push",      damage: 7.5 },
  atomic_breath:   { name: "Atomic Breath",   damage: 9.5 },
  infinity_snap:   { name: "Infinity Snap",   damage: 10  },
  time_stop_burst: { name: "Time Stop Burst", damage: 8   },
  dimension_rift:  { name: "Dimension Rift",  damage: 8.5 },
};

/* ═══════════════════════════════════════════════════════
   Physics helpers (same as BubbleBash)
   ═══════════════════════════════════════════════════════ */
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

// Triangle edge distance for spike hit detection (BubbleBash detectSpikeHit)
const distanceToSegment = (px: number, py: number, x1: number, y1: number, x2: number, y2: number): number => {
  const dx = x2 - x1, dy = y2 - y1;
  const d2 = dx * dx + dy * dy;
  if (d2 === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
  let t = ((px - x1) * dx + (py - y1) * dy) / d2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx, cy = y1 + t * dy;
  return Math.sqrt((px - cx) ** 2 + (py - cy) ** 2);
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

type SpecialBall = {
  id: number;
  x: number;
  y: number;
  radius: number;
  type: 'noBall' | 'wideBall' | 'hitWicket';
  spawnedAt: number;
  expiresAt: number;
  touched: boolean;
  affectedBubble?: number;
};

/* ═══════════════════════════════════════════════════════
   Constants (BubbleBash values)
   ═══════════════════════════════════════════════════════ */
let nextBubbleId = 1;
let nextProjectileId = Date.now();

const BUBBLE_RADIUS = 50;
const STARTING_HEALTH = 100;
const BASE_SPEED = 3;
const COLLISION_DAMAGE = 5;
const SPIKE_DAMAGE = 18;
const BLADE_DAMAGE = 15;
const SPIKE_COOLDOWN_MS = 250;
const BLADE_COOLDOWN_MS = 150;
const COLLISION_COOLDOWN_MS = 150;
const PROJECTILE_FIRE_RATE_MS = 3000;
const PROJECTILE_STAGGER_MS = 750;
const PROJECTILE_SPEED = 4;
const GROW_DURATION_MS = 700;
const INITIAL_RADIUS = 10;
const BOUNCE_DEVIATION = 0.25;
const WALL_PADDING = 20;
const PROJECTILE_LIFETIME_MS = 10000;

/* ═══════════════════════════════════════════════════════
   Component
   ═══════════════════════════════════════════════════════ */
const ArenaPage: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const imageListRef = useRef<string[]>([]);

  // Arena dimensions (dynamic, matching parent container)
  const [canvasW, setCanvasW] = useState(920);
  const [canvasH, setCanvasH] = useState(700);

  // UI state
  const [isRunning, setIsRunning] = useState(false);
  const [winner, setWinner] = useState<BubbleData | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.5);
  const [pageBackgroundColor, setPageBackgroundColor] = useState('#111111');
  const [arenaBackgroundColor, setArenaBackgroundColor] = useState('#1a1a2e');
  const [arenaInsideColor, setArenaInsideColor] = useState('#0d0d0d');
  const [spikeEnabled, setSpikeEnabled] = useState(false);
  const [spikeCount, setSpikeCount] = useState(4);
  const [spikeSize, setSpikeSize] = useState(30);
  const [bladeEnabled, setBladeEnabled] = useState(false);
  const [powersEnabled, setPowersEnabled] = useState(true);
  const [selectedPowers, setSelectedPowers] = useState<{ [k: string]: boolean }>({ shuriken: true });
  const [spikePositions, setSpikePositions] = useState<Spike[]>([]);
  const [bubbles, setBubbles] = useState<BubbleData[]>([]);
  const [projectilesUI, setProjectilesUI] = useState<Projectile[]>([]);
  const [specialBallsUI, setSpecialBallsUI] = useState<SpecialBall[]>([]);
  const [showSettings, setShowSettings] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    speed: true, spikes: false, blades: false, damage: false,
    health: false, powers: false, colors: false,
  });

  // Configurable damage values
  const [collisionDamage, setCollisionDamage] = useState(COLLISION_DAMAGE);
  const [spikeDamage, setSpikeDamage] = useState(SPIKE_DAMAGE);
  const [bladeDamage, setBladeDamage] = useState(BLADE_DAMAGE);
  const [bounceDeviation, setBounceDeviation] = useState(BOUNCE_DEVIATION);

  // Typed-array refs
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

  // Game logic refs
  const projectilesRef = useRef<Projectile[]>([]);
  const specialBallsRef = useRef<SpecialBall[]>([]);
  const hitWicketUsedRef = useRef<Set<number>>(new Set());
  const bubblePowersRef = useRef<Map<number, BubblePower>>(new Map());
  const bladeRotationRef = useRef<number>(0);
  const bladeAssignmentsRef = useRef<Set<number>>(new Set());
  const preAssignedAppliedRef = useRef(false);
  const damageCooldownRef = useRef<Record<string, number>>({});
  const gameIdRef = useRef<string>("");
  const growStartRef = useRef<number>(0);

  // Mask worker
  const maskWorkerRef = useRef<Worker | null>(null);
  const maskedBitmapCache = useRef<Map<string, ImageBitmap>>(new Map());

  const toggleSection = useCallback((key: string) => {
    setExpandedSections(s => ({ ...s, [key]: !s[key] }));
  }, []);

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

  /* ─── Resize arena to fill container ─── */
  useEffect(() => {
    const measure = () => {
      if (arenaRef.current) {
        const rect = arenaRef.current.getBoundingClientRect();
        const w = Math.floor(rect.width);
        const h = Math.floor(rect.height);
        if (w > 100 && h > 100) { setCanvasW(w); setCanvasH(h); }
      }
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  /* ─── Fetch images & create 2 bubbles ─── */
  useEffect(() => {
    const initGame = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/brawl1v1imgs");
        const images: string[] = await res.json();
        imageListRef.current = images;
        if (images.length < 2) { console.warn("Not enough images for 1v1"); return; }

        const idx1 = Math.floor(Math.random() * images.length);
        let idx2 = Math.floor(Math.random() * images.length);
        while (idx2 === idx1 && images.length > 1) idx2 = Math.floor(Math.random() * images.length);

        const img1 = images[idx1], img2 = images[idx2];
        const id1 = nextBubbleId++, id2 = nextBubbleId++;

        countRef.current = 2;
        xRef.current[0] = 250; xRef.current[1] = canvasW - 250;
        yRef.current[0] = canvasH / 2; yRef.current[1] = canvasH / 2;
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

        gameIdRef.current = `brawl-1v1-${Date.now()}`;
        statsClient.setGame(gameIdRef.current, 'brawl', '1v1');

        setBubbles([
          { id: id1, x: xRef.current[0], y: yRef.current[0], radius: BUBBLE_RADIUS, health: STARTING_HEALTH, imgSrc: img1, vx: 0, vy: 0, name: img1 },
          { id: id2, x: xRef.current[1], y: yRef.current[1], radius: BUBBLE_RADIUS, health: STARTING_HEALTH, imgSrc: img2, vx: 0, vy: 0, name: img2 },
        ]);
        preAssignedAppliedRef.current = false;

        [img1, img2].forEach((src) => {
          const url = `http://localhost:5000/api/brawlimgs/${encodeURIComponent(src)}`;
          if (!imagesRef.current.has(src)) {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = url;
            img.onload = () => {
              imagesRef.current.set(src, img);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ─── Assign powers ─── */
  useEffect(() => {
    if (!preAssignedAppliedRef.current && countRef.current >= 2 && powersEnabled) {
      const powerKeys = Object.keys(selectedPowers).filter(k => selectedPowers[k]);
      if (powerKeys.length > 0) {
        const now = Date.now();
        for (let i = 0; i < countRef.current; i++) {
          const power = powerKeys[Math.floor(Math.random() * powerKeys.length)] as keyof typeof SUPER_BUBBLE_TYPES;
          bubblePowersRef.current.set(idListRef.current[i], { type: power, expiresAt: Infinity, lastShot: now - 1000 });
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

  /* ─── Generate spikes along arena walls (BubbleBash perimeter walk) ─── */
  useEffect(() => {
    if (spikeEnabled && canvasW > 0 && canvasH > 0) {
      const positions: Spike[] = [];
      const useCount = Math.min(spikeCount, 20);
      const inset = spikeSize * 0.4;
      const left = WALL_PADDING + inset;
      const right = canvasW - WALL_PADDING - inset;
      const top = WALL_PADDING + inset;
      const bottom = canvasH - WALL_PADDING - inset;
      const perimW = right - left, perimH = bottom - top;
      const totalPerim = 2 * perimW + 2 * perimH;

      for (let i = 0; i < useCount; i++) {
        const t = ((i + 0.5) / useCount) * totalPerim;
        let sx: number, sy: number, nx: number, ny: number;
        if (t < perimW) { sx = left + t; sy = top; nx = 0; ny = 1; }
        else if (t < perimW + perimH) { sx = right; sy = top + (t - perimW); nx = -1; ny = 0; }
        else if (t < 2 * perimW + perimH) { sx = right - (t - perimW - perimH); sy = bottom; nx = 0; ny = -1; }
        else { sx = left; sy = bottom - (t - 2 * perimW - perimH); nx = 1; ny = 0; }
        positions.push({ x: sx, y: sy, nx, ny });
      }
      setSpikePositions(positions);
    } else {
      setSpikePositions([]);
    }
  }, [spikeEnabled, spikeCount, spikeSize, canvasW, canvasH]);

  /* ─── Spike hit detection (BubbleBash triangle-edge approach) ─── */
  const detectSpikeHit = useCallback((bx: number, by: number, br: number): Spike | null => {
    for (const s of spikePositions) {
      const tipX = s.x + s.nx * spikeSize;
      const tipY = s.y + s.ny * spikeSize;
      const perpX = -s.ny, perpY = s.nx;
      const halfBase = spikeSize / 2;
      const v1x = s.x + perpX * halfBase, v1y = s.y + perpY * halfBase;
      const v2x = s.x - perpX * halfBase, v2y = s.y - perpY * halfBase;
      const d1 = distanceToSegment(bx, by, v1x, v1y, v2x, v2y);
      const d2 = distanceToSegment(bx, by, v2x, v2y, tipX, tipY);
      const d3 = distanceToSegment(bx, by, tipX, tipY, v1x, v1y);
      if (Math.min(d1, d2, d3) <= br) return s;
    }
    return null;
  }, [spikePositions, spikeSize]);

  /* ─── Blade canvas drawing (BubbleBash metallic style) ─── */
  const drawBladeOnCanvas = useCallback((ctx: CanvasRenderingContext2D, cx: number, cy: number, targetRadius: number, rotation: number) => {
    const gapFromBubble = targetRadius * 0.10;
    const ringThickness = targetRadius * 0.15;
    const toothLength = targetRadius * 0.20;
    const ringInnerRadius = targetRadius + gapFromBubble;
    const ringOuterRadius = ringInnerRadius + ringThickness;
    const numTeeth = 24;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    const ringMiddle = (ringInnerRadius + ringOuterRadius) / 2;
    ctx.beginPath();
    ctx.arc(0, 0, ringMiddle, 0, Math.PI * 2);
    ctx.lineWidth = ringThickness;
    const gradient = ctx.createLinearGradient(-ringOuterRadius, -ringOuterRadius, ringOuterRadius, ringOuterRadius);
    gradient.addColorStop(0, '#d0d0d0');
    gradient.addColorStop(0.5, '#888888');
    gradient.addColorStop(1, '#606060');
    ctx.strokeStyle = gradient;
    ctx.stroke();

    for (let i = 0; i < numTeeth; i++) {
      const angle = (i / numTeeth) * Math.PI * 2;
      const halfToothAngle = (0.3 / numTeeth) * Math.PI * 2;
      const baseX1 = Math.cos(angle - halfToothAngle) * ringOuterRadius;
      const baseY1 = Math.sin(angle - halfToothAngle) * ringOuterRadius;
      const baseX2 = Math.cos(angle + halfToothAngle) * ringOuterRadius;
      const baseY2 = Math.sin(angle + halfToothAngle) * ringOuterRadius;
      const tipX = Math.cos(angle) * (ringOuterRadius + toothLength);
      const tipY = Math.sin(angle) * (ringOuterRadius + toothLength);
      ctx.beginPath();
      ctx.moveTo(baseX1, baseY1);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(baseX2, baseY2);
      ctx.closePath();
      ctx.fillStyle = '#a0a0a0';
      ctx.fill();
      ctx.strokeStyle = '#505050';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
    ctx.restore();
  }, []);

  /* ═══════════════════════════════════════════════════════
     MAIN GAME LOOP
     ═══════════════════════════════════════════════════════ */
  useLayoutEffect(() => {
    if (!isRunning || countRef.current < 2) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let lastTickMs = 0;
    const TICK_MS = 30;

    const gameLoop = (timestamp: number) => {
      if (timestamp - lastTickMs < TICK_MS) { animId = requestAnimationFrame(gameLoop); return; }
      lastTickMs = timestamp;
      const nowMs = Date.now();
      const n = countRef.current;
      if (n < 1) { setIsRunning(false); return; }

      const CW = canvasW, CH = canvasH;
      const x = xRef.current, y = yRef.current;
      const vx = vxRef.current, vy = vyRef.current;
      const r = rRef.current, rT = rTargetRef.current;
      const h = healthRef.current, ids = idListRef.current, imgIdx = imgIndexRef.current;

      /* ─── Growth animation ─── */
      const growElapsed = nowMs - growStartRef.current;
      if (growElapsed < GROW_DURATION_MS) {
        const t = Math.min(1, growElapsed / GROW_DURATION_MS);
        for (let i = 0; i < n; i++) r[i] = INITIAL_RADIUS + (rT[i] - INITIAL_RADIUS) * t;
      } else {
        for (let i = 0; i < n; i++) r[i] = rT[i];
      }
      const startGrace = growElapsed < 300;
      const MAX_MOVE_STEP = speedMultiplier * 1.8 + 0.7;
      const baseSpd = BASE_SPEED * 0.6;

      /* ─── Movement ─── */
      for (let i = 0; i < n; i++) {
        if (h[i] <= 0) continue;
        let nx = x[i] + vx[i] * MAX_MOVE_STEP;
        let ny = y[i] + vy[i] * MAX_MOVE_STEP;
        let nvx = vx[i], nvy = vy[i];
        const wl = WALL_PADDING + r[i], wr = CW - WALL_PADDING - r[i];
        const wt = WALL_PADDING + r[i], wb = CH - WALL_PADDING - r[i];
        if (nx < wl) { nx = wl; nvx = Math.abs(nvx); }
        if (nx > wr) { nx = wr; nvx = -Math.abs(nvx); }
        if (ny < wt) { ny = wt; nvy = Math.abs(nvy); }
        if (ny > wb) { ny = wb; nvy = -Math.abs(nvy); }
        if (nvx !== vx[i] || nvy !== vy[i]) {
          const curSpd = Math.sqrt(nvx * nvx + nvy * nvy) || baseSpd;
          const angle = Math.atan2(nvy, nvx) + (Math.random() - 0.5) * bounceDeviation;
          nvx = Math.cos(angle) * curSpd; nvy = Math.sin(angle) * curSpd;
        }
        const curSpd = Math.sqrt(nvx * nvx + nvy * nvy);
        if (curSpd > 0.01) { nvx = (nvx / curSpd) * baseSpd; nvy = (nvy / curSpd) * baseSpd; }
        else { const a = Math.random() * Math.PI * 2; nvx = Math.cos(a) * baseSpd; nvy = Math.sin(a) * baseSpd; }
        x[i] = nx; y[i] = ny; vx[i] = nvx; vy[i] = nvy;
      }

      /* ─── Bubble-bubble collision ─── */
      if (!startGrace && n > 1) {
        for (let i = 0; i < n - 1; i++) {
          if (h[i] <= 0) continue;
          for (let j = i + 1; j < n; j++) {
            if (h[j] <= 0) continue;
            const dx = x[i] - x[j], dy = y[i] - y[j];
            if (dx * dx + dy * dy < (r[i] + r[j]) ** 2) {
              const sep = separatePair(x[i], y[i], r[i], x[j], y[j], r[j]);
              x[i] = sep.ax; y[i] = sep.ay; x[j] = sep.bx; y[j] = sep.by;
              const bv = bouncePairVel(vx[i], vy[i], vx[j], vy[j], x[i], y[i], x[j], y[j]);
              vx[i] = bv.avx; vy[i] = bv.avy; vx[j] = bv.bvx; vy[j] = bv.bvy;
              const ck1 = `col_${ids[i]}_${ids[j]}`, ck2 = `col_${ids[j]}_${ids[i]}`;
              if (nowMs - (damageCooldownRef.current[ck1] ?? 0) > COLLISION_COOLDOWN_MS) {
                h[i] = Math.max(h[i] - collisionDamage, 0); damageCooldownRef.current[ck1] = nowMs;
                try { recordHit(imgSrcsRef.current[imgIdx[j]]); } catch (_e) {}
              }
              if (nowMs - (damageCooldownRef.current[ck2] ?? 0) > COLLISION_COOLDOWN_MS) {
                h[j] = Math.max(h[j] - collisionDamage, 0); damageCooldownRef.current[ck2] = nowMs;
                try { recordHit(imgSrcsRef.current[imgIdx[i]]); } catch (_e) {}
              }
            }
          }
        }
      }

      /* ─── Spike collision (BubbleBash triangle detection + reflect) ─── */
      if (spikeEnabled && spikePositions.length > 0) {
        for (let i = 0; i < n; i++) {
          if (h[i] <= 0) continue;
          const hitSpike = detectSpikeHit(x[i], y[i], r[i]);
          if (hitSpike) {
            const coolKey = `spike_${ids[i]}`;
            if (nowMs - (damageCooldownRef.current[coolKey] ?? 0) > SPIKE_COOLDOWN_MS) {
              h[i] = Math.max(h[i] - spikeDamage, 0);
              damageCooldownRef.current[coolKey] = nowMs;
            }
            const vDotN = vx[i] * hitSpike.nx + vy[i] * hitSpike.ny;
            if (vDotN < 0) { vx[i] -= 2 * vDotN * hitSpike.nx; vy[i] -= 2 * vDotN * hitSpike.ny; }
            const pushD = spikeSize * 0.8 + r[i] + 5;
            x[i] = hitSpike.x + hitSpike.nx * pushD;
            y[i] = hitSpike.y + hitSpike.ny * pushD;
          }
        }
      }

      /* ─── Blade collision (BubbleBash proportional sizing) ─── */
      if (bladeEnabled) {
        bladeRotationRef.current += 0.05 * speedMultiplier;
        for (let i = 0; i < n; i++) {
          if (h[i] <= 0) continue;
          const iHasBlade = bladeAssignmentsRef.current.has(ids[i]);
          for (let j = 0; j < n; j++) {
            if (i === j || h[j] <= 0) continue;
            if (iHasBlade) {
              const gapI = r[i] * 0.10, ringI = r[i] * 0.15, toothI = r[i] * 0.20;
              const bladeOuterI = r[i] + gapI + ringI + toothI;
              const d = dist(x[i], y[i], x[j], y[j]);
              if (d < bladeOuterI + r[j]) {
                const coolKey = `blade_${ids[j]}_from_${ids[i]}`;
                if (nowMs - (damageCooldownRef.current[coolKey] ?? 0) > BLADE_COOLDOWN_MS) {
                  h[j] = Math.max(h[j] - bladeDamage, 0);
                  damageCooldownRef.current[coolKey] = nowMs;
                }
                const ux = (x[j] - x[i]) / (d + 0.0001), uy = (y[j] - y[i]) / (d + 0.0001);
                vx[j] += ux * 5; vy[j] += uy * 5;
              }
            }
          }
        }
      }

      /* ─── Projectiles ─── */
      if (powersEnabled) {
        projectilesRef.current = projectilesRef.current.filter((p) => {
          p.x += p.vx * MAX_MOVE_STEP; p.y += p.vy * MAX_MOVE_STEP;
          if (p.x < -50 || p.x > CW + 50 || p.y < -50 || p.y > CH + 50) return false;
          if (p.createdAt && nowMs - p.createdAt > PROJECTILE_LIFETIME_MS) return false;
          for (let i = 0; i < n; i++) {
            if (h[i] <= 0 || p.fromBubbleId === ids[i]) continue;
            if (dist(p.x, p.y, x[i], y[i]) < r[i] + 5) {
              h[i] = Math.max(h[i] - (SUPER_BUBBLE_TYPES[p.type]?.damage || 5), 0);
              try { recordHit(imgSrcsRef.current[imgIdx[i]]); } catch (_e) {}
              return false;
            }
          }
          return true;
        });
        for (let i = 0; i < n; i++) {
          if (h[i] <= 0) continue;
          const bp = bubblePowersRef.current.get(ids[i]);
          if (!bp) continue;
          const stagger = (i % 2) * PROJECTILE_STAGGER_MS;
          if (nowMs - bp.lastShot >= PROJECTILE_FIRE_RATE_MS + stagger) {
            bp.lastShot = nowMs;
            let best = -1, bestD = Infinity;
            for (let j = 0; j < n; j++) {
              if (j === i || h[j] <= 0) continue;
              const d = dist(x[i], y[i], x[j], y[j]);
              if (d < bestD) { bestD = d; best = j; }
            }
            if (best >= 0) {
              const dx = x[best] - x[i], dy = y[best] - y[i];
              const d = Math.sqrt(dx * dx + dy * dy) || 1;
              projectilesRef.current.push({
                id: nextProjectileId++, x: x[i], y: y[i],
                vx: (dx / d) * PROJECTILE_SPEED, vy: (dy / d) * PROJECTILE_SPEED,
                type: bp.type, fromBubbleId: ids[i], createdAt: nowMs,
              });
            }
          }
        }
      }

      /* ─── Special Balls (No Ball, Wide Ball, Hit Wicket) ─── */
      specialBallsRef.current = specialBallsRef.current.filter(ball => {
        if (ball.touched || nowMs > ball.expiresAt) return false;
        for (let i = 0; i < n; i++) {
          if (h[i] <= 0) continue;
          if (dist(ball.x, ball.y, x[i], y[i]) < ball.radius + r[i]) {
            ball.touched = true;
            ball.affectedBubble = ids[i];
            if (ball.type === 'noBall') {
              h[i] = Math.max(h[i] - 0, 0); // No score, but interaction happens
            } else if (ball.type === 'wideBall') {
              h[i] = Math.min(h[i] + 1, STARTING_HEALTH); // Extra delivery, +1 score
            } else if (ball.type === 'hitWicket') {
              h[i] = 0; // Out immediately
            }
            return false;
          }
        }
        return true;
      });

      // Randomly spawn special balls (every 60-100 game ticks, ~2-3 seconds)
      if (Math.random() < 0.01 && n > 0) {
        const randBall = Math.random();
        const ballType = randBall < 0.6 ? 'noBall' : randBall < 0.85 ? 'wideBall' : 'hitWicket';
        const targetIdx = Math.floor(Math.random() * n);
        const life = ballType === 'hitWicket' ? 2000 : 2500 + Math.random() * 500;

        let spawnX: number, spawnY: number;
        if (ballType === 'hitWicket') {
          // Spawn at one of the 4 corners of the arena
          const cornerPadding = 30;
          const corners = [
            { x: cornerPadding, y: cornerPadding },                // top-left
            { x: CW - cornerPadding, y: cornerPadding },           // top-right
            { x: cornerPadding, y: CH - cornerPadding },            // bottom-left
            { x: CW - cornerPadding, y: CH - cornerPadding },       // bottom-right
          ];
          const corner = corners[Math.floor(Math.random() * 4)];
          spawnX = corner.x;
          spawnY = corner.y;
        } else {
          spawnX = x[targetIdx] + (Math.random() - 0.5) * 150;
          spawnY = y[targetIdx] + (Math.random() - 0.5) * 150;
        }

        specialBallsRef.current.push({
          id: nextProjectileId++,
          x: spawnX,
          y: spawnY,
          radius: 15,
          type: ballType as 'noBall' | 'wideBall' | 'hitWicket',
          spawnedAt: nowMs,
          expiresAt: nowMs + life,
          touched: false,
        });
      }

      /* ─── Death & winner ─── */
      let alive = n;
      for (let i = alive - 1; i >= 0; i--) {
        if (h[i] <= 0) {
          const last = alive - 1;
          if (i !== last) {
            x[i] = x[last]; y[i] = y[last]; vx[i] = vx[last]; vy[i] = vy[last];
            r[i] = r[last]; rT[i] = rT[last]; h[i] = h[last]; ids[i] = ids[last]; imgIdx[i] = imgIdx[last];
          }
          alive--;
        }
      }
      countRef.current = alive;
      if (alive <= 1) {
        if (alive === 1) {
          const wd: BubbleData = {
            id: ids[0], x: x[0], y: y[0], radius: r[0], health: h[0],
            imgSrc: imgSrcsRef.current[imgIdx[0]] ?? "", vx: vx[0], vy: vy[0], name: imgSrcsRef.current[imgIdx[0]] ?? "",
          };
          setWinner(wd); recordKill(wd.name ?? "");
          fetch("http://localhost:5000/api/stats/winner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ game: gameIdRef.current, player: wd.name, brawlMode: '1v1' }) }).catch(() => {});
        } else {
          setWinner({ id: -1, x: 0, y: 0, radius: 50, health: 0, imgSrc: "draw", vx: 0, vy: 0, name: "draw" });
          fetch("http://localhost:5000/api/stats/winner", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ game: gameIdRef.current, player: "draw", brawlMode: '1v1' }) }).catch(() => {});
        }
        setIsRunning(false);
      }

      /* ─── UI snapshot ─── */
      const snap: BubbleData[] = [];
      for (let i = 0; i < alive; i++) {
        snap.push({ id: ids[i], x: x[i], y: y[i], radius: r[i], health: h[i], imgSrc: imgSrcsRef.current[imgIdx[i]] ?? "", vx: vx[i], vy: vy[i], name: imgSrcsRef.current[imgIdx[i]] ?? "" });
      }
      setBubbles(snap);
      setProjectilesUI([...projectilesRef.current]);
      setSpecialBallsUI([...specialBallsRef.current]);

      /* ═══════ CANVAS RENDERING ═══════ */
      ctx.fillStyle = arenaInsideColor;
      ctx.fillRect(0, 0, CW, CH);
      ctx.strokeStyle = "rgba(255,255,255,0.6)"; ctx.lineWidth = 3;
      ctx.strokeRect(WALL_PADDING, WALL_PADDING, CW - 2 * WALL_PADDING, CH - 2 * WALL_PADDING);

      /* ── Blades (canvas, BubbleBash metallic) ── */
      if (bladeEnabled) {
        for (let i = 0; i < alive; i++) {
          if (!bladeAssignmentsRef.current.has(ids[i])) continue;
          drawBladeOnCanvas(ctx, x[i], y[i], r[i], bladeRotationRef.current);
        }
      }

      /* ── Bubbles ── */
      for (let i = 0; i < alive; i++) {
        const bx = x[i], by = y[i], br = r[i], bh = h[i];
        const src = imgSrcsRef.current[imgIdx[i]];
        const masked = maskedBitmapCache.current.get(src);
        const rawImg = imagesRef.current.get(src);
        if (masked) { ctx.drawImage(masked, bx - br, by - br, br * 2, br * 2); }
        else if (rawImg && rawImg.complete) {
          ctx.save(); ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.clip();
          ctx.drawImage(rawImg, bx - br, by - br, br * 2, br * 2); ctx.restore();
        } else {
          ctx.fillStyle = "rgba(100,150,200,0.5)"; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
        }
        let sc = "#2ecc71";
        if (bh > 60) sc = "#2ecc71"; else if (bh > 30) sc = "#f1c40f"; else sc = "#ff4d4d";
        if (br >= 8) {
          ctx.beginPath(); ctx.arc(bx, by, br + 2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (bh / STARTING_HEALTH));
          ctx.strokeStyle = sc; ctx.lineWidth = 3; ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1; ctx.stroke();
        if (br >= 15 && src) {
          ctx.fillStyle = "#fff"; ctx.font = "bold 11px sans-serif"; ctx.textAlign = "center";
          ctx.fillText(src.replace(/_/g, " ").slice(0, 15), bx, by + br + 14);
        }
      }

      /* ── Special Balls (No Ball, Wide Ball, Hit Wicket) ── */
      for (const ball of specialBallsRef.current) {
        if (ball.touched) continue;
        const elapsed = nowMs - ball.spawnedAt;
        const alpha = Math.max(0.3, 1 - (elapsed / (ball.expiresAt - ball.spawnedAt)));
        if (ball.type === 'noBall') {
          ctx.fillStyle = `rgba(255, 100, 100, ${alpha * 0.8})`;
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 50, 50, ${alpha})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.font = "bold 10px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("NO", ball.x, ball.y);
        } else if (ball.type === 'wideBall') {
          ctx.fillStyle = `rgba(100, 200, 255, ${alpha * 0.8})`;
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(50, 150, 255, ${alpha})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.font = "bold 10px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("W", ball.x, ball.y);
        } else if (ball.type === 'hitWicket') {
          ctx.fillStyle = `rgba(255, 200, 50, ${alpha * 0.8})`;
          ctx.beginPath();
          ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 150, 0, ${alpha})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.font = "bold 10px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("W", ball.x, ball.y);
        }
      }

      if (isRunning && countRef.current > 1) animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [isRunning, speedMultiplier, spikeEnabled, spikePositions, bladeEnabled, arenaInsideColor, powersEnabled, collisionDamage, spikeDamage, bladeDamage, bounceDeviation, canvasW, canvasH, detectSpikeHit, drawBladeOnCanvas, spikeSize]);

  /* ─── Controls ─── */
  const startGame = () => { if (countRef.current < 2) return; setWinner(null); setIsRunning(true); };
  const resetGame = () => {
    setIsRunning(false); setWinner(null); countRef.current = 0;
    preAssignedAppliedRef.current = false; bubblePowersRef.current.clear();
    projectilesRef.current = []; specialBallsRef.current = []; hitWicketUsedRef.current.clear(); damageCooldownRef.current = {};
    location.reload();
  };

  /* ─── Projectile SVG visual renderer (BubbleBash detailed SVGs) ─── */
  const renderProjectileVisual = (p: Projectile, scaleX: number, scaleY: number) => {
    const angleDeg = Math.atan2(p.vy, p.vx) * (180 / Math.PI);
    const px = p.x * scaleX, py = p.y * scaleY;
    const baseStyle: React.CSSProperties = { position: "absolute", pointerEvents: "none", zIndex: 150, left: px, top: py, transform: "translate(-50%,-50%)" };

    if (p.type === "missile" || p.type === "rocket") {
      return (
        <svg key={`proj-${p.id}`} width={50} height={16} style={{...baseStyle, transform: `translate(-50%,-50%) rotate(${angleDeg}deg)`}} viewBox="0 0 50 16">
          <defs><linearGradient id={`mg${p.id}`} x1="0" x2="1" y1="0" y2="0"><stop offset="0%" stopColor="#666" /><stop offset="100%" stopColor="#111" /></linearGradient><filter id={`mglow${p.id}`}><feGaussianBlur stdDeviation="1.5" /></filter></defs>
          <rect x="2" y="4" width="36" height="8" rx="2" fill="#222" stroke="#ff4500" strokeWidth="0.8" />
          <polygon points="38,4 50,8 38,12" fill="#ff4500" stroke="#cc3300" strokeWidth="0.5" />
          <polygon points="3,0 8,4 3,4" fill="#888" stroke="#444" strokeWidth="0.4" />
          <polygon points="3,12 8,12 3,16" fill="#888" stroke="#444" strokeWidth="0.4" />
          <circle cx="12" cy="8" r="1.2" fill="#0ff" opacity="0.7" /><circle cx="22" cy="8" r="1.2" fill="#0ff" opacity="0.7" />
          <ellipse cx="2" cy="8" rx="2" ry="4" fill="#ff6600" opacity="0.6" filter={`url(#mglow${p.id})`} />
        </svg>
      );
    }
    if (p.type === "bomb" || p.type === "grenade") {
      return (
        <svg key={`proj-${p.id}`} width={32} height={36} style={baseStyle} viewBox="0 0 32 36">
          <defs><radialGradient id={`bg${p.id}`} cx="40%" cy="40%" r="60%"><stop offset="0%" stopColor="#333" /><stop offset="100%" stopColor="#000" /></radialGradient><filter id={`bglow${p.id}`}><feGaussianBlur stdDeviation="1" /></filter></defs>
          <circle cx="16" cy="18" r="13" fill={`url(#bg${p.id})`} stroke="#333" strokeWidth="0.5" />
          <ellipse cx="10" cy="12" rx="4" ry="5" fill="#555" opacity="0.6" />
          <path d="M 16 4 Q 14 8 16 14" fill="none" stroke="#8B4513" strokeWidth="1.5" />
          <circle cx="16" cy="3" r="2" fill="#ff6b00" opacity="0.9" filter={`url(#bglow${p.id})`} />
          <polygon points="16,2 14,5 18,5" fill="#ffaa00" opacity="0.8" />
        </svg>
      );
    }
    if (p.type === "drone") {
      const tilt = (Date.now() * 0.002) % 360;
      return (
        <svg key={`proj-${p.id}`} width={44} height={44} style={{...baseStyle, transform: `translate(-50%,-50%) rotate(${tilt}deg)`}} viewBox="0 0 44 44">
          <rect x="12" y="12" width="20" height="20" rx="2" fill="#333" stroke="#0f0" strokeWidth="0.8" />
          <circle cx="22" cy="22" r="3" fill="#000" stroke="#0f0" strokeWidth="0.5" /><circle cx="22" cy="22" r="1.5" fill="#0f0" opacity="0.8" />
          <line x1="6" y1="22" x2="38" y2="22" stroke="#666" strokeWidth="1" /><line x1="22" y1="6" x2="22" y2="38" stroke="#666" strokeWidth="1" />
          {[4, 40, 22, 22].map((_cx, ci) => <circle key={ci} cx={ci < 2 ? [4, 40][ci] : 22} cy={ci < 2 ? 22 : [4, 40][ci - 2]} r="3.5" fill="none" stroke="#0f0" strokeWidth="0.6" opacity="0.7" />)}
        </svg>
      );
    }
    if (p.type === "laser") {
      const pulse = 0.6 + 0.4 * Math.sin(Date.now() * 0.01);
      return (
        <svg key={`proj-${p.id}`} width={40} height={6} style={{...baseStyle, transform: `translate(-50%,-50%) rotate(${angleDeg}deg)`}} viewBox="0 0 40 6">
          <defs><filter id={`lglow${p.id}`}><feGaussianBlur stdDeviation="1.5" /></filter></defs>
          <rect x="0" y="1" width="40" height="4" rx="2" fill={`rgba(255,0,0,${pulse})`} filter={`url(#lglow${p.id})`} />
          <rect x="5" y="2" width="30" height="2" rx="1" fill="#ff4444" />
        </svg>
      );
    }
    if (p.type === "plasma" || p.type === "energy_blast" || p.type === "kamehameha") {
      return (
        <svg key={`proj-${p.id}`} width={28} height={28} style={baseStyle} viewBox="0 0 28 28">
          <defs><radialGradient id={`pg${p.id}`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#fff" /><stop offset="30%" stopColor="#ff0" /><stop offset="60%" stopColor="#f80" /><stop offset="100%" stopColor="#f00" stopOpacity="0" /></radialGradient><filter id={`pglow${p.id}`}><feGaussianBlur stdDeviation="2" /></filter></defs>
          <circle cx="14" cy="14" r="12" fill={`url(#pg${p.id})`} filter={`url(#pglow${p.id})`} /><circle cx="14" cy="14" r="4" fill="#fff" />
        </svg>
      );
    }
    if (p.type === "shuriken" || p.type === "destructo_disk") {
      const spin = (Date.now() * 0.3) % 360;
      return (
        <svg key={`proj-${p.id}`} width={30} height={30} style={{...baseStyle, transform: `translate(-50%,-50%) rotate(${spin}deg)`}} viewBox="0 0 30 30">
          <polygon points="15,0 18,12 30,15 18,18 15,30 12,18 0,15 12,12" fill="#ccc" stroke="#666" strokeWidth="0.5" />
          <circle cx="15" cy="15" r="3" fill="#888" stroke="#444" strokeWidth="0.5" />
        </svg>
      );
    }
    if (p.type === "kunai" || p.type === "arrow" || p.type === "needle_barrage") {
      return (
        <svg key={`proj-${p.id}`} width={36} height={10} style={{...baseStyle, transform: `translate(-50%,-50%) rotate(${angleDeg}deg)`}} viewBox="0 0 36 10">
          <line x1="0" y1="5" x2="24" y2="5" stroke="#8B4513" strokeWidth="2" />
          <polygon points="24,1 36,5 24,9" fill="#ccc" stroke="#888" strokeWidth="0.5" />
          <line x1="0" y1="2" x2="6" y2="5" stroke="#888" strokeWidth="1" /><line x1="0" y1="8" x2="6" y2="5" stroke="#888" strokeWidth="1" />
        </svg>
      );
    }
    if (p.type === "ice_shard" || p.type === "ice_crystal" || p.type === "frost_bolt" || p.type === "freeze_ray" || p.type === "hyorinmaru") {
      return (
        <svg key={`proj-${p.id}`} width={24} height={24} style={baseStyle} viewBox="0 0 24 24">
          <defs><filter id={`iglow${p.id}`}><feGaussianBlur stdDeviation="1" /></filter></defs>
          <polygon points="12,0 14,8 22,6 16,12 22,18 14,16 12,24 10,16 2,18 8,12 2,6 10,8" fill="#aaeeff" stroke="#66ccff" strokeWidth="0.5" filter={`url(#iglow${p.id})`} />
          <circle cx="12" cy="12" r="3" fill="#fff" opacity="0.9" />
        </svg>
      );
    }
    if (p.type === "flame" || p.type === "flamethrower" || p.type === "flame_kick" || p.type === "lava_flow" || p.type === "magma_fist") {
      return (
        <svg key={`proj-${p.id}`} width={26} height={26} style={baseStyle} viewBox="0 0 26 26">
          <defs><radialGradient id={`fg${p.id}`} cx="50%" cy="60%" r="50%"><stop offset="0%" stopColor="#ff0" /><stop offset="50%" stopColor="#f80" /><stop offset="100%" stopColor="#f00" stopOpacity="0" /></radialGradient><filter id={`fglow${p.id}`}><feGaussianBlur stdDeviation="1.5" /></filter></defs>
          <ellipse cx="13" cy="14" rx="10" ry="11" fill={`url(#fg${p.id})`} filter={`url(#fglow${p.id})`} />
          <ellipse cx="13" cy="16" rx="5" ry="6" fill="#ff0" opacity="0.8" />
        </svg>
      );
    }
    if (p.type === "katana" || p.type === "sword_slash" || p.type === "void_slash" || p.type === "getsuga_tensho") {
      return (
        <svg key={`proj-${p.id}`} width={44} height={10} style={{...baseStyle, transform: `translate(-50%,-50%) rotate(${angleDeg}deg)`}} viewBox="0 0 44 10">
          <polygon points="0,5 34,1 44,5 34,9" fill="#e0e0e0" stroke="#999" strokeWidth="0.5" />
          <line x1="5" y1="5" x2="34" y2="3" stroke="#fff" strokeWidth="0.3" opacity="0.6" />
        </svg>
      );
    }
    if (p.type === "spirit_bomb" || p.type === "rasengan" || p.type === "chidori") {
      const pulse = 0.7 + 0.3 * Math.sin(Date.now() * 0.005);
      return (
        <svg key={`proj-${p.id}`} width={34} height={34} style={baseStyle} viewBox="0 0 34 34">
          <defs><radialGradient id={`sbg${p.id}`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#fff" /><stop offset="40%" stopColor="#66f" /><stop offset="100%" stopColor="#00f" stopOpacity="0" /></radialGradient><filter id={`sbglow${p.id}`}><feGaussianBlur stdDeviation="2.5" /></filter></defs>
          <circle cx="17" cy="17" r="15" fill={`url(#sbg${p.id})`} opacity={pulse} filter={`url(#sbglow${p.id})`} /><circle cx="17" cy="17" r="5" fill="#fff" />
        </svg>
      );
    }
    if (p.type === "lightning_power" || p.type === "lightning_cage" || p.type === "thunder_tempo") {
      return (
        <svg key={`proj-${p.id}`} width={30} height={30} style={baseStyle} viewBox="0 0 30 30">
          <defs><filter id={`ltglow${p.id}`}><feGaussianBlur stdDeviation="1" /></filter></defs>
          <polygon points="18,0 10,13 16,13 12,30 20,17 14,17" fill="#ff0" stroke="#ff8800" strokeWidth="0.5" filter={`url(#ltglow${p.id})`} />
        </svg>
      );
    }
    // Default: colored energy orb
    const dmg = SUPER_BUBBLE_TYPES[p.type]?.damage ?? 5;
    let col = "#ffff00";
    if (dmg >= 9) col = "#ff3333"; else if (dmg >= 7) col = "#ff9900"; else if (dmg >= 5) col = "#ffff00"; else col = "#66ccff";
    return (
      <svg key={`proj-${p.id}`} width={20} height={20} style={baseStyle} viewBox="0 0 20 20">
        <defs><radialGradient id={`dg${p.id}`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#fff" /><stop offset="50%" stopColor={col} /><stop offset="100%" stopColor={col} stopOpacity="0" /></radialGradient><filter id={`dglow${p.id}`}><feGaussianBlur stdDeviation="1.5" /></filter></defs>
        <circle cx="10" cy="10" r="8" fill={`url(#dg${p.id})`} filter={`url(#dglow${p.id})`} /><circle cx="10" cy="10" r="3" fill="#fff" />
      </svg>
    );
  };

  /* ─── Brawl VS Card (BubbleBash style) ─── */
  const renderBrawlVersusCard = () => {
    if (bubbles.length < 2) return <div style={{ padding: 8, textAlign: "center", color: "#999", fontSize: 12 }}>Waiting for bubbles...</div>;
    const left = bubbles[0], right = bubbles[1];
    const leftName = (left.name ?? "Bubble 1").replace(/_/g, " ");
    const rightName = (right.name ?? "Bubble 2").replace(/_/g, " ");
    return (
      <div style={{ width: "100%", padding: 8 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "12px 8px", borderRadius: 8, background: "rgba(100,100,255,0.08)" }}>
          <img src={imgUrl(left.imgSrc)} alt={leftName} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(100,150,255,0.5)" }} />
          <div style={{ textAlign: "center", width: "100%", minWidth: 0 }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 700, wordBreak: "break-word" }} title={leftName}>{leftName}</div>
            <div style={{ color: left.health > 60 ? "lime" : left.health > 30 ? "yellow" : "red", fontSize: 12, fontWeight: 600, marginTop: 6 }}>❤️ {Math.round(left.health)}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "12px 0", justifyContent: "center" }}>
          <div style={{ flex: 1, height: "2px", background: "linear-gradient(90deg, rgba(255,152,0,0), rgba(255,152,0,0.8), rgba(255,152,0,0))" }} />
          <div style={{ fontSize: 20, fontWeight: 700, color: "#ff9800", whiteSpace: "nowrap" }}>⚡ VS ⚡</div>
          <div style={{ flex: 1, height: "2px", background: "linear-gradient(90deg, rgba(255,152,0,0), rgba(255,152,0,0.8), rgba(255,152,0,0))" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "12px 8px", borderRadius: 8, background: "rgba(255,100,100,0.08)" }}>
          <img src={imgUrl(right.imgSrc)} alt={rightName} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(255,100,100,0.5)" }} />
          <div style={{ textAlign: "center", width: "100%", minWidth: 0 }}>
            <div style={{ color: "#fff", fontSize: 13, fontWeight: 700, wordBreak: "break-word" }} title={rightName}>{rightName}</div>
            <div style={{ color: right.health > 60 ? "lime" : right.health > 30 ? "yellow" : "red", fontSize: 12, fontWeight: 600, marginTop: 6 }}>❤️ {Math.round(right.health)}</div>
          </div>
        </div>
      </div>
    );
  };

  const imgUrl = (src: string) => `http://localhost:5000/api/brawlimgs/${encodeURIComponent(src)}`;

  // Scale factor for positioning DOM overlays on top of the canvas
  const scaleX = arenaRef.current ? arenaRef.current.clientWidth / canvasW : 1;
  const scaleY = arenaRef.current ? arenaRef.current.clientHeight / canvasH : 1;

  /* ═══════════════════════════════════════════════════════
     JSX — BubbleBash 3-column: Arena | VS Panel | Controls
     ═══════════════════════════════════════════════════════ */
  return (
    <div className="arena-page" style={{ display: "flex", height: "100vh", width: "100vw", background: pageBackgroundColor, overflow: "hidden", position: "relative", fontFamily: "system-ui, -apple-system, sans-serif", color: "#fff" }}>

      {/* ═══ LEFT: Arena + VS panel container (flex:1) ═══ */}
      <div style={{ flex: 1, display: "flex", position: "relative" }}>

        {/* Arena frame */}
        <div ref={arenaRef} style={{ flex: 1, position: "relative", background: arenaBackgroundColor, overflow: "hidden" }}>
          <canvas ref={canvasRef} width={canvasW} height={canvasH} style={{ display: "block", width: "100%", height: "100%", background: arenaInsideColor }} />

          {/* Spike SVG overlays (BubbleBash white triangles) */}
          {spikeEnabled && spikePositions.map((spike, i) => {
            const w = spikeSize, h2 = spikeSize;
            const angle = Math.atan2(spike.ny, spike.nx) * (180 / Math.PI) + 90;
            const sw = w * scaleX, sh = h2 * scaleY;
            return (
              <svg key={`spike-${i}`} width={sw} height={sh} style={{
                position: "absolute", pointerEvents: "none", zIndex: 120,
                left: spike.x * scaleX, top: spike.y * scaleY,
                transform: `translate(-50%, -50%) rotate(${angle}deg)`, transformOrigin: "center center",
              }}>
                <polygon points={`${sw / 2},0 0,${sh} ${sw},${sh}`} fill="#fff" />
              </svg>
            );
          })}

          {/* Projectile SVG overlays */}
          {projectilesUI.map(p => renderProjectileVisual(p, scaleX, scaleY))}

          {/* Winner overlay */}
          {winner && (
            <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", background: "rgba(0,0,0,0.95)", padding: 40, borderRadius: 12, textAlign: "center", zIndex: 1000, border: "3px solid gold", boxShadow: "0 0 50px rgba(255,215,0,0.5)" }}>
              <h2 style={{ color: "#4caf50", margin: "0 0 25px", fontSize: 28, letterSpacing: 2 }}>
                {winner.imgSrc === "draw" ? "🤝 DRAW" : "🏆 WINNER"}
              </h2>
              {winner.imgSrc !== "draw" && (
                <>
                  <div style={{ width: 120, height: 120, borderRadius: "50%", overflow: "hidden", margin: "0 auto 20px", border: "4px solid gold" }}>
                    <img src={imgUrl(winner.imgSrc)} alt="winner" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <h3 style={{ margin: "0 0 15px", fontSize: 18, fontWeight: "bold" }}>{winner.name?.replace(/_/g, " ")}</h3>
                </>
              )}
              {winner.imgSrc === "draw" && <p style={{ color: "#aaa", marginBottom: 15 }}>Both bubbles were eliminated!</p>}
              
              {/* 3 Main Action Buttons */}
              <div style={{ display: "flex", gap: 10, flexDirection: "column", marginBottom: 0 }}>
                <button onClick={resetGame} style={{ padding: "12px 20px", background: "#6b44ff", border: "none", color: "#fff", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 14, width: "100%" }}>
                  ▶️ Play Again
                </button>
                <button onClick={() => window.history.back()} style={{ padding: "12px 20px", background: "rgba(100, 150, 255, 0.8)", border: "none", color: "#fff", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 14, width: "100%" }}>
                  ← Back to Teams
                </button>
                <button onClick={() => { window.location.href = "/"; }} style={{ padding: "12px 20px", background: "rgba(255, 100, 100, 0.8)", border: "none", color: "#fff", borderRadius: 8, cursor: "pointer", fontWeight: "bold", fontSize: 14, width: "100%" }}>
                  🔄 Reset Tournament
                </button>
              </div>
            </div>
          )}
        </div>

        {/* VS Panel (220px, BubbleBash leaderboard slot) */}
        <div style={{
          width: 220, height: "95vh", background: "rgba(8,8,8,0.98)",
          borderLeft: "3px solid rgba(100,100,100,0.8)", boxSizing: "border-box",
          overflow: "hidden", display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
        }}>
          {renderBrawlVersusCard()}
        </div>
      </div>

      {/* ═══ RIGHT: Controls Sidebar (320px, BubbleBash style) ═══ */}
      <div style={{ width: 320, minWidth: 280, display: "flex", flexDirection: "column", alignItems: "center", marginTop: 18, position: "relative", zIndex: 41 }}>
        <div style={{ width: "100%", maxWidth: 320, background: "rgba(24,24,24,0.95)", borderRadius: 12, padding: 16, boxSizing: "border-box", maxHeight: "88vh", overflowY: "auto" }}>

          {/* Action buttons */}
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <button onClick={isRunning ? () => setIsRunning(false) : startGame} style={{ flex: 1, padding: "14px 16px", background: isRunning ? "#ff4081" : "#6b44ff", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 15, letterSpacing: 1 }}>
              {isRunning ? "⏸ Pause" : "▶ Play"}
            </button>
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <button onClick={() => window.history.back()} style={{ flex: 1, padding: 10, background: "#6b44ff", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13 }}>↩ Back</button>
            <button onClick={resetGame} style={{ flex: 1, padding: 10, background: "#ff9800", color: "#000", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13 }}>🔄 Reset</button>
          </div>
          <button onClick={() => setShowSettings(!showSettings)} style={{ width: "100%", padding: 10, marginBottom: 12, background: "#4caf50", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
            ⚙️ {showSettings ? "Hide Settings" : "Show Settings"}
          </button>

          {showSettings && (
            <>
              {/* ── CORE GAMEPLAY ── */}
              <div style={{ color: "#6b44ff", fontWeight: 700, fontSize: 12, letterSpacing: 1, marginBottom: 8, marginTop: 4 }}>⚙ CORE GAMEPLAY</div>

              <ControlSection title="Speed" icon="⚡" color="#6b44ff" open={expandedSections.speed} toggle={() => toggleSection('speed')}>
                <label style={{ color: "#ccc", fontSize: 13, display: "block", marginBottom: 6 }}>
                  Multiplier: <span style={{ color: "#6b44ff", fontWeight: 600 }}>{speedMultiplier.toFixed(1)}x</span>
                </label>
                <input type="range" min={0.5} max={30} step={0.1} value={speedMultiplier} onChange={e => setSpeedMultiplier(parseFloat(e.target.value))} style={{ width: "100%", cursor: "pointer" }} />
              </ControlSection>

              <ControlSection title="Spikes" icon="🔺" color="#ff9800" open={expandedSections.spikes} toggle={() => toggleSection('spikes')}
                rightSlot={<ToggleButton on={spikeEnabled} onToggle={() => setSpikeEnabled(s => !s)} label={spikeEnabled ? "ON" : "OFF"} />}>
                {spikeEnabled && (
                  <>
                    <label style={{ color: "#ccc", fontSize: 13, display: "block", marginBottom: 6 }}>Count: <span style={{ color: "#fff", fontWeight: 600 }}>{spikeCount}</span></label>
                    <input type="range" min={1} max={20} step={1} value={spikeCount} onChange={e => setSpikeCount(parseInt(e.target.value))} style={{ width: "100%", cursor: "pointer", marginBottom: 10 }} />
                    <label style={{ color: "#ccc", fontSize: 13, display: "block", marginBottom: 6 }}>Size: <span style={{ color: "#fff", fontWeight: 600 }}>{spikeSize}px</span></label>
                    <input type="range" min={10} max={80} step={1} value={spikeSize} onChange={e => setSpikeSize(parseInt(e.target.value))} style={{ width: "100%", cursor: "pointer" }} />
                  </>
                )}
              </ControlSection>

              <ControlSection title="Rotating Blades" icon="⚔️" color="#ff4444" open={expandedSections.blades} toggle={() => toggleSection('blades')}
                rightSlot={<ToggleButton on={bladeEnabled} onToggle={() => setBladeEnabled(s => !s)} label={bladeEnabled ? "ON" : "OFF"} />}>
                <div style={{ color: "#999", fontSize: 11 }}>Metallic saw blades rotate around each bubble. Deals {bladeDamage} damage on contact.</div>
              </ControlSection>

              {/* ── BALANCE & PHYSICS ── */}
              <div style={{ color: "#ff9800", fontWeight: 700, fontSize: 12, letterSpacing: 1, marginBottom: 8, marginTop: 12 }}>⚡ BALANCE & PHYSICS</div>

              <ControlSection title="Damage & Physics" icon="⚙️" color="#ff5722" open={expandedSections.damage} toggle={() => toggleSection('damage')}>
                <label style={{ color: "#ccc", fontSize: 13, display: "block", marginBottom: 6 }}>Bounce Deviation: <span style={{ color: "#ff5722", fontWeight: 600 }}>{bounceDeviation.toFixed(2)} rad</span></label>
                <input type="range" min={0} max={1} step={0.05} value={bounceDeviation} onChange={e => setBounceDeviation(parseFloat(e.target.value))} style={{ width: "100%", cursor: "pointer", marginBottom: 10 }} />
                <label style={{ color: "#ccc", fontSize: 13, display: "block", marginBottom: 6 }}>Collision Damage: <span style={{ color: "#ff5722", fontWeight: 600 }}>{collisionDamage}</span></label>
                <input type="range" min={0} max={30} step={1} value={collisionDamage} onChange={e => setCollisionDamage(parseInt(e.target.value))} style={{ width: "100%", cursor: "pointer", marginBottom: 10 }} />
                <label style={{ color: "#ccc", fontSize: 13, display: "block", marginBottom: 6 }}>Spike Damage: <span style={{ color: "#ff5722", fontWeight: 600 }}>{spikeDamage}</span></label>
                <input type="range" min={0} max={50} step={1} value={spikeDamage} onChange={e => setSpikeDamage(parseInt(e.target.value))} style={{ width: "100%", cursor: "pointer", marginBottom: 10 }} />
                <label style={{ color: "#ccc", fontSize: 13, display: "block", marginBottom: 6 }}>Blade Damage: <span style={{ color: "#ff5722", fontWeight: 600 }}>{bladeDamage}</span></label>
                <input type="range" min={0} max={50} step={1} value={bladeDamage} onChange={e => setBladeDamage(parseInt(e.target.value))} style={{ width: "100%", cursor: "pointer" }} />
              </ControlSection>

              <ControlSection title="Health Control" icon="💊" color="#64c8ff" open={expandedSections.health} toggle={() => toggleSection('health')}>
                <div style={{ color: "#999", fontSize: 11 }}>Both players start with {STARTING_HEALTH} HP. Health is tracked in real-time on the VS panel.</div>
              </ControlSection>

              {/* ── APPEARANCE ── */}
              <div style={{ color: "#4caf50", fontWeight: 700, fontSize: 12, letterSpacing: 1, marginBottom: 8, marginTop: 12 }}>🎨 APPEARANCE</div>

              <ControlSection title="Powers" icon="⚔" color="#9c27b0" open={expandedSections.powers} toggle={() => toggleSection('powers')}>
                <label style={{ display: "block", marginBottom: 8, fontSize: 12, cursor: "pointer" }}>
                  <input type="checkbox" checked={powersEnabled} onChange={e => setPowersEnabled(e.target.checked)} style={{ marginRight: 6 }} />
                  Enable Powers (Auto-fire)
                </label>
                {powersEnabled && (
                  <div style={{ maxHeight: 200, overflowY: "auto" }}>
                    {Object.entries(SUPER_BUBBLE_TYPES).map(([key, info]) => (
                      <label key={key} style={{ display: "block", marginBottom: 3, fontSize: 11, cursor: "pointer" }}>
                        <input type="checkbox" checked={selectedPowers[key] || false} onChange={e => setSelectedPowers(p => ({ ...p, [key]: e.target.checked }))} style={{ marginRight: 5 }} />
                        {info.name} <span style={{ color: "#888" }}>({info.damage})</span>
                      </label>
                    ))}
                  </div>
                )}
              </ControlSection>

              <ControlSection title="Colors" icon="🎨" color="#4caf50" open={expandedSections.colors} toggle={() => toggleSection('colors')}>
                <label style={{ display: "block", marginBottom: 6, fontSize: 12, color: "#ccc" }}>Page Background:</label>
                <input type="color" value={pageBackgroundColor} onChange={e => setPageBackgroundColor(e.target.value)} style={{ width: "100%", height: 30, borderRadius: 4, cursor: "pointer", marginBottom: 10, border: "none" }} />
                <label style={{ display: "block", marginBottom: 6, fontSize: 12, color: "#ccc" }}>Arena Background:</label>
                <input type="color" value={arenaBackgroundColor} onChange={e => setArenaBackgroundColor(e.target.value)} style={{ width: "100%", height: 30, borderRadius: 4, cursor: "pointer", marginBottom: 10, border: "none" }} />
                <label style={{ display: "block", marginBottom: 6, fontSize: 12, color: "#ccc" }}>Arena Inside:</label>
                <input type="color" value={arenaInsideColor} onChange={e => setArenaInsideColor(e.target.value)} style={{ width: "100%", height: 30, borderRadius: 4, cursor: "pointer", border: "none" }} />
              </ControlSection>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════
   Reusable UI components (BubbleBash style)
   ═══════════════════════════════════════════════════════ */
const ToggleButton: React.FC<{ on: boolean; onToggle: () => void; label: string }> = ({ on, onToggle, label }) => (
  <button onClick={(e) => { e.stopPropagation(); onToggle(); }} style={{
    padding: "6px 10px", borderRadius: 8,
    background: on ? "#6b44ff" : "#333",
    color: "#fff", border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600,
  }}>
    {label}: {on ? "ON" : "OFF"}
  </button>
);

const ControlSection: React.FC<{
  title: string; icon: string; color: string;
  open: boolean; toggle: () => void;
  rightSlot?: React.ReactNode; children: React.ReactNode;
}> = ({ title, icon, color, open, toggle, rightSlot, children }) => (
  <div style={{ background: "rgba(255,255,255,0.05)", borderRadius: 8, marginBottom: 8, border: "1px solid rgba(255,255,255,0.1)", overflow: "hidden" }}>
    <div onClick={toggle} style={{
      padding: 12, cursor: "pointer", display: "flex", alignItems: "center",
      justifyContent: "space-between",
      background: open ? `${color}33` : "transparent", transition: "background 0.2s",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontSize: 18 }}>{icon}</span>
        <span style={{ color: "#fff", fontWeight: 600, fontSize: 14 }}>{title}</span>
        {rightSlot && <div onClick={e => e.stopPropagation()}>{rightSlot}</div>}
      </div>
      <span style={{ color: "#999", fontSize: 12 }}>{open ? "▼" : "▶"}</span>
    </div>
    {open && <div style={{ padding: "0 12px 12px 12px" }}>{children}</div>}
  </div>
);

export default ArenaPage;
