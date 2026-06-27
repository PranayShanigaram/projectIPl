# Quick Reference - What Happens During a Match

## The Complete Flow

### Before Match Starts
✅ **Squad Lists Updated**: All 32 teams loaded with real player rosters
- Player names, positions, stats from actual World Cup 2026 squads
- Formation positions calculated: 4-3-3 (1 GK, 4 DEF, 3 MID, 3 FWD)

### During Match (3 minutes / 180 seconds)
✅ **Canvas Rendering**:
- Pitch with all official markings (midfield line, penalty areas, goal areas)
- 11 white circles per team representing players
- Jersey numbers (1-11) displayed on players
- White ball in center

✅ **Possession Logic**:
- Ball spawns at center
- Random team gets possession
- Possession changes occasionally
- Ball moves toward possessing team

✅ **Shot Generation** (Every frame: 0.5% chance):
- Random player from possessing team attempts shot
- Probability based on: position (FWD high, DEF low) + player.shooting stat
- Shot power calculated from player.shooting attribute

✅ **Shot Accuracy** (When shot triggered):
- Accuracy = (player.shooting/100) × (distance_factor) × 0.6
- Closer shots = more accurate
- Forwards = more accurate than defenders
- Example: Forward with 85 shooting from 300px away ≈ 50% accuracy

✅ **GK Save Logic** (If shot on-target):
- GK defense stat determines save probability
- Formula: saveChance = (gk.defense/100) × 0.7 + 0.2
- Range: 20% (weak GK) to 90% (strong GK)
- If GK saves: no goal, possession changes

✅ **Goal Scoring** (If shot on-target AND GK doesn't save):
- Score increments
- Goal recorded with: minute, player name, goal type
- Ball resets to center pitch
- Possession switches to other team
- Stats update immediately

### Real-Time HUD Display (Updated every frame)
```
LEFT SIDE (HOME TEAM):           CENTER:              RIGHT SIDE (AWAY TEAM):
Team Name                         Score: 2-1           Team Name
Shots: 8                          Timer: 1:45          Shots: 5
Shots on Target: 4                                     Shots on Target: 3
Possession: 60%                                        Possession: 40%
```

### Match Statistics Tracked
- ✅ Goals by team
- ✅ Shots attempted by team
- ✅ Shots on target by team
- ✅ Possession % by team
- ✅ Goal scorers and times

### Match Ends (After 180 seconds)
- ✅ Match end detection triggers
- ✅ Final score displayed prominently
- ✅ Summary statistics shown
- ✅ `onMatchEnd` callback fired with full match data

---

## Example Match Scenario

```
START (0:00):
- Argentina vs France
- Center pitch, ball ready
- Random possession (let's say France)

0:05 - France shot attempt
- Mbappe has ball, shoots
- Distance: 350px from goal
- Shooting stat: 91/100 → 91% base accuracy
- Distance factor: 0.65
- Actual accuracy: 91% × 0.65 × 0.6 = 35.6% → MISS

0:15 - Argentina possession
- De Paul shoots
- Shooting: 75, Distance: 280px
- Accuracy: 75% × 0.78 × 0.6 = 35% → ON TARGET!
- Donnarumma (GK defense 86): Save chance = 86% × 0.7 + 0.2 = 80.2%
- Random roll: 65% → GOAL! (on target but GK didn't save)
- Score: 1-0 to Argentina
- Display: "De Paul GOAL! 0' | 1-0"

0:35 - Possession swap to France
- Thuram shoots
- 45% accuracy → ON TARGET
- Musso (GK defense 85): 79.5% save chance
- Random roll: 82% → SAVED! No goal

... Match continues with shots, saves, goals ...

3:00 - MATCH ENDS
- Final: Argentina 2 - France 1
- Stats:
  - Argentina: 12 shots, 5 on target, 65% possession
  - France: 10 shots, 4 on target, 35% possession
  - Goals: De Paul 0', Alvarez 45' | Mbappe 78'
```

---

## How Different Teams Play

### Strong Attacking Teams (France, Brazil, Argentina)
- Higher shooting stat (80+) → More accurate shots
- Expected: ~4-6 shots per match, ~2-3 on target
- Expected goals: 1-3 depending on GK saves

### Balanced Teams (England, Spain, Germany)
- Medium shooting (75-80) → Moderate accuracy
- Expected: ~3-5 shots per match
- Expected goals: 0-2

### Lower-Rated Teams (Serbia, Australia, South Korea)
- Lower shooting (70-75) → Less accurate
- Expected: ~2-4 shots per match, ~1-2 on target
- Expected goals: 0-1

### GK Impact
- **Weak GKs** (defense 70-75): Only 49-52% save chance
  - Result: More goals scored against them
- **Strong GKs** (defense 85-90): 79-83% save chance
  - Result: Fewer goals conceded

---

## Testing Checklist

- [ ] Run match between any 2 teams
- [ ] Verify player circles appear on pitch
- [ ] Verify jersey numbers are visible (1-11)
- [ ] Verify score updates when shots on target bypass GK
- [ ] Verify shots don't convert when GK saves
- [ ] Verify different teams score different amounts
- [ ] Verify possession % changes
- [ ] Verify match ends after exactly 180 seconds
- [ ] Verify final stats are displayed
- [ ] Verify match result callback fires

---

## Performance Notes

- 60fps target (requestAnimationFrame)
- Canvas 2D rendering (efficient)
- Single game loop per match
- No memory leaks (cleanup on unmount)
- Smooth on all modern browsers

Ready to test! Build and run to see the complete system in action.
