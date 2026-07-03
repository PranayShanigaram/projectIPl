# Football Match Commentary Integration Guide

## Overview

The commentary system generates real-time match narration that's synchronized with gameplay events. The system consists of:

1. **Backend Commentary Generator** (`server/commentaryGenerator.js`) - Generates contextual match commentary
2. **Backend API Endpoints** (`server/index.js`) - Handles commentary initialization and event logging
3. **Frontend Commentary Client** (`client/src/utils/commentaryClient.ts`) - Provides easy-to-use functions for frontend integration
4. **Commentary Output** (`client/src/football/commentary/`) - Storage folder for match commentary text files

## Quick Start

### 1. Initialize Commentary When Match Starts

In `FootballArena.tsx`, when the match starts (in `handleStartMatch()` or similar):

```typescript
import { initializeCommentary, getCurrentMatchId } from "../utils/commentaryClient";

const initializeMatchCommentary = async () => {
  const matchId = `match_${Date.now()}`; // Create unique match ID
  
  const result = await initializeCommentary(matchId, 
    { name: "Home Team", flag: "🏠" },
    { name: "Away Team", flag: "⚽" }
  );
  
  if (result.ok) {
    console.log("Commentary initialized at:", result.filePath);
  } else {
    console.error("Failed to initialize commentary:", result.error);
  }
};
```

### 2. Log Events During Gameplay

Call the appropriate logging function when events occur in your game loop:

#### When a Pass Occurs

```typescript
import { logPass } from "../utils/commentaryClient";

// In makeDecision() or when pass is executed:
if (decision === "pass") {
  const target = /* find pass target */;
  await logPass(player.name, target.name, player.team);
}
```

#### When a Shot Occurs

```typescript
import { logShot } from "../utils/commentaryClient";

// When player shoots:
const onTarget = /* check if shot is on target */;
await logShot(player.name, player.team, onTarget);
```

#### When a Goal Happens

```typescript
import { logGoal } from "../utils/commentaryClient";

// In your goal detection logic:
const scoreLine = `${homeTeamScore} - ${awayTeamScore}`;
await logGoal(goalScorer.name, goalScorer.team, scoreLine);
```

#### When a Card is Issued

```typescript
import { logCard } from "../utils/commentaryClient";

// When issuing yellow/red card:
await logCard(player.name, cardType); // cardType: "yellow" | "red"
```

#### When Penalty is Awarded

```typescript
import { logPenalty } from "../utils/commentaryClient";

// When penalty kick is awarded:
await logPenalty(penaltyTaker.name, penaltyTeam);
```

#### When Goal Kick Occurs

```typescript
import { logGoalKick } from "../utils/commentaryClient";

// In startGoalKick():
await logGoalKick(team);
```

#### When Corner is Awarded

```typescript
import { logCorner } from "../utils/commentaryClient";

// When corner is awarded:
await logCorner(team);
```

#### When Shootout Starts

```typescript
import { logShootoutStart } from "../utils/commentaryClient";

// At start of penalty shootout:
await logShootoutStart();
```

#### During Shootout - Goal

```typescript
import { logShootoutGoal } from "../utils/commentaryClient";

// When penalty is scored in shootout:
const shootoutScore = `${homeTeamPenalties} - ${awayTeamPenalties}`;
await logShootoutGoal(playerName, teamName, shootoutScore);
```

#### During Shootout - Miss

```typescript
import { logShootoutMiss } from "../utils/commentaryClient";

// When penalty is missed/saved in shootout:
const shootoutScore = `${homeTeamPenalties} - ${awayTeamPenalties}`;
await logShootoutMiss(playerName, teamName, shootoutScore);
```

#### When Match Ends

```typescript
import { logMatchEnd } from "../utils/commentaryClient";

// At end of match:
const scoreLine = `${homeTeamScore} - ${awayTeamScore}`;
const winner = homeTeamScore > awayTeamScore ? "home" : 
               awayTeamScore > homeTeamScore ? "away" : "draw";
const isShootout = state.shootoutWinner !== null; // If match ended via shootout
await logMatchEnd(winner, scoreLine, isShootout);
```

## API Endpoints Reference

### Initialize Commentary Session
```
POST /api/football/commentary/init
Body: {
  matchId: string,
  homeTeam: { name: string, flag: string },
  awayTeam: { name: string, flag: string }
}
Response: { ok: boolean, matchId: string, filePath: string }
```

### Log Event
```
POST /api/football/commentary/event
Body: {
  matchId: string,
  eventType: string, // "pass", "shot", "goal", "penalty", etc.
  playerName?: string,
  receiverName?: string,
  teamName?: string,
  scoreLine?: string,
  shotOnTarget?: boolean,
  cardType?: "yellow" | "red",
  shootoutScore?: string
}
Response: { ok: boolean, eventType: string, matchId: string }
```

### Get Commentary File Path
```
GET /api/football/commentary/file?matchId={matchId}
Response: { ok: boolean, matchId: string, filePath: string, exists: boolean }
```

### Get Commentary Content
```
GET /api/football/commentary/content?matchId={matchId}
Response: { ok: boolean, matchId: string, content: string, lines: number }
```

### End Commentary Session
```
POST /api/football/commentary/end
Body: { matchId: string }
Response: { ok: boolean, matchId: string, message: string }
```

### List Active Sessions
```
GET /api/football/commentary/active
Response: { ok: boolean, sessions: Array<{matchId: string, filePath: string}> }
```

## Performance Considerations

1. **Async Calls**: All commentary API calls are asynchronous and non-blocking. They won't interfere with the game loop timing (32ms frames).

2. **Batching**: If needed, you can batch multiple events before sending (though current implementation sends individually).

3. **Error Handling**: The client functions return boolean success status. Check the console for error messages if something fails.

## File Output

Commentary files are saved to:
```
client/src/football/commentary/match_{matchId}_{timestamp}.txt
```

Example output:
```
=====================================
FOOTBALL MATCH COMMENTARY
Home Team 🏠 vs Away Team ⚽
Start Time: 12/15/2024, 3:30:45 PM
=====================================

[03:30:45 PM] Good day everyone and welcome to this fantastic match between Home Team and Away Team!
[03:30:48 PM] Player1 has the ball. Looks to play it forward...
[03:30:50 PM] Nice pass! Player2 receives it.
[03:31:15 PM] OH! Player2 unleashes a powerful shot! This could be it!

═══════════════════════════════════════
[03:31:16 PM] GOOOOOOOOOAAAAAAAAL!!!!! Player2 has done it! What a strike! Home Team takes the lead 1-0!
═══════════════════════════════════════
```

## Testing

To test the system locally:

1. Start the backend server:
   ```
   npm start --prefix server
   ```

2. Start the frontend:
   ```
   npm run dev --prefix client
   ```

3. Play a match and check the `client/src/football/commentary/` folder for generated files

4. Monitor browser console for commentary API logs

## Frontend Integration Checklist

- [ ] Import commentary client functions where needed
- [ ] Call `initializeCommentary()` when match starts
- [ ] Add `logPass()` calls in pass execution logic
- [ ] Add `logShot()` calls when shots are taken
- [ ] Add `logGoal()` calls when goals are scored
- [ ] Add `logCard()` calls when cards are issued
- [ ] Add `logPenalty()` calls for penalties
- [ ] Add `logGoalKick()` calls in goal kick logic
- [ ] Add `logCorner()` calls for corners
- [ ] Add `logThrowIn()` calls for throw-ins
- [ ] Add `logShootoutStart()` before penalty shootout
- [ ] Add `logShootoutGoal()` and `logShootoutMiss()` in shootout logic
- [ ] Call `logMatchEnd()` when match ends
- [ ] Call `endCommentary()` when match is reset
- [ ] Test by playing matches and checking generated files

## Troubleshooting

### No commentary files created
- Check that the backend server is running on port 5000
- Verify `client/src/football/commentary/` folder exists
- Check browser console for API errors
- Verify match ID is being passed correctly

### Commentary not updating
- Make sure `initializeCommentary()` was called successfully
- Verify event logging functions are being called
- Check that matchId matches between init and event calls

### Server errors
- Check server console for error messages
- Ensure `commentaryGenerator.js` is properly loaded
- Verify Node.js version supports async/await

## Next Steps

The commentary system is now ready for frontend integration. Begin by adding calls to log key game events in `FootballArena.tsx`, starting with goal scoring and then expanding to other events.
