# IPL Project - 1v1 Bubble Brawl Game

**📍 Location**: `e:\arenabrawl\iplproject`

This is a complete standalone extraction of the **1v1 brawl game logic** from BubbleBash. It contains all mechanics for head-to-head bubble battles.

## ✅ What's Included

### Game Mechanics
- ✅ Two-player 1v1 battles
- ✅ Bubble physics with collision detection
- ✅ Health system with damage tracking
- ✅ 10 arena shapes (rectangle, circle, hexagon, pentagon, diamond, hourglass, cross, spiral, funnel, wave)
- ✅ Spikes (damaging obstacles, can be auto-enabled)
- ✅ Rotating blades (can be auto-enabled with duration control)
- ✅ 100+ power-up system (random or pre-assigned)
- ✅ Projectile system with multiple power types
- ✅ Speed multiplier and bounce deviation controls
- ✅ Customizable damage for collisions, spikes, blades, and powers
- ✅ Size multiplier for bubbles
- ✅ Color theming (background colors)

### Technical Features
- ✅ React 19 + TypeScript frontend
- ✅ Canvas rendering for high performance
- ✅ Web Workers for physics and image processing
- ✅ Typed arrays for memory efficiency
- ✅ Image caching with bitmap decoding
- ✅ Stats tracking and server API
- ✅ Express.js backend with API endpoints

### File Structure
```
iplproject/
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── ArenaPage.tsx               (13K lines - MAIN GAME LOGIC)
│   │   │   ├── MenuPage.tsx
│   │   │   └── LoginPage.tsx
│   │   ├── components/
│   │   ├── utils/
│   │   │   ├── helpers.ts
│   │   │   ├── arenaShapes.ts
│   │   │   └── statsClient.ts
│   │   ├── types/
│   │   │   └── bubble.ts
│   │   ├── workers/
│   │   │   ├── physicsWorker.js
│   │   │   ├── imageDecoderWorker.js
│   │   │   └── imageMaskWorker.js
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── App.css
│   │   └── index.css
│   ├── vite.config.ts
│   ├── tsconfig.json
│   └── package.json
├── server/
│   ├── index.js                          (EXPRESS API)
│   ├── solo_brawls/                      (1V1 IMAGES)
│   └── package.json
├── package.json                          (ROOT)
├── README.md                             (DOCUMENTATION)
└── STRUCTURE.md                          (THIS FILE)
```

## ❌ What's NOT Included (Removed for 1v1 Only)

- ❌ Boss arena (superbubble mechanics)
- ❌ 1vMany brawl mode (team battles)
- ❌ Normal arena (free-for-all)
- ❌ Leaderboard HTML pages
- ❌ Puppeteer/follower downloading
- ❌ Image mask caching optimization

## 🎯 Key Files for 1v1 Logic

| File | Purpose |
|------|---------|
| `client/src/pages/ArenaPage.tsx` | **CORE GAME** - All 1v1 physics, collisions, rendering, game loop (12,934 lines) |
| `server/index.js` | API endpoints for 1v1 images and stats |
| `client/src/utils/helpers.ts` | Collision detection helpers |
| `client/src/workers/physicsWorker.js` | Physics calculations (optional) |

## 🚀 Quick Start

```bash
# In terminal 1
cd iplproject/server
npm install
node index.js

# In terminal 2
cd iplproject/client
npm install
npm run dev
```

Then open http://localhost:5173

## 🎮 Game Controls

- **Start Game**: Select 1v1 mode
- **Select Arena Shape**: Choose from 10 shapes
- **Configure Settings**: 
  - Speed multiplier
  - Spike settings (count, size, auto-enable delay)
  - Blade settings (auto-enable delay)
  - Power-up configuration
  - Damage values
  - Color themes
- **Play**: Watch the battle unfold or customize mid-game
- **Reset**: Start a new 1v1 battle

## 📊 Full Logic in ArenaPage.tsx

The massive `ArenaPage.tsx` file (13K lines) contains:

### State Management
- Bubble arrays (position, velocity, radius, health)
- Arena configuration (shape, colors, size)
- Game state (running, winner, etc.)
- Feature toggles (spikes, blades, powers)
- UI state (controls panel, animations)

### Game Loop (Main Simulation)
1. **Physics Update**: Move bubbles, apply forces
2. **Collision Detection**: Bubble-bubble, bubble-spike, bubble-blade, bubble-projectile
3. **Damage Application**: Health reduction from collisions
4. **Spike Logic**: Detect and apply spike damage, velocity bounces
5. **Blade Logic**: Blade rotation, damage to other bubbles, auto-enable delays
6. **Power System**: Pickup spawning, projectile firing, damage per power type
7. **Death Processing**: Remove dead bubbles, attribution (last damager)
8. **Winner Detection**: Check if game is over
9. **Canvas Rendering**: Draw all bubbles, effects, health bars

### Arena Shapes Support
All 10 shapes have:
- Custom boundary vertices
- Point-in-polygon detection
- Distance-to-segment calculations
- Random spawn position generation
- Spike position generation along edges
- CSS clip-path or borderRadius styling

### Configuration Options (All Customizable)
```
Speed Multiplier: 0.5x to 3.0x
Damage Values:
  - Collision: 0-50 HP
  - Spikes: 0-50 HP
  - Blades: 0-50 HP
  - Per Power: 0-15 HP
Spike Settings:
  - Count: 0-50
  - Size: 10-100px
  - Auto-enable delay: 0-60s
Blade Settings:
  - Auto-enable delay: 0-60s
  - Duration: forever or 0-60s
Power Settings:
  - 100+ different powers
  - Random or pre-assigned mode
  - Firing mode: auto/manual
Colors: Dark theme with customizable RGB values
```

## 🔧 Architecture Highlights

### Performance Optimizations
- **Typed Arrays**: Float32Array for float data (position, velocity), Int32Array for IDs
- **Object Pooling**: Reuse projectiles, effects to avoid GC pressure
- **Web Workers**: Parallel physics and image processing
- **Canvas Rendering**: Direct pixel drawing, no DOM elements per bubble
- **Bitmap Caching**: Pre-rendered images with circular masking
- **O(1) Removal**: Index-based removal without array splice

### Collision Detection
- **Full O(n²)**: Check all pairs for 1v1 (only 2 bubbles normally, or more if testing)
- **Spatial Optimization**: Cache collision cooldowns to avoid repeated damage
- **Shape-Aware**: Different boundary checking for each arena shape

### Image System
- **Lazy Loading**: Load images only when visible (radius > IMAGE_SHOW_RADIUS)
- **Multiple Caching Layers**: HTMLImageElement → ImageBitmap → masked circular versions
- **Worker-Based Decoding**: Async image processing with fallbacks
- **LRU Eviction**: Keep memory usage under control with masked bitmap LRU

## 📝 Code Organization

### Component Level (React)
- ArenaPage is a **single monolithic component** (not ideal architecture, but intentional)
- Uses refs for game-loop communication
- useState for UI snapshot updates (renders happen at ~150ms intervals)

### Data Structures
```typescript
// Bubble state (parallel arrays for cache efficiency)
idList: Int32Array           // bubble IDs
x, y: Float32Array           // positions
vx, vy: Float32Array         // velocities
r, rTarget: Float32Array     // current & target radius
health: Float32Array         // HP
imgIndex: Int32Array         // image reference

// Projectiles (dynamic array)
projectiles: Projectile[]    // {id, x, y, vx, vy, type, fromId}

// Powers
bubblePowers: Map<id, {type, expiresAt, lastShot}>
powerPickups: PowerPickup[]  // {id, x, y, type, createdAt, expiresAt}

// Damage tracking (for cooldowns)
damageCooldown: Record<id, timestamp>
dyingBubbles: Record<id, timestamp>
deathQueue: id[]             // batch removal queue
```

### Game Constants
```typescript
ARENA_TYPES = { NORMAL, BOSS, BRAWL }
ARENA_SHAPES = { RECTANGLE, CIRCLE, ... }
SUPER_BUBBLE_TYPES = { 100+ power definitions }
```

## 🎓 Learning Path

If you want to understand the 1v1 logic:

1. **Start**: Look at `client/src/pages/ArenaPage.tsx` function signature
2. **Setup**: Check `useEffect` hooks that load images and initialize
3. **Game Loop**: Find `requestAnimationFrame(loop)` - this is the main simulation
4. **Physics**: Look for `MAX_MOVE_STEP` and movement code
5. **Collisions**: Search for `separatePair` and `bouncePairVel`
6. **Damage**: Find `recordCollisionHit` and spike/blade logic
7. **Rendering**: Check canvas drawing loop
8. **UI**: See how `uiBubblesSnapshot` updates

## 🐛 Debugging Tips

### Console Logs Available
- Game start/stop messages
- Spike auto-enable triggers
- Blade auto-enable triggers
- Power system pickups
- Bubble deactivations

### Performance Monitoring
- Check death processing delay (DEATH_DELAY_MS adjusted by bubble count)
- Monitor projectile count (shown in muzzle flashes)
- Watch health bar width (scales with bubble count for visibility)

### Testing Features
- Speed multiplier affects all velocities
- Damage values can be set to 0 to disable collisions
- Spike count can be 0 to disable spikes
- Powers can have 100% accuracy (damage >= target health)

## 📚 Related Files Structure

```
Bubblebash (Original - what we extracted from):
├── Normal Arena
├── Boss Arena  
└── Brawl Arena
    ├── 1v1 ✅ EXTRACTED TO IPLPROJECT
    └── 1vMany

iplproject (1v1 Only):
└── Brawl Arena - 1v1 Mode ONLY ✅
```

---

**🎉 This extraction captures ALL 1v1 brawl logic in one place!**
