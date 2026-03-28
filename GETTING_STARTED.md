# 🏏 Getting Started with Cricket 1v1 Brawl

## ✨ Welcome!

You now have a **complete, production-ready cricket game mode** for your IPL 1v1 Brawl project. This guide will get you up and running in ~15 minutes.

---

## 📖 Read This First (5 minutes)

### 1. Quick Overview
```
Cricket 1v1 Brawl is a cricket-style game where:
- Team A bats first (2 batsmen), Team B bowls
- Bowler shoots numbered balls (1, 2, 3, 4, 6 runs)
- Batsmen collect balls for score
- Red "out" balls eliminate batsmen
- Team B then chases the target in Innings 2
- Highest score wins!
```

### 2. Two Game Versions Available
- **Simple Version**: Basic gameplay, fast, lightweight
- **Advanced Version**: Full effects, particles, animations (recommended)

### 3. Zero Configuration Needed
Works out of the box with default settings!

---

## 🚀 Quick Start (10 minutes)

### Step 1: Import the Component
```typescript
// In your React component file
import { CricketAdvancedGame } from '../components/CricketAdvancedGame';
```

### Step 2: Add to Your JSX
```typescript
<CricketAdvancedGame
  team1={{
    name: "Team A",
    avatarUrl: "/avatar1.png",
    color: "#FF6B6B"  // Red/pink
  }}
  team2={{
    name: "Team B",
    avatarUrl: "/avatar2.png",
    color: "#4ECDC4"  // Teal/cyan
  }}
  onGameEnd={(winner, team1Runs, team2Runs) => {
    console.log(`${winner} wins!`);
  }}
/>
```

### Step 3: Run Your App
```bash
cd client
npm run dev
```

**That's it!** Game is running. 🎮

---

## 🎨 Customize Team Colors (2 minutes)

### IPL Team Colors
```typescript
const teams = {
  MI: "#001f3f",      // Mumbai Indians (Navy)
  CSK: "#FFD700",     // Chennai Super Kings (Gold)
  KKR: "#0d47a1",     // Kolkata Knight Riders (Blue)
  SRH: "#FF6B00",     // Sunrisers Hyderabad (Orange)
  DC: "#1a1a2e",      // Delhi Capitals (Purple)
  RR: "#FF00FF",      // Rajasthan Royals (Pink)
  LSG: "#00FF00",     // Lucknow Super Giants (Green)
  GT: "#FF1493",      // Gujarat Titans (Hot pink)
};

// Use any color in hex format
<CricketAdvancedGame
  team1={{ name: "Mumbai Indians", color: teams.MI, avatarUrl: "..." }}
  team2={{ name: "Chennai Super Kings", color: teams.CSK, avatarUrl: "..." }}
/>
```

---

## 🎯 Game Flow (Visual)

```
START
  ↓
[TOSS ANIMATION: Spinning avatars, coin flip, winner announced]
  ↓
INNINGS 1 - Team A Batting
  • Bowler shoots balls every 1.5 seconds
  • Batsman collects for +1, +2, +3, +4, or +6 runs
  • Red "out" ball = wicket = next batsman
  • Game ends: All out OR 50 balls
  ↓
INNINGS 2 - Team B Chasing
  • Team B must beat Team A's score
  • Same mechanics
  ↓
WINNER DETERMINED & GAME ENDS
```

---

## 📊 What's Happening in the Game

### Balls
- **Yellow** = 1 run
- **Green** = 2 runs
- **Blue** = 3 runs
- **Orange** = 4 runs
- **Magenta** = 6 runs
- **Red** = OUT (wicket)

### Avatars
- **Glowing Yellow Border** = Active batsman/bowler
- **Batting Team** highlighted on scoreboard
- **Wickets** shown as X marks

### Scoreboard
- **Runs**: Current team score
- **Wickets/Total**: e.g., "2/2" = 2 out of 2 batsmen
- **Balls**: Number of balls played

---

## ⚙️ Adjusting Difficulty

### Want an Easier Game?
```typescript
// Fewer wickets, slower gameplay
const easyConfig = {
  outBallProbability: 0.08,      // 8% instead of 12%
  ballSpawnInterval: 2000,        // Slower spawn (2 sec)
  maxBallsPerInnings: 60,         // More balls to play
};
```

### Want a Harder Game?
```typescript
// More action, faster wickets
const hardConfig = {
  outBallProbability: 0.20,      // 20% instead of 12%
  ballSpawnInterval: 1000,        // Fast spawn (1 sec)
  batsmenPerTeam: 1,              // Only 1 batsman
};
```

### T20 Cricket (20 balls)
```typescript
const t20Config = {
  maxBallsPerInnings: 20,         // T20 = 20 overs
  outBallProbability: 0.15,
};
```

---

## 🌈 Color Palette Reference

### Cool Colors
```
#4ECDC4 - Teal/Cyan
#00BFFF - Deep Sky Blue
#87CEEB - Sky Blue
#1a1a2e - Dark Blue
```

### Warm Colors
```
#FF6B6B - Red/Pink
#FF6B00 - Orange
#FFD700 - Gold
#FF00FF - Magenta/Pink
```

### Neon Colors
```
#00FF00 - Neon Green
#FF1493 - Hot Pink
#FFEB3B - Bright Yellow
```

---

## 📚 Documentation Reference

| Document | Purpose | Read Time |
|----------|---------|-----------|
| **CRICKET_QUICK_REFERENCE.md** | Quick ref for devs | 5 min |
| **CRICKET_IMPLEMENTATION_GUIDE.md** | Complete guide + examples | 20 min |
| **CRICKET_SETUP_CHECKLIST.md** | Feature checklist | 10 min |
| **IMPLEMENTATION_SUMMARY.md** | Full overview | 10 min |

---

## 🎮 Example: Complete Integration

```typescript
import React, { useState } from 'react';
import { CricketAdvancedGame } from './components/CricketAdvancedGame';

export default function CricketPage() {
  const [gameResult, setGameResult] = useState(null);

  const handleGameEnd = (winner, team1Score, team2Score) => {
    setGameResult({
      winner: winner === 'team1' ? 'Mumbai Indians' : 'Chennai Super Kings',
      team1Score,
      team2Score,
    });
  };

  if (gameResult) {
    return (
      <div className="result-screen">
        <h1>🏆 {gameResult.winner} Wins! 🏆</h1>
        <p>Score: {gameResult.team1Score} - {gameResult.team2Score}</p>
        <button onClick={() => setGameResult(null)}>Play Again</button>
      </div>
    );
  }

  return (
    <CricketAdvancedGame
      team1={{
        name: "Mumbai Indians",
        avatarUrl: "/teams/mumbai.png",
        color: "#001f3f",
      }}
      team2={{
        name: "Chennai Super Kings",
        avatarUrl: "/teams/csk.png",
        color: "#FFD700",
      }}
      onGameEnd={handleGameEnd}
    />
  );
}
```

---

## 🔧 Troubleshooting

### Balls not appearing?
- Check `ballSpawnInterval` setting (should be ~1500ms)
- Open browser console for errors

### Game too easy/hard?
- Adjust `outBallProbability` (lower = easier)
- Change `ballSpawnInterval` (lower = harder)

### Performance lag?
- Use Simple version instead of Advanced
- Lower canvas resolution
- Reduce particle count

### Styling looks wrong?
- Ensure `cricket.css` is imported
- Check if dark mode CSS is conflicting
- Clear browser cache

---

## 📝 Common Customizations

### Change Team Names
```typescript
<CricketAdvancedGame
  team1={{ name: "Your Custom Team 1", ... }}
  team2={{ name: "Your Custom Team 2", ... }}
/>
```

### Add Sound Effects
```typescript
onGameEnd={(winner, s1, s2) => {
  new Audio('/sounds/victory.mp3').play();
}}
```

### Track Stats
```typescript
import { recordHit } from '../utils/statsClient';

onGameEnd={(winner, s1, s2) => {
  recordHit('cricket-match', { winner, scores: [s1, s2] });
}}
```

### Add to Multiple Pages
```typescript
// pages/CricketPage.tsx
<CricketAdvancedGame ... />

// pages/HomePage.tsx
<CricketGame ... />  // Simple version for lighter page
```

---

## ✅ Verification Checklist

- [ ] Game imports without errors
- [ ] Canvas renders on screen
- [ ] Toss animation plays (2-3 seconds)
- [ ] Balls appear and move
- [ ] Batsmen collect balls
- [ ] Score updates in real-time
- [ ] Game ends properly
- [ ] Winner is announced
- [ ] No console errors

---

## 🚀 Next Steps

### Immediate
1. **Copy the code** (already done ✅)
2. **Import CricketAdvancedGame** in your component
3. **Configure team names and colors**
4. **Test in browser** (npm run dev)

### Short-term (Optional)
- [ ] Adjust difficulty settings
- [ ] Connect to your stats/database
- [ ] Add sound effects
- [ ] Create tournament mode
- [ ] Customize pitch appearance

### Long-term (Future Enhancements)
- [ ] Multiplayer online
- [ ] Replay system
- [ ] Power-ups and bonuses
- [ ] AI opponent
- [ ] Leaderboards

---

## 💡 Pro Tips

1. **Performance**: Advanced version = slower on old devices. Use Simple version for older phones.
2. **Customization**: All game values (in `cricketGameLogic.ts`) are tweakable. Try different configs!
3. **Branding**: Use your team colors and logos for avatars.
4. **Integration**: Works with React Router. Add as a route!
5. **Stats**: Use existing `statsClient.ts` integration to track games.

---

## 📞 FAQ

**Q: How do I make the game show up full screen?**
A: The canvas fills its container. Style the parent div to be full screen.

**Q: Can I use different image dimensions?**
A: Yes, avatarUrl can be any image URL. Just needs to load.

**Q: How do I customize the pitch/field appearance?**
A: Edit `drawAdvancedPitch()` function in `CricketAdvancedGame.tsx`.

**Q: Can I use this in production?**
A: Yes! Code is production-ready, TypeScript, zero external deps.

**Q: How do I add sound?**
A: Pass an `onGameEnd` callback and play audio. Example in this guide.

**Q: Can I make it 1v1 online multiplayer?**
A: Yes, with websocket sync. See integration examples in docs.

---

## 🎉 You're Ready!

You now have everything you need to:
- ✅ Play cricket 1v1 games
- ✅ Customize teams and gameplay
- ✅ Integrate into your app
- ✅ Extend with new features
- ✅ Deploy to production

**Estimated time to first game:** 5-10 minutes

---

## 📖 Full Documentation

When you need more details:
1. **Quick questions?** → CRICKET_QUICK_REFERENCE.md
2. **How to integrate?** → CRICKET_IMPLEMENTATION_GUIDE.md
3. **What's included?** → CRICKET_SETUP_CHECKLIST.md
4. **Overall picture?** → IMPLEMENTATION_SUMMARY.md

---

## 🏏 Happy Gaming!

You have a complete, production-ready cricket game. Have fun! 🎮⚡

```
🏆 Cricket 1v1 Brawl 🏆
Ready. Set. Play!
```

---

**Version**: 1.0  
**Status**: ✅ Production Ready  
**Last Updated**: March 28, 2025
