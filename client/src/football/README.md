# Football Arena Module

## 📁 Folder Structure

```
football/
├── data/
│   ├── worldcup2026.ts         # 10 World Cup 2026 teams with 11 players each
│   └── [future: tournaments, leagues, more teams]
│
├── types/
│   └── football.ts              # All TypeScript interfaces and constants
│
├── utils/
│   ├── footballUtils.ts         # Helper functions (pitch geometry, player stats, etc.)
│   └── statsClient.ts           # Match stats tracking and recording
│
├── components/
│   ├── PitchRenderer.tsx        # Canvas-based football pitch
│   ├── PlayerAvatar.tsx         # Player bubble/avatar UI
│   ├── HUDPanel.tsx             # Live match statistics panel
│   └── [future: goal animation, celebration effects]
│
├── pages/
│   ├── FootballPage.tsx         # Main entry point (team select → squad → formation → match)
│   └── FootballPage.css         # Page styling
│
├── styles/
│   └── [future: shared component styles]
│
└── index.ts                      # Module exports

```

## 🎯 Current Implementation Status

### ✅ COMPLETED
- **Types System** (`types/football.ts`)
  - 15+ interfaces for game state, players, teams, match data
  - Formation templates (4-3-3, 4-2-3-1, etc.)
  - Game phase types
  - Pitch geometry constants

- **World Cup 2026 Data** (`data/worldcup2026.ts`)
  - 10 major teams: Argentina, France, Brazil, Germany, Spain, Portugal, England, Mexico, Netherlands, USA
  - 11 players per team (realistic stats based on 2024/2025 rankings)
  - Positions: GK (1), DEF (4), MID (3), FWD (3)
  - Stats: pace, shooting, passing, defense, strength, stamina (0-100 scale)

- **Utility Functions** (`utils/footballUtils.ts`)
  - Player abilities & stats calculators
  - Shot power/accuracy calculation
  - Possession logic
  - Pitch geometry & boundary checking
  - Formation positioning
  - Match phase tracking
  - Performance rating system

- **Stats Tracking** (`utils/statsClient.ts`)
  - Match recording (goals, assists, shots, passes, tackles, fouls)
  - Team statistics (wins/losses/draws)
  - Leaderboard generation
  - LocalStorage persistence

- **Team Selection UI** (`pages/FootballPage.tsx`)
  - Phase 1: Select home & away teams
  - Phase 2: Select 11 players from team
  - Phase 3: Choose formation
  - Phase 4: Ready for match (to be implemented)

- **Styling** (`pages/FootballPage.css`)
  - Responsive grid layouts
  - Dark theme with green accent (#00d084)
  - Animations (slide, fade, hover effects)
  - Mobile-friendly design

### 🚀 NEXT STEPS

1. **Pitch Renderer Component** (High Priority)
   - Canvas-based football pitch visualization
   - Goal zones, penalty box, center line
   - Animated grass texture (wave effect)
   - Real-time player positions

2. **Player Avatar UI** (High Priority)
   - Jersey number display
   - Stamina ring (outer circle)
   - Position icon overlay
   - Dynamic player states (sprinting, defending, idle)

3. **Possession & Ball Physics** (High Priority)
   - Possession bubble spawning system
   - Physics collision detection (reuse from cricket arena)
   - Ball movement trajectory
   - Possession tracking

4. **Shooting Mini-Game** (Medium Priority)
   - Possession → Shot unlock mechanism
   - Power bar visualization
   - Accuracy targeting
   - GK save animation

5. **Goalkeeper Save Mechanic** (Medium Priority)
   - GK zone detection
   - Reaction time calculation
   - Save vs Goal determination
   - Animation feedback

6. **Live Match HUD** (Medium Priority)
   - Real-time scoreboard
   - Possession percentage
   - Shots on target
   - Pass accuracy
   - Top scorer highlight
   - Next substitution preview

7. **Goal Celebration Animation** (Lower Priority)
   - Confetti effects
   - Team celebration animation
   - Stadium crowd audio
   - Replay auto-generation

8. **Penalty Shootout Mode** (Viral Feature - Low Priority but High Impact)
   - Quick 15-30 second mini-game
   - Perfect for sharing on TikTok/Reels
   - Can be prototyped independently

## 📊 Data Statistics

### Team Overall Ratings (2026):
- France: 88 ⭐ (Highest attack: 93)
- Argentina: 87 ⭐
- Brazil: 86 ⭐
- Germany: 86 ⭐
- Spain: 85 ⭐
- Portugal: 85 ⭐
- England: 85 ⭐
- Netherlands: 84 ⭐
- Mexico: 82 ⭐
- USA: 82 ⭐

### Top Players by Overall:
1. Mbappé (France, FWD): 94 ⭐
2. Messi (Argentina, FWD): 92 ⭐
3. Cristiano Ronaldo (Portugal, FWD): 88 ⭐
4. Kane (England, FWD): 88 ⭐
5. Neymar (Brazil, FWD): 91 ⭐

## 🔧 How to Use

### Import Football Component
```typescript
import { FootballPage } from "../football";

// In your main App router:
<Route path="/football" element={<FootballPage />} />
```

### Access Team Data
```typescript
import { WORLD_CUP_2026_TEAMS, getTeamById } from "../football";

const france = getTeamById("FRA");
const messi = france.players.find(p => p.name === "Messi");
```

### Use Utility Functions
```typescript
import { getShotPower, getShotAccuracy, getPlayerSpeed } from "../football";

const power = getShotPower(messi); // Returns shooting-based power
const accuracy = getShotAccuracy(messi); // Returns accuracy percentage
const speed = getPlayerSpeed(messi); // Returns base speed
```

### Track Match Stats
```typescript
import statsClient, { recordGoal, recordShot } from "../football";

statsClient.startMatch("match-001", "Argentina", "France");
recordGoal("messi", "Messi", "home");
recordShot("mbappe", true); // true = on target
statsClient.endMatch(3, 1, "Argentina", "France", 5400000); // 90 minutes
```

## 🎨 Design Philosophy

- **Reusable from Cricket Arena**: Physics engine, canvas rendering, state management
- **Football-Specific**: Player positions, formations, pitch geometry, goals instead of wickets
- **Performance**: Efficient collision detection, minimal re-renders
- **Mobile-First**: Vertical video format for Reels/TikTok, touch-friendly controls
- **Viral-Ready**: Auto-generated highlight reels, leaderboards, challenge sharing

## 📱 Mobile Optimization

- Responsive grid layouts
- Touch-friendly buttons and cards
- Vertical video support (9:16)
- Optimized canvas rendering
- Reduced animation on low-end devices (prefers-reduced-motion)

## 🔗 Dependencies

- React 18+
- React Router
- CSS3 (Grid, Flexbox, Gradients, Animations)
- Canvas API (for pitch rendering - upcoming)

No external dependencies required for core logic. Reuses patterns from cricket arena.

## 📈 Scalability

To add more teams:
1. Add players array to `WORLD_CUP_2026_TEAMS` in `data/worldcup2026.ts`
2. Include 11 players with stats and positions
3. Specify team colors and overall ratings
4. Component will automatically support new teams

To add tournaments:
1. Create `data/tournaments.ts`
2. Define group stages and knockout rounds
3. Implement tournament bracket visualization
4. Connect to stats client for standings tracking
