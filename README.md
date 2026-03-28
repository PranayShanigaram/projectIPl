# IPL Project - 1v1 Bubble Brawl Game

> **Extracted from BubbleBash** - A complete 1v1 bubble battle game with physics, collisions, spikes, blades, and power-ups.

This is a standalone extraction of the **1v1 brawl logic only** from the original BubbleBash project. It contains all the game mechanics for head-to-head bubble battles without any other game modes.

## 📁 Project Structure

```
iplproject/
├── client/                 # React + TypeScript frontend
│   ├── src/
│   │   ├── pages/         # Game pages (Arena, Menu, Login)
│   │   ├── components/    # React components
│   │   ├── utils/         # Utilities (helpers, shapes, stats)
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
└── README.md              # This file
```

## 🎮 Features (1v1 Only)

### Core Game Mechanics
- **Two players** in a battle arena
- **Bubble physics**: Collision detection, velocity, bouncing
- **Health system**: Take damage from collisions, spikes, blades, and projectiles
- **Arena shapes**: Rectangle, circle, hexagon, pentagon, diamond, hourglass, cross, spiral, funnel, wave

### Special Features
- **Spikes**: Damaging obstacles on arena edges (can be auto-enabled)
- **Rotating Blades**: Deal damage to opposing bubbles (can be auto-enabled)
- **Power-ups System**: Players can pick up or be assigned special powers
- **Projectiles**: Fire attacks from selected powers
- **Speed multiplier**: Adjust bubble movement speed
- **Damage controls**: Customize collision, spike, blade, and power damages
- **Size multiplier**: Scale bubble sizes
- **Color themes**: Customize arena colors

### Game Stats
- Tracks hits and kills automatically
- Stats sent to server for leaderboards
- Test mode support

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

## 📝 Notes on Extraction

This is the **1v1 brawl mode ONLY**. The following have been removed or simplified:
- ✅ Kept: All 1v1 game mechanics, physics, collisions, powers
- ❌ Removed: Boss arena (superbubble)
- ❌ Removed: 1vMany brawl mode (team battles)
- ❌ Removed: Normal arena (free-for-all with many bubbles)
- ✅ Simplified: Server now only handles 1v1 image APIs

Original BubbleBash contained multiple game modes. This extraction focuses exclusively on the 1v1 brawl logic.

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
