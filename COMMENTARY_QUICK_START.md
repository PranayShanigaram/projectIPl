# Commentary Quick Reference

## 1. Import at Top of FootballArena.tsx
```typescript
import { 
  initializeCommentary, 
  logPass, 
  logShot, 
  logGoal, 
  logCard, 
  logPenalty,
  logGoalKick,
  logCorner,
  logThrowIn,
  logShootoutStart,
  logShootoutGoal,
  logShootoutMiss,
  logMatchEnd,
  endCommentary,
  getCurrentMatchId 
} from "../utils/commentaryClient";
```

## 2. Generate Unique Match ID
```typescript
// Near the start of the game engine initialization
const matchId = `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
```

## 3. Initialize Commentary When Match Starts
```typescript
// In handleStartMatch() or when state.started = true
const initMatchCommentary = async () => {
  if (!getCurrentMatchId()) {
    await initializeCommentary(matchId, 
      { name: "Home Team", flag: "🏠" },
      { name: "Away Team", flag: "⚽" }
    );
  }
};

// Call this when match starts
if (state.started && !getCurrentMatchId()) {
  initMatchCommentary();
}
```

## 4. Log Events During Game Tick

### In makeDecision() - When Pass Happens
```typescript
case "pass":
  const target = choosePassTarget(state, holder, allies);
  if (target) {
    preparePass(state, holder, target);
    // Log commentary
    await logPass(holder.name, target.name, holder.team);
  }
  break;
```

### In makeDecision() - When Shot Happens
```typescript
case "shoot":
  prepareShot(state, holder);
  const onTarget = checkIfOnTarget(state, holder); // Implement this check
  await logShot(holder.name, holder.team, onTarget);
  break;
```

### When Goal is Scored (in goal detection logic)
```typescript
if (/* goal condition detected */) {
  // Existing goal logic...
  
  // Log commentary
  const scoreLine = `${state.score.home} - ${state.score.away}`;
  await logGoal(ball.lastTouchPlayer.name, ball.lastTouchPlayer.team, scoreLine);
}
```

### When Card is Issued (in issueCardToHolder)
```typescript
const issueCardToHolder = (card: "yellow" | "red") => {
  const holder = findPlayer(state, state.ball.holder);
  if (holder) {
    holder.cards.push(card);
    
    // Log commentary
    await logCard(holder.name, card);
    
    // Rest of card logic...
  }
};
```

### When Penalty is Awarded
```typescript
// When penalty condition is met
if (penaltyCondition) {
  state.penaltyKick = { 
    from: "home", 
    player: selectedPlayer 
  };
  await logPenalty(selectedPlayer.name, selectedPlayer.team);
}
```

### In startGoalKick()
```typescript
const startGoalKick = (state: GameState, team: TeamSide) => {
  // Existing logic...
  
  // Log commentary
  await logGoalKick(team === "home" ? "Home Team" : "Away Team");
};
```

### When Corner is Awarded
```typescript
if (cornerCondition) {
  // Set up corner...
  await logCorner(team === "home" ? "Home Team" : "Away Team");
}
```

### When Throw-in is Taken
```typescript
if (throwInCondition) {
  // Set up throw-in...
  await logThrowIn(team === "home" ? "Home Team" : "Away Team");
}
```

### When Penalty Shootout Starts
```typescript
if (state.shootoutEnabled && /* match ended 0-0 */) {
  state.shootout = { home: [], away: [] };
  await logShootoutStart();
}
```

### During Shootout - Goal Scored
```typescript
if (shootoutGoalCondition) {
  // Record goal...
  const shootoutScore = `${state.shootout.home.length} - ${state.shootout.away.length}`;
  await logShootoutGoal(playerName, teamName, shootoutScore);
}
```

### During Shootout - Penalty Missed
```typescript
if (shootoutMissCondition) {
  // Record miss...
  const shootoutScore = `${state.shootout.home.length} - ${state.shootout.away.length}`;
  await logShootoutMiss(playerName, teamName, shootoutScore);
}
```

### When Match Ends
```typescript
// In match end detection logic
const endMatch = async (winner: "home" | "away" | "draw", isShootout: boolean) => {
  const scoreLine = `${state.score.home} - ${state.score.away}`;
  await logMatchEnd(winner, scoreLine, isShootout);
  
  // Existing match end logic...
};
```

### When Reset/New Match
```typescript
// In game reset function
const resetGame = async () => {
  // End commentary session
  await endCommentary();
  
  // Clear game state...
};
```

## 5. Verification Checklist

✅ **All imports added**
```typescript
import { initializeCommentary, logPass, ... } from "../utils/commentaryClient";
```

✅ **Match ID created and unique**
```typescript
const matchId = `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
```

✅ **Commentary initialized on game start**
```typescript
if (state.started && !getCurrentMatchId()) {
  await initializeCommentary(matchId, homeTeam, awayTeam);
}
```

✅ **Pass events logged**
```typescript
await logPass(passer.name, receiver.name, passer.team);
```

✅ **Shot events logged**
```typescript
await logShot(player.name, player.team, onTarget);
```

✅ **Goals logged**
```typescript
await logGoal(scorer.name, scorer.team, scoreLine);
```

✅ **Cards logged**
```typescript
await logCard(player.name, cardType);
```

✅ **Penalties logged**
```typescript
await logPenalty(player.name, player.team);
```

✅ **Goal kicks logged**
```typescript
await logGoalKick(teamName);
```

✅ **Corners logged**
```typescript
await logCorner(teamName);
```

✅ **Throw-ins logged**
```typescript
await logThrowIn(teamName);
```

✅ **Shootout events logged**
```typescript
await logShootoutStart();
await logShootoutGoal(player, team, score);
await logShootoutMiss(player, team, score);
```

✅ **Match end logged**
```typescript
await logMatchEnd(winner, scoreLine, isShootout);
```

✅ **Session cleanup on reset**
```typescript
await endCommentary();
```

## 6. Testing Your Integration

1. **Start Server**: `npm start --prefix server`
2. **Start Frontend**: `npm run dev --prefix client`
3. **Play Match**: Start a new match
4. **Check Files**: Look in `client/src/football/commentary/`
5. **Verify Content**: Open the generated `.txt` file
6. **Monitor Console**: Check browser console for commentary API logs

## 7. Troubleshooting

**No files created?**
- Verify backend is running on port 5000
- Check commentary folder: `client/src/football/commentary/`

**Events not logged?**
- Ensure `initializeCommentary()` was called
- Check that the same `matchId` is used
- Look for errors in browser console

**Files exist but empty?**
- Verify commentary events are being called
- Check for network errors in Network tab
- Ensure game events are actually triggering

## 8. Performance Notes

- All API calls are non-blocking (async)
- Safe to call during game loop
- No performance impact on 32ms frame timing
- File writes happen asynchronously on server
- Multiple matches can run simultaneously
