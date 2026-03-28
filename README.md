# IPL Project - 1v1 Bubble Brawl Game + Cricket Mode

> **Extracted from BubbleBash** - A complete 1v1 bubble battle game with physics, collisions, spikes, blades, and power-ups.
> 
> **NEW**: Cricket 1v1 Brawl mode with toss animation, innings mechanics, and advanced 3D effects!

This is a standalone extraction of the **1v1 brawl logic** from the original BubbleBash project, now enhanced with a complete **Cricket game mode**. It contains:
- All original bubble battle mechanics
- NEW: Complete cricket gameplay with physics-based ball interactions
- Particle effects, animations, and visual effects
- Production-ready code with TypeScript

## 📁 Project Structure

```
iplproject/
├── client/                 # React + TypeScript frontend
│   ├── src/
│   │   ├── pages/         # Game pages (Arena, Menu, Login, Cricket)
│   │   ├── components/    # React components (includes Cricket)
│   │   ├── utils/         # Utilities + Cricket game logic
│   │   ├── styles/        # Styling (includes cricket.css)
│   │   ├── types/         # Type definitions
│   │   ├── workers/       # Web Workers (physics, image processing)
│   │   ├── App.tsx        # Main app router
│   │   └── main.tsx       # Entry point
│   ├── index.html         # HTML template
│   ├── vite.config.ts     # Vite configuration
│   ├── tsconfig.json      # TypeScript config
│   └── package.json       # Dependencies
│
├── server/                 # Express.js backend
│   ├── index.js           # Server & API endpoints
│   ├── solo_brawls/       # 1v1 bubble images
│   ├── images/            # Additional images
│   └── package.json       # Server dependencies
│
├── CRICKET_IMPLEMENTATION_GUIDE.md  # Complete cricket guide
├── CRICKET_SETUP_CHECKLIST.md       # Implementation checklist  
├── CRICKET_QUICK_REFERENCE.md       # Developer quick ref
└── README.md              # This file
```

### Cricket Game Files
```
client/src/
├── utils/
│   ├── cricketGameLogic.ts       # Core game state and mechanics
│   └── cricketEffects.ts         # Particles, animations, effects
├── components/
│   ├── CricketGame.tsx           # Simple version (lightweight)
│   └── CricketAdvancedGame.tsx   # Advanced version (full effects)
└── styles/
    └── cricket.css               # Cricket styling
```

## 🎮 Features (1v1 + Cricket Mode)

### Bubble Battle Features
- **Two players** in a battle arena
- **Bubble physics**: Collision detection, velocity, bouncing
- **Health system**: Take damage from collisions, spikes, blades, and projectiles
- **Arena shapes**: Rectangle, circle, hexagon, pentagon, diamond, hourglass, cross, spiral, funnel, wave
- **Spikes**: Damaging obstacles on arena edges (can be auto-enabled)
- **Rotating Blades**: Deal damage to opposing bubbles
- **Power-ups System**: 100+ special powers and projectiles
- **Speed & damage controls**: Fully customizable gameplay

### 🏏 Cricket 1v1 Brawl (NEW!)
- **Toss Animation**: Coin flip with spinning avatars
- **Innings Mechanics**: Two-inning format with batting and bowling
- **Dynamic Scoring**: Numbered balls (1, 2, 3, 4, 6 runs)
- **Wicket System**: Special "out" balls eliminate batsmen
- **Target Chasing**: Second innings must beat first team's score
- **Advanced Effects**: Particle bursts, floating text, screen shake, glows
- **Live Leaderboard**: Real-time score tracking
- **Two Game Versions**:
  - Simple version for lightweight gameplay
  - Advanced version with full 3D effects and animations
- **Fully Customizable**: Team colors, ball spawn rates, difficulty levels

## ⚡ Quick Start

### Prerequisites
- Node.js 16+ and npm

### Installation
```bash
# Install client dependencies
cd iplproject/client
npm install

# Install server dependencies
cd ../server
npm install
```

### Development

#### Terminal 1: Start server
```bash
cd server
node index.js
# Server runs on http://localhost:5000
```

#### Terminal 2: Start dev client
```bash
cd client
npm run dev
# Client runs on http://localhost:5173
```

Open http://localhost:5173 in your browser and start playing!

### Quick Integration: Add Cricket Game
```typescript
import { CricketAdvancedGame } from './components/CricketAdvancedGame';

<CricketAdvancedGame
  team1={{ name: "Team 1", color: "#FF6B6B", avatarUrl: "/avatar1.png" }}
  team2={{ name: "Team 2", color: "#4ECDC4", avatarUrl: "/avatar2.png" }}
  onGameEnd={(winner, team1Runs, team2Runs) => {
    console.log(`${winner} wins with scores ${team1Runs}-${team2Runs}!`);
  }}
/>
```

**That's it!** No configuration needed - works out of the box.

### Production Build
```bash
cd client
npm run build
npm run preview
```

## 🔧 Configuration Files

### Client Configuration
- `vite.config.ts` - Vite build tool configuration
- `tsconfig.json` - TypeScript compiler settings
- `tailwind.config.js` - Tailwind CSS (if needed)
- `postcss.config.js` - PostCSS configuration

### Server Configuration
The server runs on `http://localhost:5000` and provides:
- `/api/brawl1v1imgs` - GET list of 1v1 images
- `/api/brawlimgs/:name` - GET specific image
- `/api/stats/event` - POST game statistics
- `/api/stats/testmode` - GET test mode status

##🎯 Game Logic Breakdown

### Physics & Collisions
- `ArenaPage.tsx` - Main game loop with all physics calculations
- Uses typed arrays (Float32Array, Int32Array) for performance
- Collision detection: bubble-bubble, bubble-spike, bubble-blade
- Boundary checking for different arena shapes
- Velocity normalization to maintain consistent speed

### Visual Rendering
- Canvas rendering for high performance
- Image caching and bitmap decoding with Web Workers
- Health bars for each bubble
- Blade visualization with rotation
- Muzzle flashes and hit effects

### Game States
- Arena type selection (only 1v1 available)
- Game running/paused states
- Winner detection and display
- Animation overlays (spikes, blades, powers)

## 📊 Arena Shapes Support

All 10 arena shapes are available for 1v1:
1. **Rectangle** - Classic rectangular arena
2. **Circle** - Round arena with curved walls
3. **Hexagon** - Six-sided polygon
4. **Pentagon** - Five-sided polygon
5. **Diamond** - Rotated square
6. **Hourglass** - Narrow middle section
7. **Cross** - Plus-shaped arena
8. **Spiral** - Rounded rectangle
9. **Funnel** - Wide top, narrow bottom
10. **Wave** - Wavy boundaries

## 🎨 Customization

### Power-ups Available
100+ powers including:
- Classic weapons (Missile, Bomb, Rocket, Laser, etc.)
- Anime powers (Kamehameha, Rasengan, Chidori, etc.)
- Marvel universe powers (Repulsor Blast, Mjolnir Strike, etc.)
- DC universe powers (Heat Vision, Freeze Ray, etc.)
- Dragon Ball, Naruto, One Piece, Bleach powers and more!

### Damage Configuration
Each arena type (though only 1v1 here) has customizable:
- Bubble collision damage
- Spike damage
- Blade damage
- Per-power damage values
- Bounce deviation

### Visual Settings
- Page background color
- Canvas background color
- Arena inside color
- Speed multiplier (0.5x to 3.0x)
- Bubble size multiplier

## 🚀 Performance Features

- **Web Workers** for physics and image processing
- **Typed Arrays** for memory-efficient data storage
- **Canvas rendering** instead of DOM elements
- **Bitmap caching** for faster image rendering
- **Object pooling** for projectiles and effects
- **O(1) bubble removal** using index mapping (no array splice)
- **Optimized collision detection** with sampling and spatial partitioning

## 🏏 Cricket Game Documentation

### Getting Started with Cricket
- **[CRICKET_QUICK_REFERENCE.md](./CRICKET_QUICK_REFERENCE.md)** - Quick reference for developers (5 min read)
- **[CRICKET_IMPLEMENTATION_GUIDE.md](./CRICKET_IMPLEMENTATION_GUIDE.md)** - Complete guide with examples (20 min read)
- **[CRICKET_SETUP_CHECKLIST.md](./CRICKET_SETUP_CHECKLIST.md)** - Full feature checklist and notes (10 min read)

### Cricket Features
- ✅ Production-ready game logic and mechanics
- ✅ Two game versions (simple & advanced with effects)
- ✅ Particle effects (sparks, numbers, smoke, shine, wickets)
- ✅ Animations (toss spin, screen shake, ball trails, glows)
- ✅ Configurable difficulty levels (easy/medium/hard)
- ✅ Real-time score tracking and leaderboard
- ✅ TypeScript with full type safety
- ✅ ~3,200 lines of production code
- ✅ Zero external dependencies (uses React, that's it)

### Cricket Game Architecture
```typescript
// Import simple or advanced version
import { CricketGame } from './components/CricketGame';
import { CricketAdvancedGame } from './components/CricketAdvancedGame';

// Configure and play
<CricketAdvancedGame
  team1={{ name, color, avatarUrl }}
  team2={{ name, color, avatarUrl }}
  onGameEnd={(winner, runs1, runs2) => {}}
/>
```

## 📝 Notes on Project

This IPL Project includes:
- ✅ Original 1v1 bubble brawl mode
- ✅ New cricket 1v1 mode with advanced effects
- ✅ Full physics and collision system
- ✅ 100+ power-ups for bubble battles
- ✅ 10 arena shapes for customization
- ✅ Production-ready code

Original BubbleBash contained multiple game modes. This extraction focuses on 1v1 brawl logic plus the new Cricket mode.

## 🔌 API Endpoints

### Images
- `GET /api/brawl1v1imgs` → Returns array of 1v1 image names
- `GET /api/brawlimgs/:name` → Returns image file

### Statistics
- `POST /api/stats/event` → Record player hits/kills
- `GET /api/stats/testmode` → Returns test mode status

## 📦 Dependencies

### Client
- React 19
- React Router 7
- TypeScript 5.8
- Vite 7
- Tailwind CSS 3
- PostCSS & Autoprefixer

### Server
- Express 5
- CORS
- Node.js 16+

## 🎓 Learning Resources

This codebase demonstrates:
- React hooks and state management
- TypeScript for type safety
- Canvas rendering and animation loops
- Web Workers for parallel processing
- Physics simulations and collision detection
- Custom arena shape generation
- High-performance data structures

## 📄 License

Extracted from BubbleBash - Please refer to original project for license information.

## 🐛 Troubleshooting

### Server won't start
- Make sure port 5000 is available
- Check that images folder exists and contains images
- Verify Node.js is installed: `node --version`

### Images not loading
- Check server is running on http://localhost:5000
- Verify image files exist in `server/solo_brawls/`
- Check browser console for CORS errors

### Game physics acting weird
- Ensure speed multiplier is between 0.5 and 3.0
- Check bounce deviation isn't set too high (max 0.5 radians)
- Verify damage values aren't too extreme

## 🎉 Have Fun!

Enjoy your 1v1 bubble battles! Customize the game to make it your own with different arena shapes, power configurations, and damage settings.
