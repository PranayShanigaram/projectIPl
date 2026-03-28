// CricketPage.tsx — IPL Cricket Brawl: Team Select → Squad Select → Match
import React, { useEffect, useLayoutEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  IPL_TEAMS,
  IPLTeam,
  Player,
  PlayerRole,
  getInitials,
  ROLE_LABELS,
  ROLE_COLORS,
} from "../data/iplTeams";

/* ═══════════════════════════════════════════════════════
   TYPES
   ═══════════════════════════════════════════════════════ */
type GamePhase = "team-select" | "squad-select" | "match";

interface Spike {
  x: number;
  y: number;
  nx: number;
  ny: number;
}
interface CricketBall {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  outType: string;
  radius: number;
  spawnedAt: number;
  collected: boolean;
}
interface BattingStats {
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  status: "batting" | "out" | "dnb";
  outType?: string;
}
interface BowlingStats {
  overs: number;
  ballsInOver: number;
  maidens: number;
  runsConceded: number;
  wickets: number;
}
interface TeamMatchState {
  team: IPLTeam;
  playing11: Player[];
  score: number;
  wickets: number;
  ballsFaced: number;
  battingStats: BattingStats[];
  bowlingStats: BowlingStats[];
  currentBatsmanIndices: [number, number];
  nextBatsmanIndex: number;
  currentBowlerIndex: number;
  bowlerIndices: number[];
}
interface MatchState {
  innings: 1 | 2;
  ballsInCurrentOver: number;
  currentOver: number;
  target: number | null;
  isComplete: boolean;
  winner: string | null;
  winMargin: string | null;
  potm: PlayerOfMatch | null;
  matchEndPhase: "winner" | "scorecard" | "potm" | "table" | null;
  battingTeamIdx: 0 | 1;
  firstInningsScore: number;
  thisOverBalls: number[];
  currentOverRunsOnly: number;
}
interface PlayerOfMatch {
  name: string;
  team: string;
  teamColor: string;
  score: number;
  batting: string;
  bowling: string;
}
interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  createdAt: number;
}

/* ═══════════════════════════════════════════════════════
   TOURNAMENT STANDINGS (persisted in localStorage)
   ═══════════════════════════════════════════════════════ */
interface TournamentStanding {
  shortName: string;
  played: number;
  won: number;
  lost: number;
  tied: number;
  totalRunsScored: number;
  totalOversPlayed: number;   // decimal overs e.g. 19.3 → 19.5
  totalRunsConceded: number;
  totalOversBowled: number;
  pts: number;
}

const TOURNAMENT_KEY_MAIN = "ipl_brawl_tournament_main";
const TOURNAMENT_KEY_TEST = "ipl_brawl_tournament_test";

const getTournamentKey = (test: boolean) => test ? TOURNAMENT_KEY_TEST : TOURNAMENT_KEY_MAIN;

const getInitialStandings = (): TournamentStanding[] =>
  IPL_TEAMS.map((t) => ({
    shortName: t.shortName,
    played: 0, won: 0, lost: 0, tied: 0,
    totalRunsScored: 0, totalOversPlayed: 0,
    totalRunsConceded: 0, totalOversBowled: 0,
    pts: 0,
  }));

const loadStandings = (test: boolean): TournamentStanding[] => {
  try {
    const raw = localStorage.getItem(getTournamentKey(test));
    if (!raw) return getInitialStandings();
    const parsed = JSON.parse(raw) as TournamentStanding[];
    const map = new Map(parsed.map((s) => [s.shortName, s]));
    return IPL_TEAMS.map((t) => map.get(t.shortName) ?? {
      shortName: t.shortName,
      played: 0, won: 0, lost: 0, tied: 0,
      totalRunsScored: 0, totalOversPlayed: 0,
      totalRunsConceded: 0, totalOversBowled: 0,
      pts: 0,
    });
  } catch { return getInitialStandings(); }
};

const saveStandings = (s: TournamentStanding[], test: boolean) =>
  localStorage.setItem(getTournamentKey(test), JSON.stringify(s));

const calcNRR = (s: TournamentStanding): number =>
  s.totalOversBowled > 0 && s.totalOversPlayed > 0
    ? (s.totalRunsScored / s.totalOversPlayed) - (s.totalRunsConceded / s.totalOversBowled)
    : 0;

/* ═══════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════ */
const BUBBLE_RADIUS = 50;
const BALL_RADIUS = 14;
const BASE_SPEED = 2.5;
const WALL_PADDING = 20;
const GROW_DURATION_MS = 700;
const INITIAL_RADIUS = 10;
const BOUNCE_DEVIATION = 0.25;
const BALL_SPEED = 3.5;
const BALLS_PER_OVER = 6;
const MAX_OVERS = 20;
const MAX_WICKETS = 10;
const BALL_SPAWN_INTERVAL_MS = 700;
const BALL_LIFETIME_MS = 8000;
const MAX_OVERS_PER_BOWLER = 4;
const TICK_MS = 30;

// Dynamic ball value pools — more scoring early, more outs as wickets fall
const getBallValue = (wickets: number): number => {
  // Early innings (0-2 wickets): lots of scoring, few outs
  // Mid innings (3-5): balanced
  // Late innings (6-9): more outs, fewer boundaries
  let pool: number[];
  if (wickets <= 2) {
    // Very batting-friendly: lots of 4s/6s, minimal outs
    pool = [1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 4, 6, 6, 6, -1];
  } else if (wickets <= 4) {
    // Still bat-friendly but more balanced
    pool = [1, 1, 1, 2, 2, 2, 3, 4, 4, 4, 6, 6, -1, -1];
  } else if (wickets <= 6) {
    // Balanced — pressure building
    pool = [1, 1, 1, 2, 2, 3, 4, 4, 6, -1, -1, -1];
  } else if (wickets <= 8) {
    // Bowling-friendly: tail-enders struggle
    pool = [1, 1, 1, 2, 2, 3, 4, 6, -1, -1, -1, -1];
  } else {
    // Last pair: very hard to score
    pool = [1, 1, 2, 2, 3, 4, -1, -1, -1, -1, -1];
  }
  return pool[Math.floor(Math.random() * pool.length)];
};
const OUT_TYPES = ["bowled", "caught", "lbw", "run out"];
const BALL_COLORS: Record<number, string> = {
  1: "#ffffff",
  2: "#64b5f6",
  3: "#81c784",
  4: "#ffd54f",
  6: "#ffb74d",
  [-1]: "#ef5350",
};
const BALL_LABELS: Record<number, string> = {
  1: "1",
  2: "2",
  3: "3",
  4: "4",
  6: "6",
  [-1]: "W",
};

/* ═══════════════════════════════════════════════════════
   PHYSICS HELPERS
   ═══════════════════════════════════════════════════════ */
function dist(x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1,
    dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy) || 0.0001;
}

function separatePair(
  ax: number,
  ay: number,
  ar: number,
  bx: number,
  by: number,
  br: number
) {
  const dx = bx - ax,
    dy = by - ay;
  const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
  const overlap = ar + br - d;
  if (overlap > 0) {
    const ux = dx / d,
      uy = dy / d;
    return {
      ax: ax - ux * (overlap / 2),
      ay: ay - uy * (overlap / 2),
      bx: bx + ux * (overlap / 2),
      by: by + uy * (overlap / 2),
    };
  }
  return { ax, ay, bx, by };
}

function bouncePairVel(
  avx: number,
  avy: number,
  bvx: number,
  bvy: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
) {
  const vx = avx - bvx,
    vy = avy - bvy;
  const dx = ax - bx,
    dy = ay - by;
  const d2 = dx * dx + dy * dy;
  if (d2 === 0) return { avx, avy, bvx, bvy };
  const dot = vx * dx + vy * dy;
  if (dot > 0) return { avx, avy, bvx, bvy };
  const s = dot / d2;
  return {
    avx: avx - dx * s,
    avy: avy - dy * s,
    bvx: bvx + dx * s,
    bvy: bvy + dy * s,
  };
}

function distanceToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  const dx = x2 - x1,
    dy = y2 - y1;
  const d2 = dx * dx + dy * dy;
  if (d2 === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
  let t = ((px - x1) * dx + (py - y1) * dy) / d2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx,
    cy = y1 + t * dy;
  return Math.sqrt((px - cx) ** 2 + (py - cy) ** 2);
}

let _nextBubbleId = 100;
let _nextBallId = 1;

/* ═══════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════ */
function getBowlerIndices(playing11: Player[]): number[] {
  return playing11
    .map((p, i) =>
      p.role === "bowler" || p.role === "all-rounder" ? i : -1
    )
    .filter((i) => i >= 0);
}

function freshBattingStats(n: number): BattingStats[] {
  return Array.from({ length: n }, () => ({
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    status: "dnb" as const,
  }));
}

function freshBowlingStats(n: number): BowlingStats[] {
  return Array.from({ length: n }, () => ({
    overs: 0,
    ballsInOver: 0,
    maidens: 0,
    runsConceded: 0,
    wickets: 0,
  }));
}

function autoPickSquad(team: IPLTeam): Player[] {
  const pool = [...team.squad];
  const selected: Player[] = [];
  let os = 0;
  const canAdd = (p: Player) => {
    if (selected.some((s) => s.name === p.name)) return false;
    if (p.isOverseas && os >= 4) return false;
    return true;
  };
  const add = (p: Player) => {
    selected.push(p);
    if (p.isOverseas) os++;
  };

  // 1+ WK
  for (const p of pool.filter((p) => p.role === "wicket-keeper")) {
    if (selected.length >= 1) break;
    if (canAdd(p)) add(p);
  }
  // Captain
  const cap = pool.find((p) => p.isCaptain);
  if (cap && canAdd(cap)) add(cap);
  // Top batsmen to ~5 total
  for (const p of pool.filter((p) => p.role === "batsman")) {
    if (selected.length >= 5) break;
    if (canAdd(p)) add(p);
  }
  // All-rounders ≤3
  for (const p of pool.filter((p) => p.role === "all-rounder")) {
    if (selected.filter((s) => s.role === "all-rounder").length >= 3) break;
    if (canAdd(p)) add(p);
  }
  // Bowlers to fill
  for (const p of pool.filter((p) => p.role === "bowler")) {
    if (selected.length >= 11) break;
    if (canAdd(p)) add(p);
  }
  // Any remaining to 11
  for (const p of pool) {
    if (selected.length >= 11) break;
    if (canAdd(p)) add(p);
  }
  return selected.slice(0, 11);
}

function validateSquad(squad: Player[]): string | null {
  if (squad.length !== 11) return `Select exactly 11 players (${squad.length}/11)`;
  const os = squad.filter((p) => p.isOverseas).length;
  if (os > 4) return `Max 4 overseas allowed (${os} selected)`;
  const bowlers = squad.filter(
    (p) => p.role === "bowler" || p.role === "all-rounder"
  ).length;
  if (bowlers < 5) return `Need ≥5 bowlers/all-rounders (${bowlers} selected)`;
  const wk = squad.filter((p) => p.role === "wicket-keeper").length;
  if (wk < 1) return `Need at least 1 wicket-keeper`;
  return null;
}

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */
const CricketPage: React.FC = () => {
  const navigate = useNavigate();
  const [phase, setPhase] = useState<GamePhase>("team-select");
  const [selectedTeams, setSelectedTeams] = useState<
    [IPLTeam | null, IPLTeam | null]
  >([null, null]);
  const [squad1, setSquad1] = useState<Player[]>([]);
  const [squad2, setSquad2] = useState<Player[]>([]);
  const [matchTeams, setMatchTeams] = useState<
    [TeamMatchState, TeamMatchState] | null
  >(null);
  const [testMode, setTestMode] = useState(false);
  const [standings, setStandings] = useState<TournamentStanding[]>(() => loadStandings(false));

  // When testMode changes, reload the correct standings
  useEffect(() => {
    setStandings(loadStandings(testMode));
  }, [testMode]);

  const handleMatchEnd = useCallback((
    winner: string,
    team1Short: string,
    team2Short: string,
    t1Score: number,
    t1Overs: number,
    t2Score: number,
    t2Overs: number,
    isTestMode: boolean,
  ) => {
    // Load the mode-specific standings fresh to avoid cross-mode contamination
    const current = loadStandings(isTestMode);
    const next = current.map((s) => ({ ...s }));
    const s1 = next.find((s) => s.shortName === team1Short);
    const s2 = next.find((s) => s.shortName === team2Short);
    if (!s1 || !s2) return;
    s1.played++;
    s2.played++;
    s1.totalRunsScored += t1Score;
    s1.totalOversPlayed += t1Overs;
    s1.totalRunsConceded += t2Score;
    s1.totalOversBowled += t2Overs;
    s2.totalRunsScored += t2Score;
    s2.totalOversPlayed += t2Overs;
    s2.totalRunsConceded += t1Score;
    s2.totalOversBowled += t1Overs;
    if (winner === "Tie!") {
      s1.tied++; s2.tied++;
      s1.pts += 1; s2.pts += 1;
    } else if (winner === team1Short) {
      s1.won++; s2.lost++; s1.pts += 2;
    } else {
      s2.won++; s1.lost++; s2.pts += 2;
    }
    saveStandings(next, isTestMode);
    setStandings(next);
    // Also save to server
    fetch("http://localhost:5000/api/cricket/standings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    }).catch(() => {});
  }, []);

  const resetTournament = useCallback(() => {
    const fresh = getInitialStandings();
    saveStandings(fresh, testMode);
    setStandings(fresh);
  }, [testMode]);

  /* ─── TEAM SELECT handlers ─── */
  const handleTeamClick = (t: IPLTeam) => {
    setSelectedTeams((prev) => {
      if (prev[0]?.id === t.id) return [null, prev[1]];
      if (prev[1]?.id === t.id) return [prev[0], null];
      if (!prev[0]) return [t, prev[1]];
      if (!prev[1]) return [prev[0], t];
      return [prev[0], t];
    });
  };

  const goToSquadSelect = () => {
    if (selectedTeams[0] && selectedTeams[1]) setPhase("squad-select");
  };

  /* ─── SQUAD SELECT handlers ─── */
  const togglePlayer = (
    squad: Player[],
    setter: React.Dispatch<React.SetStateAction<Player[]>>,
    p: Player
  ) => {
    const idx = squad.findIndex((s) => s.name === p.name);
    if (idx >= 0) setter(squad.filter((_, i) => i !== idx));
    else if (squad.length < 11) setter([...squad, p]);
  };

  const goToMatch = () => {
    const t1 = selectedTeams[0]!,
      t2 = selectedTeams[1]!;
    if (validateSquad(squad1) || validateSquad(squad2)) return;

    const mk = (team: IPLTeam, sq: Player[]): TeamMatchState => ({
      team,
      playing11: sq,
      score: 0,
      wickets: 0,
      ballsFaced: 0,
      battingStats: freshBattingStats(11),
      bowlingStats: freshBowlingStats(11),
      currentBatsmanIndices: [0, 1],
      nextBatsmanIndex: 2,
      currentBowlerIndex: 0,
      bowlerIndices: getBowlerIndices(sq),
    });
    setMatchTeams([mk(t1, squad1), mk(t2, squad2)]);
    setPhase("match");
  };

  /* ─── RENDER BY PHASE ─── */
  if (phase === "team-select") {
    return (
      <TeamSelectScreen
        selected={selectedTeams}
        onSelect={handleTeamClick}
        onProceed={goToSquadSelect}
        onBack={() => navigate("/menu")}
      />
    );
  }

  if (phase === "squad-select" && selectedTeams[0] && selectedTeams[1]) {
    return (
      <SquadSelectScreen
        team1={selectedTeams[0]}
        team2={selectedTeams[1]}
        squad1={squad1}
        squad2={squad2}
        setSquad1={setSquad1}
        setSquad2={setSquad2}
        toggle={togglePlayer}
        onProceed={goToMatch}
        onBack={() => setPhase("team-select")}
      />
    );
  }

  if (phase === "match" && matchTeams) {
    return (
      <MatchScreen
        initialTeams={matchTeams}
        standings={standings}
        testMode={testMode}
        onTestModeChange={setTestMode}
        onMatchEnd={handleMatchEnd}
        onResetTournament={resetTournament}
        onBackToTeams={() => {
          setPhase("team-select");
          setSelectedTeams([null, null]);
          setSquad1([]);
          setSquad2([]);
          setMatchTeams(null);
        }}
      />
    );
  }
  return null;
};

/* ═══════════════════════════════════════════════════════ *
 *  SCREEN 1: TEAM SELECTION                             *
 * ═══════════════════════════════════════════════════════ */
const TeamSelectScreen: React.FC<{
  selected: [IPLTeam | null, IPLTeam | null];
  onSelect: (t: IPLTeam) => void;
  onProceed: () => void;
  onBack: () => void;
}> = ({ selected, onSelect, onProceed, onBack }) => {
  const ok = !!(selected[0] && selected[1]);
  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg,#0a0a1a 0%,#1a1a3e 50%,#0d0d2a 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "40px 20px",
        fontFamily: "system-ui,sans-serif",
        color: "#fff",
      }}
    >
      <h1
        style={{
          fontSize: 36,
          fontWeight: 800,
          letterSpacing: 2,
          marginBottom: 8,
          background: "linear-gradient(90deg,#ffd700,#ff8c00)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}
      >
        🏏 IPL CRICKET BRAWL
      </h1>
      <p style={{ color: "#888", fontSize: 16, marginBottom: 28 }}>
        Select 2 teams to battle
      </p>

      {/* Selected preview */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          marginBottom: 28,
        }}
      >
        <Badge team={selected[0]} label="Team 1" />
        <span style={{ fontSize: 22, fontWeight: 700, color: "#ffd700" }}>
          VS
        </span>
        <Badge team={selected[1]} label="Team 2" />
      </div>

      {/* Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(170px,1fr))",
          gap: 14,
          maxWidth: 900,
          width: "100%",
        }}
      >
        {IPL_TEAMS.map((t) => {
          const sel =
            selected[0]?.id === t.id || selected[1]?.id === t.id;
          const num =
            selected[0]?.id === t.id ? 1 : selected[1]?.id === t.id ? 2 : 0;
          return (
            <div
              key={t.id}
              onClick={() => onSelect(t)}
              style={{
                background: sel
                  ? `${t.primaryColor}33`
                  : "rgba(255,255,255,0.05)",
                border: `2px solid ${
                  sel ? t.primaryColor : "rgba(255,255,255,0.1)"
                }`,
                borderRadius: 12,
                padding: 16,
                cursor: "pointer",
                textAlign: "center",
                transition: "all 0.2s",
                position: "relative",
                transform: sel ? "scale(1.03)" : "scale(1)",
                boxShadow: sel ? `0 0 20px ${t.primaryColor}44` : "none",
              }}
            >
              {num > 0 && (
                <div
                  style={{
                    position: "absolute",
                    top: -8,
                    right: -8,
                    background: "#ffd700",
                    color: "#000",
                    borderRadius: "50%",
                    width: 24,
                    height: 24,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {num}
                </div>
              )}
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg,${t.primaryColor},${t.secondaryColor})`,
                  margin: "0 auto 10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                  fontWeight: 800,
                  color: t.textColor,
                }}
              >
                {t.shortName}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{t.name}</div>
              <div style={{ fontSize: 11, color: "#888" }}>
                Captain: {t.captain}
              </div>
              <div style={{ fontSize: 10, color: "#666", marginTop: 4 }}>
                {t.squad.length} players
              </div>
            </div>
          );
        })}
      </div>

      <button
        onClick={ok ? onProceed : undefined}
        disabled={!ok}
        style={{
          marginTop: 28,
          padding: "14px 48px",
          background: ok
            ? "linear-gradient(90deg,#6b44ff,#a855f7)"
            : "#333",
          color: "#fff",
          border: "none",
          borderRadius: 10,
          cursor: ok ? "pointer" : "default",
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: 1,
          opacity: ok ? 1 : 0.4,
        }}
      >
        Select Squads →
      </button>
      <button
        onClick={onBack}
        style={{
          marginTop: 10,
          padding: "10px 32px",
          background: "transparent",
          color: "#888",
          border: "1px solid #444",
          borderRadius: 8,
          cursor: "pointer",
          fontSize: 13,
        }}
      >
        ↩ Back to Menu
      </button>
    </div>
  );
};

const Badge: React.FC<{ team: IPLTeam | null; label: string }> = ({
  team,
  label,
}) => (
  <div style={{ textAlign: "center", minWidth: 90 }}>
    {team ? (
      <>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: `linear-gradient(135deg,${team.primaryColor},${team.secondaryColor})`,
            margin: "0 auto 6px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            fontWeight: 800,
            color: team.textColor,
            border: `2px solid ${team.primaryColor}`,
          }}
        >
          {team.shortName}
        </div>
        <div style={{ fontSize: 12, fontWeight: 600 }}>{team.shortName}</div>
      </>
    ) : (
      <>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.1)",
            margin: "0 auto 6px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            color: "#555",
          }}
        >
          ?
        </div>
        <div style={{ fontSize: 12, color: "#555" }}>{label}</div>
      </>
    )}
  </div>
);

/* ═══════════════════════════════════════════════════════ *
 *  SCREEN 2: SQUAD SELECTION                            *
 * ═══════════════════════════════════════════════════════ */
const SquadSelectScreen: React.FC<{
  team1: IPLTeam;
  team2: IPLTeam;
  squad1: Player[];
  squad2: Player[];
  setSquad1: React.Dispatch<React.SetStateAction<Player[]>>;
  setSquad2: React.Dispatch<React.SetStateAction<Player[]>>;
  toggle: (
    sq: Player[],
    set: React.Dispatch<React.SetStateAction<Player[]>>,
    p: Player
  ) => void;
  onProceed: () => void;
  onBack: () => void;
}> = ({
  team1,
  team2,
  squad1,
  squad2,
  setSquad1,
  setSquad2,
  toggle,
  onProceed,
  onBack,
}) => {
  const e1 = validateSquad(squad1);
  const e2 = validateSquad(squad2);
  const ok = !e1 && !e2;

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg,#0a0a1a 0%,#1a1a3e 50%,#0d0d2a 100%)",
        display: "flex",
        flexDirection: "column",
        fontFamily: "system-ui,sans-serif",
        color: "#fff",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", padding: "18px 0 10px" }}>
        <h2
          style={{
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 1,
            margin: 0,
          }}
        >
          Select Playing XI
        </h2>
        <p style={{ color: "#888", fontSize: 12, margin: "6px 0 0" }}>
          Pick 11 per team · max 4 overseas · min 5 bowlers/AR · min 1 WK
        </p>
      </div>

      <div style={{ display: "flex", flex: 1, gap: 0, overflow: "hidden" }}>
        <SquadPanel
          team={team1}
          squad={squad1}
          setter={setSquad1}
          toggle={toggle}
          error={e1}
          onAuto={() => setSquad1(autoPickSquad(team1))}
        />
        <div
          style={{
            width: 46,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.3)",
            borderLeft: "1px solid rgba(255,255,255,0.1)",
            borderRight: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <span
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "#ffd700",
              writingMode: "vertical-lr",
            }}
          >
            VS
          </span>
        </div>
        <SquadPanel
          team={team2}
          squad={squad2}
          setter={setSquad2}
          toggle={toggle}
          error={e2}
          onAuto={() => setSquad2(autoPickSquad(team2))}
        />
      </div>

      {/* Bottom bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 12,
          padding: 14,
          background: "rgba(0,0,0,0.5)",
          borderTop: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <button
          onClick={onBack}
          style={{
            padding: "10px 28px",
            background: "#333",
            color: "#fff",
            border: "1px solid #555",
            borderRadius: 8,
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 14,
          }}
        >
          ↩ Back
        </button>
        <button
          onClick={ok ? onProceed : undefined}
          disabled={!ok}
          style={{
            padding: "10px 48px",
            background: ok
              ? "linear-gradient(90deg,#4caf50,#66bb6a)"
              : "#333",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            cursor: ok ? "pointer" : "default",
            fontWeight: 700,
            fontSize: 16,
            letterSpacing: 1,
            opacity: ok ? 1 : 0.4,
          }}
        >
          🏏 Start Match
        </button>
      </div>
    </div>
  );
};

/* ─── Squad Panel (one side) ─── */
const SquadPanel: React.FC<{
  team: IPLTeam;
  squad: Player[];
  setter: React.Dispatch<React.SetStateAction<Player[]>>;
  toggle: (
    sq: Player[],
    set: React.Dispatch<React.SetStateAction<Player[]>>,
    p: Player
  ) => void;
  error: string | null;
  onAuto: () => void;
}> = ({ team, squad, setter, toggle, error, onAuto }) => {
  const os = squad.filter((p) => p.isOverseas).length;
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* team header */}
      <div
        style={{
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: `${team.primaryColor}22`,
          borderBottom: `2px solid ${team.primaryColor}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: `linear-gradient(135deg,${team.primaryColor},${team.secondaryColor})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
              fontWeight: 800,
              color: team.textColor,
            }}
          >
            {team.shortName}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>{team.name}</div>
            <div style={{ fontSize: 10, color: "#888" }}>
              {squad.length}/11 · OS {os}/4
            </div>
          </div>
        </div>
        <button
          onClick={onAuto}
          style={{
            padding: "5px 12px",
            background: team.primaryColor,
            color: team.textColor,
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          Auto Pick
        </button>
      </div>

      {error && (
        <div
          style={{
            padding: "5px 14px",
            background: "rgba(239,83,80,0.15)",
            color: "#ef5350",
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          {error}
        </div>
      )}

      {/* player list grouped by role */}
      <div style={{ flex: 1, overflowY: "auto", padding: "6px 8px" }}>
        {(
          ["wicket-keeper", "batsman", "all-rounder", "bowler"] as PlayerRole[]
        ).map((role) => {
          const players = team.squad.filter((p) => p.role === role);
          if (!players.length) return null;
          return (
            <div key={role} style={{ marginBottom: 10 }}>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: ROLE_COLORS[role],
                  letterSpacing: 1,
                  marginBottom: 3,
                  paddingLeft: 3,
                }}
              >
                {ROLE_LABELS[role]} ({players.length})
              </div>
              {players.map((p) => {
                const sel = squad.some((s) => s.name === p.name);
                const dis =
                  !sel &&
                  (squad.length >= 11 || (p.isOverseas && os >= 4));
                return (
                  <div
                    key={p.name}
                    onClick={() => !dis && toggle(squad, setter, p)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 8px",
                      marginBottom: 2,
                      borderRadius: 7,
                      cursor: dis ? "default" : "pointer",
                      background: sel
                        ? `${team.primaryColor}22`
                        : "rgba(255,255,255,0.03)",
                      border: `1px solid ${
                        sel
                          ? team.primaryColor + "66"
                          : "rgba(255,255,255,0.06)"
                      }`,
                      opacity: dis && !sel ? 0.3 : 1,
                      transition: "all 0.15s",
                    }}
                  >
                    {/* check */}
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 4,
                        flexShrink: 0,
                        border: `2px solid ${sel ? team.primaryColor : "#555"}`,
                        background: sel ? team.primaryColor : "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 11,
                        color: team.textColor,
                        fontWeight: 700,
                      }}
                    >
                      {sel ? "✓" : ""}
                    </div>
                    {/* avatar */}
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        flexShrink: 0,
                        background: `${ROLE_COLORS[p.role]}33`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 10,
                        fontWeight: 700,
                        color: ROLE_COLORS[p.role],
                        border: `1px solid ${ROLE_COLORS[p.role]}44`,
                      }}
                    >
                      {getInitials(p.name)}
                    </div>
                    <div
                      style={{
                        flex: 1,
                        minWidth: 0,
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#eee",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {p.name}
                      {p.isCaptain && (
                        <span
                          style={{
                            marginLeft: 4,
                            fontSize: 10,
                            color: "#ffd700",
                          }}
                        >
                          (C)
                        </span>
                      )}
                    </div>
                    {p.isOverseas && (
                      <span
                        style={{
                          fontSize: 9,
                          padding: "2px 5px",
                          background: "rgba(33,150,243,0.2)",
                          color: "#42a5f5",
                          borderRadius: 3,
                          fontWeight: 600,
                          flexShrink: 0,
                        }}
                      >
                        OS
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════ *
 *  SCREEN 3: MATCH                                       *
 * ═══════════════════════════════════════════════════════ */
const MatchScreen: React.FC<{
  initialTeams: [TeamMatchState, TeamMatchState];
  standings: TournamentStanding[];
  testMode: boolean;
  onTestModeChange: (v: boolean) => void;
  onMatchEnd: (winner: string, t1Short: string, t2Short: string, t1Score: number, t1Overs: number, t2Score: number, t2Overs: number, isTestMode: boolean) => void;
  onResetTournament: () => void;
  onBackToTeams: () => void;
}> = ({ initialTeams, standings, testMode, onTestModeChange, onMatchEnd, onResetTournament, onBackToTeams }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const arenaRef = useRef<HTMLDivElement | null>(null);

  const [canvasW, setCanvasW] = useState(920);
  const [canvasH, setCanvasH] = useState(700);
  const [isRunning, setIsRunning] = useState(false);
  const [speedMul, setSpeedMul] = useState(1.2);
  const [spikeOn, setSpikeOn] = useState(false);
  const [spikeCount, setSpikeCount] = useState(4);
  const [spikeSize, setSpikeSize] = useState(30);
  const [spikes, setSpikes] = useState<Spike[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  const [teams, setTeams] =
    useState<[TeamMatchState, TeamMatchState]>(initialTeams);
  const [matchState, setMatchState] = useState<MatchState>({
    innings: 1,
    ballsInCurrentOver: 0,
    currentOver: 0,
    target: null,
    isComplete: false,
    winner: null,
    winMargin: null,
    potm: null,
    matchEndPhase: null,
    battingTeamIdx: 0,
    firstInningsScore: 0,
    thisOverBalls: [],
    currentOverRunsOnly: 0,
  });
  const [showToss, setShowToss] = useState(false);
  const [tossResult, setTossResult] = useState<string | null>(null);
  const [inningsTransition, setInningsTransition] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [autoPhase, setAutoPhase] = useState(true);
  const autoPhaseRef = useRef(true);
  const phaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* typed-array physics (3 bubbles) */
  const N = 3;
  const cntRef = useRef(0);
  const xRef = useRef(new Float32Array(N));
  const yRef = useRef(new Float32Array(N));
  const vxRef = useRef(new Float32Array(N));
  const vyRef = useRef(new Float32Array(N));
  const rRef = useRef(new Float32Array(N));
  const rTRef = useRef(new Float32Array(N));
  const growStart = useRef(0);
  const namesRef = useRef<string[]>([]);

  const ballsRef = useRef<CricketBall[]>([]);
  const lastSpawnRef = useRef(0);
  const tRef = useRef(teams);
  const mRef = useRef(matchState);
  const floatRef = useRef<FloatingText[]>([]);
  const spikeTimers = useRef<Record<string, number>>({});

  useEffect(() => {
    tRef.current = teams;
  }, [teams]);
  useEffect(() => {
    mRef.current = matchState;
  }, [matchState]);
  useEffect(() => {
    autoPhaseRef.current = autoPhase;
  }, [autoPhase]);

  /* resize */
  useEffect(() => {
    const measure = () => {
      if (!arenaRef.current) return;
      const r = arenaRef.current.getBoundingClientRect();
      if (r.width > 100 && r.height > 100) {
        setCanvasW(Math.floor(r.width));
        setCanvasH(Math.floor(r.height));
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  /* spikes */
  useEffect(() => {
    if (!spikeOn || canvasW < 100 || canvasH < 100) {
      setSpikes([]);
      return;
    }
    const arr: Spike[] = [];
    const inset = spikeSize * 0.4;
    const l = WALL_PADDING + inset,
      r = canvasW - WALL_PADDING - inset;
    const t = WALL_PADDING + inset,
      b = canvasH - WALL_PADDING - inset;
    const pw = r - l,
      ph = b - t;
    const perim = 2 * pw + 2 * ph;
    for (let i = 0; i < Math.min(spikeCount, 20); i++) {
      const pos = ((i + 0.5) / Math.min(spikeCount, 20)) * perim;
      let sx: number,
        sy: number,
        nx: number,
        ny: number;
      if (pos < pw) {
        sx = l + pos;
        sy = t;
        nx = 0;
        ny = 1;
      } else if (pos < pw + ph) {
        sx = r;
        sy = t + (pos - pw);
        nx = -1;
        ny = 0;
      } else if (pos < 2 * pw + ph) {
        sx = r - (pos - pw - ph);
        sy = b;
        nx = 0;
        ny = -1;
      } else {
        sx = l;
        sy = b - (pos - 2 * pw - ph);
        nx = 1;
        ny = 0;
      }
      arr.push({ x: sx, y: sy, nx, ny });
    }
    setSpikes(arr);
  }, [spikeOn, spikeCount, spikeSize, canvasW, canvasH]);

  const detectSpikeHit = useCallback(
    (bx: number, by: number, br: number): Spike | null => {
      for (const s of spikes) {
        const tipX = s.x + s.nx * spikeSize,
          tipY = s.y + s.ny * spikeSize;
        const px = -s.ny,
          py = s.nx,
          hb = spikeSize / 2;
        const v1x = s.x + px * hb,
          v1y = s.y + py * hb;
        const v2x = s.x - px * hb,
          v2y = s.y - py * hb;
        if (
          Math.min(
            distanceToSegment(bx, by, v1x, v1y, v2x, v2y),
            distanceToSegment(bx, by, v2x, v2y, tipX, tipY),
            distanceToSegment(bx, by, tipX, tipY, v1x, v1y)
          ) <= br
        )
          return s;
      }
      return null;
    },
    [spikes, spikeSize]
  );

  /* pick next bowler (max 4 overs each) */
  const pickNextBowler = useCallback(
    (bt: TeamMatchState, curIdx: number): number => {
      const idxs = bt.bowlerIndices;
      const stats = bt.bowlingStats;
      for (let off = 1; off <= idxs.length; off++) {
        const c = (curIdx + off) % idxs.length;
        const pi = idxs[c];
        const tot =
          stats[pi].overs + (stats[pi].ballsInOver > 0 ? 1 : 0);
        if (tot < MAX_OVERS_PER_BOWLER) return c;
      }
      return (curIdx + 1) % idxs.length;
    },
    []
  );

  /* position 3 bubbles for the innings */
  const setupInnings = useCallback(
    (batIdx: 0 | 1) => {
      const bowIdx = batIdx === 0 ? 1 : 0;
      const bat = tRef.current[batIdx];
      const bowl = tRef.current[bowIdx];

      cntRef.current = 3;
      const bat1 = bat.playing11[bat.currentBatsmanIndices[0]]?.name ?? "?";
      const bat2 = bat.playing11[bat.currentBatsmanIndices[1]]?.name ?? "?";
      const bowlPi = bowl.bowlerIndices[bowl.currentBowlerIndex];
      const bowlN = bowl.playing11[bowlPi]?.name ?? "?";

      xRef.current[0] = canvasW * 0.25;
      yRef.current[0] = canvasH * 0.5;
      xRef.current[1] = canvasW * 0.45;
      yRef.current[1] = canvasH * 0.5;
      xRef.current[2] = canvasW * 0.8;
      yRef.current[2] = canvasH * 0.5;
      for (let i = 0; i < 3; i++) {
        vxRef.current[i] =
          (Math.random() - 0.5) * BASE_SPEED * (i === 2 ? 0.7 : 1);
        vyRef.current[i] =
          (Math.random() - 0.5) * BASE_SPEED * (i === 2 ? 0.7 : 1);
        rRef.current[i] = INITIAL_RADIUS;
        rTRef.current[i] = BUBBLE_RADIUS;
      }
      namesRef.current = [bat1, bat2, bowlN];
      growStart.current = Date.now();
      ballsRef.current = [];
      lastSpawnRef.current = 0;

      bat.battingStats[bat.currentBatsmanIndices[0]].status = "batting";
      bat.battingStats[bat.currentBatsmanIndices[1]].status = "batting";
    },
    [canvasW, canvasH]
  );

  /* startMatch */
  const startMatch = useCallback(() => {
    const batFirst = Math.random() < 0.5 ? 0 : 1;
    setTossResult(
      `${tRef.current[batFirst].team.shortName} bats first!`
    );
    setShowToss(true);
    setTeams((p) => [
      {
        ...p[0],
        score: 0,
        wickets: 0,
        ballsFaced: 0,
        battingStats: freshBattingStats(11),
        bowlingStats: freshBowlingStats(11),
        currentBatsmanIndices: [0, 1],
        nextBatsmanIndex: 2,
        currentBowlerIndex: 0,
      },
      {
        ...p[1],
        score: 0,
        wickets: 0,
        ballsFaced: 0,
        battingStats: freshBattingStats(11),
        bowlingStats: freshBowlingStats(11),
        currentBatsmanIndices: [0, 1],
        nextBatsmanIndex: 2,
        currentBowlerIndex: 0,
      },
    ]);
    setMatchState({
      innings: 1,
      ballsInCurrentOver: 0,
      currentOver: 0,
      target: null,
      isComplete: false,
      winner: null,
      winMargin: null,
      potm: null,
      matchEndPhase: null,
      battingTeamIdx: batFirst as 0 | 1,
      firstInningsScore: 0,
      thisOverBalls: [],
      currentOverRunsOnly: 0,
    });
    setTimeout(() => {
      setShowToss(false);
      setupInnings(batFirst as 0 | 1);
      setIsRunning(true);
      setGameStarted(true);
    }, 2000);
  }, [setupInnings]);

  /* switchInnings */
  const switchInnings = useCallback(() => {
    setIsRunning(false);
    setInningsTransition(true);
    const m = mRef.current;
    const batT = tRef.current[m.battingTeamIdx];
    const newBat = m.battingTeamIdx === 0 ? 1 : 0;
    const tgt = batT.score + 1;
    setTimeout(() => {
      setTeams((prev) => {
        const n = [...prev] as [TeamMatchState, TeamMatchState];
        n[newBat] = {
          ...n[newBat],
          score: 0,
          wickets: 0,
          ballsFaced: 0,
          battingStats: freshBattingStats(11),
          currentBatsmanIndices: [0, 1],
          nextBatsmanIndex: 2,
          currentBowlerIndex: 0,
        };
        n[m.battingTeamIdx] = {
          ...n[m.battingTeamIdx],
          bowlingStats: freshBowlingStats(11),
          currentBowlerIndex: 0,
        };
        return n;
      });
      setMatchState((p) => ({
        ...p,
        innings: 2,
        battingTeamIdx: newBat as 0 | 1,
        target: tgt,
        firstInningsScore: batT.score,
        currentOver: 0,
        ballsInCurrentOver: 0,
        thisOverBalls: [],
        currentOverRunsOnly: 0,
      }));
      setTimeout(() => {
        setInningsTransition(false);
        setupInnings(newBat as 0 | 1);
        setIsRunning(true);
      }, 500);
    }, 2500);
  }, [setupInnings]);

  const advancePhase = useCallback(() => {
    const m = mRef.current;
    if (!m.isComplete || !m.matchEndPhase) return;
    const order: Array<"winner" | "scorecard" | "potm" | "table"> = ["winner", "scorecard", "potm", "table"];
    const idx = order.indexOf(m.matchEndPhase);
    if (idx < order.length - 1) {
      const next = order[idx + 1];
      mRef.current = { ...mRef.current, matchEndPhase: next };
      setMatchState({ ...mRef.current });
    }
  }, []);

  const scheduleAutoPhase = useCallback(() => {
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    if (!autoPhaseRef.current) return;
    phaseTimerRef.current = setTimeout(() => {
      advancePhase();
    }, 5000);
  }, [advancePhase]);

  // Auto-advance phases when matchEndPhase changes (if autoPhase enabled)
  useEffect(() => {
    if (!matchState.isComplete || !matchState.matchEndPhase) return;
    if (matchState.matchEndPhase === "table") return; // don't auto-advance past table
    if (autoPhase) {
      scheduleAutoPhase();
    }
    return () => {
      if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    };
  }, [matchState.matchEndPhase, matchState.isComplete, autoPhase, scheduleAutoPhase]);

  const endMatch = useCallback((w: string) => {
    setIsRunning(false);

    const t = tRef.current;
    const m = mRef.current;
    const batTeam = t[m.battingTeamIdx];

    // Sync final team scores to React state
    setTeams([{ ...t[0] }, { ...t[1] }]);

    /* ── win margin ── */
    let margin = "";
    if (w === "Tie!") {
      margin = "Match Tied!";
    } else if (w === batTeam.team.shortName) {
      // batting team won (chasing) → by wickets
      const wicketsLeft = MAX_WICKETS - batTeam.wickets;
      margin = `by ${wicketsLeft} wicket${wicketsLeft !== 1 ? "s" : ""}`;
    } else {
      // bowling team won → by runs
      const runDiff = m.firstInningsScore - batTeam.score;
      margin = `by ${runDiff} run${runDiff !== 1 ? "s" : ""}`;
    }

    /* ── Player of the Match ── */
    const calcPotmScore = (tm: TeamMatchState): { best: PlayerOfMatch; bestScore: number } => {
      let best: PlayerOfMatch = { name: "", team: tm.team.shortName, teamColor: tm.team.primaryColor, score: 0, batting: "-", bowling: "-" };
      let bestScore = -1;
      for (let i = 0; i < 11; i++) {
        const p = tm.playing11[i];
        if (!p) continue;
        const bs = tm.battingStats[i];
        const bw = tm.bowlingStats[i];
        // batting score
        let pts = bs.runs * 1;
        pts += bs.fours * 1;
        pts += bs.sixes * 2;
        if (bs.balls > 0) {
          const sr = (bs.runs / bs.balls) * 100;
          if (sr > 150) pts += 15;
          else if (sr > 120) pts += 8;
        }
        if (bs.runs >= 50) pts += 20;
        if (bs.runs >= 100) pts += 30;
        // bowling score
        const bowlBalls = bw.overs * 6 + bw.ballsInOver;
        pts += bw.wickets * 25;
        if (bowlBalls > 0) {
          const econ = (bw.runsConceded / bowlBalls) * 6;
          if (econ < 6) pts += 15;
          else if (econ < 8) pts += 8;
        }
        pts += bw.maidens * 10;
        if (bw.wickets >= 3) pts += 15;
        if (bw.wickets >= 5) pts += 25;
        // winner bonus
        if (w === tm.team.shortName) pts += 5;

        const batStr = bs.status !== "dnb" ? `${bs.runs}(${bs.balls})` : "-";
        const bowlStr = bowlBalls > 0 ? `${bw.wickets}/${bw.runsConceded}` : "-";
        if (pts > bestScore) {
          bestScore = pts;
          best = { name: p.name, team: tm.team.shortName, teamColor: tm.team.primaryColor, score: pts, batting: batStr, bowling: bowlStr };
        }
      }
      return { best, bestScore };
    };

    const r0 = calcPotmScore(t[0]);
    const r1 = calcPotmScore(t[1]);
    const potm = r0.bestScore >= r1.bestScore ? r0.best : r1.best;

    // Mutate the ref directly so the game loop's sync code doesn't overwrite
    mRef.current = { ...mRef.current, isComplete: true, winner: w, winMargin: margin, potm, matchEndPhase: "winner" };
    setMatchState({ ...mRef.current });

    // Update tournament standings
    const mEnd = mRef.current;
    // Calculate decimal overs for NRR (e.g. 19 overs 3 balls → 19.5)
    const toDecimalOvers = (overs: number, balls: number) => overs + balls / 6;
    // Team at index 0 batted first (battingTeamIdx tells us who is batting in current innings)
    // We need total scores from both innings perspective
    const t1 = t[0], t2 = t[1];
    const t1BatOvers = toDecimalOvers(
      t1.wickets >= MAX_WICKETS || mEnd.battingTeamIdx !== 0 ? MAX_OVERS : mEnd.currentOver,
      t1.wickets >= MAX_WICKETS || mEnd.battingTeamIdx !== 0 ? 0 : mEnd.ballsInCurrentOver
    );
    const t2BatOvers = toDecimalOvers(
      t2.wickets >= MAX_WICKETS || mEnd.battingTeamIdx !== 1 ? MAX_OVERS : mEnd.currentOver,
      t2.wickets >= MAX_WICKETS || mEnd.battingTeamIdx !== 1 ? 0 : mEnd.ballsInCurrentOver
    );
    // For the batting team in 2nd innings, if they won chasing, use actual overs faced
    const bat2Idx = mEnd.battingTeamIdx;
    const actualT1Overs = bat2Idx === 0 ? toDecimalOvers(mEnd.currentOver, mEnd.ballsInCurrentOver) : t1BatOvers;
    const actualT2Overs = bat2Idx === 1 ? toDecimalOvers(mEnd.currentOver, mEnd.ballsInCurrentOver) : t2BatOvers;

    onMatchEnd(w, t1.team.shortName, t2.team.shortName, t1.score, actualT1Overs, t2.score, actualT2Overs, testMode);

    // Save match stats to server
    const matchData = {
      id: `${t1.team.shortName}_vs_${t2.team.shortName}_${Date.now()}`,
      date: new Date().toISOString(),
      mode: testMode ? "test" : "main",
      winner: w,
      winMargin: margin,
      potm: potm.name,
      potmTeam: potm.team,
      teams: t.map(tm => ({
        shortName: tm.team.shortName,
        name: tm.team.name,
        score: tm.score,
        wickets: tm.wickets,
        batting: tm.playing11.map((p, i) => {
          const bs = tm.battingStats[i];
          return { name: p.name, role: p.role, runs: bs.runs, balls: bs.balls, fours: bs.fours, sixes: bs.sixes, status: bs.status, outType: bs.outType };
        }),
        bowling: tm.bowlerIndices.map(idx => {
          const p = tm.playing11[idx];
          const bw = tm.bowlingStats[idx];
          return { name: p.name, role: p.role, overs: `${bw.overs}.${bw.ballsInOver}`, maidens: bw.maidens, runs: bw.runsConceded, wickets: bw.wickets };
        }),
      })),
    };
    fetch("http://localhost:5000/api/cricket/match", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(matchData),
    }).catch(() => {});
  }, [onMatchEnd, testMode]);

  /* ═════════════ GAME LOOP ═════════════ */
  useLayoutEffect(() => {
    if (!isRunning || cntRef.current < 3) return;
    const cvs = canvasRef.current;
    if (!cvs) return;
    const ctx = cvs.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let lastTick = 0;

    const loop = (ts: number) => {
      if (ts - lastTick < TICK_MS) {
        animId = requestAnimationFrame(loop);
        return;
      }
      lastTick = ts;
      const now = Date.now();
      const CW = canvasW,
        CH = canvasH;
      const x = xRef.current,
        y = yRef.current,
        vx = vxRef.current,
        vy = vyRef.current,
        r = rRef.current,
        rT = rTRef.current;
      const n = 3;

      const m = mRef.current;
      const t = tRef.current;
      const batTeam = t[m.battingTeamIdx];
      const bowlIdx = m.battingTeamIdx === 0 ? 1 : 0;
      const bowlTeam = t[bowlIdx];

      /* growth */
      const ge = now - growStart.current;
      if (ge < GROW_DURATION_MS) {
        const gt = Math.min(1, ge / GROW_DURATION_MS);
        for (let i = 0; i < n; i++)
          r[i] = INITIAL_RADIUS + (rT[i] - INITIAL_RADIUS) * gt;
      } else {
        for (let i = 0; i < n; i++) r[i] = rT[i];
      }
      const grace = ge < 500;
      const step = speedMul * 1.5 + 0.5;
      const spd = BASE_SPEED * 0.6;

      /* movement */
      for (let i = 0; i < n; i++) {
        let nx = x[i] + vx[i] * step;
        let ny = y[i] + vy[i] * step;
        let nvx = vx[i],
          nvy = vy[i];
        const wl = WALL_PADDING + r[i],
          wr = CW - WALL_PADDING - r[i];
        const wt = WALL_PADDING + r[i],
          wb = CH - WALL_PADDING - r[i];
        if (nx < wl) {
          nx = wl;
          nvx = Math.abs(nvx);
        }
        if (nx > wr) {
          nx = wr;
          nvx = -Math.abs(nvx);
        }
        if (ny < wt) {
          ny = wt;
          nvy = Math.abs(nvy);
        }
        if (ny > wb) {
          ny = wb;
          nvy = -Math.abs(nvy);
        }
        if (nvx !== vx[i] || nvy !== vy[i]) {
          const cs = Math.sqrt(nvx * nvx + nvy * nvy) || spd;
          const a =
            Math.atan2(nvy, nvx) +
            (Math.random() - 0.5) * BOUNCE_DEVIATION;
          nvx = Math.cos(a) * cs;
          nvy = Math.sin(a) * cs;
        }
        const cs = Math.sqrt(nvx * nvx + nvy * nvy);
        const ts = i === 2 ? spd * 0.7 : spd;
        if (cs > 0.01) {
          nvx = (nvx / cs) * ts;
          nvy = (nvy / cs) * ts;
        } else {
          const a = Math.random() * Math.PI * 2;
          nvx = Math.cos(a) * ts;
          nvy = Math.sin(a) * ts;
        }
        x[i] = nx;
        y[i] = ny;
        vx[i] = nvx;
        vy[i] = nvy;
      }

      /* bubble-bubble */
      if (!grace) {
        for (let i = 0; i < n - 1; i++)
          for (let j = i + 1; j < n; j++) {
            const dx = x[i] - x[j],
              dy = y[i] - y[j];
            if (dx * dx + dy * dy < (r[i] + r[j]) ** 2) {
              const s = separatePair(
                x[i],
                y[i],
                r[i],
                x[j],
                y[j],
                r[j]
              );
              x[i] = s.ax;
              y[i] = s.ay;
              x[j] = s.bx;
              y[j] = s.by;
              const bv = bouncePairVel(
                vx[i],
                vy[i],
                vx[j],
                vy[j],
                x[i],
                y[i],
                x[j],
                y[j]
              );
              vx[i] = bv.avx;
              vy[i] = bv.avy;
              vx[j] = bv.bvx;
              vy[j] = bv.bvy;
            }
          }
      }

      /* spike collision */
      if (spikeOn && spikes.length) {
        for (let i = 0; i < n; i++) {
          const hit = detectSpikeHit(x[i], y[i], r[i]);
          if (hit) {
            const k = `s${i}`;
            if (now - (spikeTimers.current[k] ?? 0) > 300)
              spikeTimers.current[k] = now;
            const vdn = vx[i] * hit.nx + vy[i] * hit.ny;
            if (vdn < 0) {
              vx[i] -= 2 * vdn * hit.nx;
              vy[i] -= 2 * vdn * hit.ny;
            }
            x[i] = hit.x + hit.nx * (spikeSize * 0.8 + r[i] + 5);
            y[i] = hit.y + hit.ny * (spikeSize * 0.8 + r[i] + 5);
          }
        }
      }

      /* bowler shoots balls */
      if (
        !grace &&
        !m.isComplete &&
        m.currentOver < MAX_OVERS &&
        batTeam.wickets < MAX_WICKETS
      ) {
        if (now - lastSpawnRef.current >= BALL_SPAWN_INTERVAL_MS) {
          lastSpawnRef.current = now;
          const ti = Math.random() < 0.5 ? 0 : 1;
          const dx = x[ti] - x[2],
            dy = y[ti] - y[2];
          const ang =
            Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.3;
          const val = getBallValue(batTeam.wickets);
          ballsRef.current.push({
            id: _nextBallId++,
            x: x[2],
            y: y[2],
            vx: Math.cos(ang) * BALL_SPEED,
            vy: Math.sin(ang) * BALL_SPEED,
            value: val,
            outType:
              val === -1
                ? OUT_TYPES[Math.floor(Math.random() * OUT_TYPES.length)]
                : "",
            radius: BALL_RADIUS,
            spawnedAt: now,
            collected: false,
          });
        }
      }

      /* ball movement & collection */
      let changed = false;
      let wicketBubble = -1;

      ballsRef.current = ballsRef.current.filter((b) => {
        if (b.collected) return false;
        if (now - b.spawnedAt > BALL_LIFETIME_MS) return false;
        b.x += b.vx * step;
        b.y += b.vy * step;
        // wall bounce
        if (b.x < WALL_PADDING + b.radius) {
          b.x = WALL_PADDING + b.radius;
          b.vx = Math.abs(b.vx);
        }
        if (b.x > CW - WALL_PADDING - b.radius) {
          b.x = CW - WALL_PADDING - b.radius;
          b.vx = -Math.abs(b.vx);
        }
        if (b.y < WALL_PADDING + b.radius) {
          b.y = WALL_PADDING + b.radius;
          b.vy = Math.abs(b.vy);
        }
        if (b.y > CH - WALL_PADDING - b.radius) {
          b.y = CH - WALL_PADDING - b.radius;
          b.vy = -Math.abs(b.vy);
        }

        // check batsmen
        for (let bi = 0; bi < 2; bi++) {
          if (dist(b.x, b.y, x[bi], y[bi]) < r[bi] + b.radius) {
            b.collected = true;
            const batP = batTeam.currentBatsmanIndices[bi];
            const bowlP =
              bowlTeam.bowlerIndices[bowlTeam.currentBowlerIndex];

            if (b.value > 0) {
              batTeam.score += b.value;
              batTeam.ballsFaced++;
              batTeam.battingStats[batP].runs += b.value;
              batTeam.battingStats[batP].balls++;
              if (b.value === 4)
                batTeam.battingStats[batP].fours++;
              if (b.value === 6)
                batTeam.battingStats[batP].sixes++;
              bowlTeam.bowlingStats[bowlP].runsConceded += b.value;
              m.currentOverRunsOnly += b.value;
              floatRef.current.push({
                id: _nextBallId++,
                x: x[bi],
                y: y[bi] - r[bi] - 10,
                text: `+${b.value}`,
                color: b.value >= 4 ? "#ffd54f" : "#81c784",
                createdAt: now,
              });
            } else {
              batTeam.wickets++;
              batTeam.ballsFaced++;
              batTeam.battingStats[batP].balls++;
              batTeam.battingStats[batP].status = "out";
              batTeam.battingStats[batP].outType = b.outType;
              bowlTeam.bowlingStats[bowlP].wickets++;
              wicketBubble = bi;
              floatRef.current.push({
                id: _nextBallId++,
                x: x[bi],
                y: y[bi] - r[bi] - 10,
                text: `OUT! (${b.outType})`,
                color: "#ef5350",
                createdAt: now,
              });
            }

            m.thisOverBalls = [...m.thisOverBalls, b.value];
            m.ballsInCurrentOver++;
            bowlTeam.bowlingStats[bowlP].ballsInOver++;
            changed = true;

            // over completion
            if (m.ballsInCurrentOver >= BALLS_PER_OVER) {
              bowlTeam.bowlingStats[bowlP].overs++;
              if (m.currentOverRunsOnly === 0)
                bowlTeam.bowlingStats[bowlP].maidens++;
              bowlTeam.bowlingStats[bowlP].ballsInOver = 0;
              m.currentOver++;
              m.ballsInCurrentOver = 0;
              m.thisOverBalls = [];
              m.currentOverRunsOnly = 0;
              bowlTeam.currentBowlerIndex = pickNextBowler(
                bowlTeam,
                bowlTeam.currentBowlerIndex
              );
              const nb =
                bowlTeam.bowlerIndices[
                  bowlTeam.currentBowlerIndex
                ];
              namesRef.current[2] =
                bowlTeam.playing11[nb]?.name ?? "?";
            }
            return false;
          }
        }
        return true;
      });

      /* new batsman after wicket */
      if (wicketBubble >= 0) {
        if (
          batTeam.nextBatsmanIndex < 11 &&
          batTeam.wickets < MAX_WICKETS
        ) {
          batTeam.currentBatsmanIndices[wicketBubble] =
            batTeam.nextBatsmanIndex;
          batTeam.battingStats[batTeam.nextBatsmanIndex].status =
            "batting";
          batTeam.nextBatsmanIndex++;
          namesRef.current[wicketBubble] =
            batTeam.playing11[
              batTeam.currentBatsmanIndices[wicketBubble]
            ]?.name ?? "?";
        }
      }

      /* innings / match end */
      if (changed) {
        // 2nd innings chase
        if (
          m.innings === 2 &&
          m.target !== null &&
          batTeam.score >= m.target
        ) {
          endMatch(batTeam.team.shortName);
        } else if (
          batTeam.wickets >= MAX_WICKETS ||
          m.currentOver >= MAX_OVERS
        ) {
          if (m.innings === 1) {
            switchInnings();
          } else {
            if (batTeam.score >= (m.target ?? Infinity))
              endMatch(batTeam.team.shortName);
            else if (batTeam.score === m.firstInningsScore)
              endMatch("Tie!");
            else endMatch(bowlTeam.team.shortName);
          }
        }
      }

      /* floating cleanup */
      floatRef.current = floatRef.current.filter(
        (f) => now - f.createdAt < 1500
      );

      /* sync react */
      if ((changed || wicketBubble >= 0) && !mRef.current.isComplete) {
        setTeams([{ ...tRef.current[0] }, { ...tRef.current[1] }]);
        setMatchState({ ...mRef.current });
      }

      /* ═════════ CANVAS RENDERING ═════════ */
      ctx.fillStyle = "#0d0d0d";
      ctx.fillRect(0, 0, CW, CH);

      // border
      ctx.strokeStyle = batTeam.team.primaryColor + "66";
      ctx.lineWidth = 3;
      ctx.strokeRect(
        WALL_PADDING,
        WALL_PADDING,
        CW - 2 * WALL_PADDING,
        CH - 2 * WALL_PADDING
      );

      // pitch strip
      const pw = 60,
        ph = CH * 0.5;
      const px = CW / 2 - pw / 2,
        py = CH / 2 - ph / 2;
      ctx.fillStyle = "rgba(194,178,128,0.12)";
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = "rgba(194,178,128,0.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, pw, ph);
      ctx.strokeStyle = "rgba(255,255,255,0.1)";
      ctx.beginPath();
      ctx.moveTo(px, py + 30);
      ctx.lineTo(px + pw, py + 30);
      ctx.moveTo(px, py + ph - 30);
      ctx.lineTo(px + pw, py + ph - 30);
      ctx.stroke();

      // spikes
      if (spikeOn) {
        for (const s of spikes) {
          const tx = s.x + s.nx * spikeSize,
            ty = s.y + s.ny * spikeSize;
          const ppx = -s.ny,
            ppy = s.nx,
            hb = spikeSize / 2;
          ctx.beginPath();
          ctx.moveTo(s.x + ppx * hb, s.y + ppy * hb);
          ctx.lineTo(tx, ty);
          ctx.lineTo(s.x - ppx * hb, s.y - ppy * hb);
          ctx.closePath();
          ctx.fillStyle = "#fff";
          ctx.fill();
        }
      }

      // cricket balls
      for (const b of ballsRef.current) {
        if (b.collected) continue;
        const bc = BALL_COLORS[b.value] ?? "#fff";
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius + 4, 0, Math.PI * 2);
        ctx.fillStyle =
          b.value === -1
            ? "rgba(239,83,80,0.3)"
            : "rgba(255,255,255,0.15)";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        const gr = ctx.createRadialGradient(
          b.x - 3,
          b.y - 3,
          2,
          b.x,
          b.y,
          b.radius
        );
        gr.addColorStop(0, "#fff");
        gr.addColorStop(1, bc);
        ctx.fillStyle = gr;
        ctx.fill();
        ctx.strokeStyle =
          b.value === -1 ? "#c62828" : "rgba(0,0,0,0.4)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = b.value === -1 ? "#fff" : "#000";
        ctx.font = "bold 13px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(BALL_LABELS[b.value] ?? "?", b.x, b.y);
      }

      // bubbles
      for (let i = 0; i < n; i++) {
        const bx = x[i],
          by = y[i],
          br = r[i];
        const nm = namesRef.current[i] ?? "?";
        const tc =
          i < 2
            ? batTeam.team.primaryColor
            : bowlTeam.team.primaryColor;

        ctx.beginPath();
        ctx.arc(bx, by, br + 5, 0, Math.PI * 2);
        ctx.strokeStyle = tc;
        ctx.lineWidth = 3;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        const bg = ctx.createRadialGradient(
          bx - br * 0.3,
          by - br * 0.3,
          br * 0.1,
          bx,
          by,
          br
        );
        bg.addColorStop(0, tc + "cc");
        bg.addColorStop(1, tc + "88");
        ctx.fillStyle = bg;
        ctx.fill();

        ctx.fillStyle = "#fff";
        ctx.font = `bold ${br > 30 ? 18 : 12}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(getInitials(nm), bx, by);

        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.4)";
        ctx.lineWidth = 1;
        ctx.stroke();

        if (br >= 15) {
          const lbl =
            i < 2
              ? `🏏 ${nm.split(" ").pop()}`
              : `🎳 ${nm.split(" ").pop()}`;
          ctx.fillStyle = "#fff";
          ctx.font = "bold 10px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(lbl, bx, by + br + 16);
        }
      }

      // floating texts
      for (const f of floatRef.current) {
        const age = now - f.createdAt;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - age / 1500);
        ctx.fillStyle = f.color;
        ctx.font = "bold 20px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(f.text, f.x, f.y - age * 0.04);
        ctx.restore();
      }

      if (isRunning && !m.isComplete)
        animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [
    isRunning,
    speedMul,
    spikeOn,
    spikes,
    canvasW,
    canvasH,
    detectSpikeHit,
    spikeSize,
    endMatch,
    switchInnings,
    pickNextBowler,
  ]);

  /* reset */
  const resetMatch = () => {
    setIsRunning(false);
    setGameStarted(false);
    const freshMatch: MatchState = {
      innings: 1,
      ballsInCurrentOver: 0,
      currentOver: 0,
      target: null,
      isComplete: false,
      winner: null,
      winMargin: null,
      potm: null,
      matchEndPhase: null,
      battingTeamIdx: 0,
      firstInningsScore: 0,
      thisOverBalls: [],
      currentOverRunsOnly: 0,
    };
    mRef.current = freshMatch;
    setMatchState(freshMatch);
    setTeams((p) => [
      {
        ...p[0],
        score: 0,
        wickets: 0,
        ballsFaced: 0,
        battingStats: freshBattingStats(11),
        bowlingStats: freshBowlingStats(11),
        currentBatsmanIndices: [0, 1],
        nextBatsmanIndex: 2,
        currentBowlerIndex: 0,
      },
      {
        ...p[1],
        score: 0,
        wickets: 0,
        ballsFaced: 0,
        battingStats: freshBattingStats(11),
        bowlingStats: freshBowlingStats(11),
        currentBatsmanIndices: [0, 1],
        nextBatsmanIndex: 2,
        currentBowlerIndex: 0,
      },
    ]);
    ballsRef.current = [];
    floatRef.current = [];
    cntRef.current = 0;
  };

  const fmtOv = (o: number, b: number) => `${o}.${b}`;

  /* ─── Scoreboard panel contents ─── */
  const batIdx = matchState.battingTeamIdx;
  const bowIdx = batIdx === 0 ? 1 : 0;
  const batting = teams[batIdx];
  const bowling = teams[bowIdx];

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        width: "100vw",
        background: "#111",
        overflow: "hidden",
        fontFamily: "system-ui,sans-serif",
        color: "#fff",
      }}
    >
      {/* ARENA */}
      <div style={{ flex: 1, display: "flex", position: "relative" }}>
        <div
          ref={arenaRef}
          style={{
            flex: 1,
            position: "relative",
            background: "#1a1a2e",
            overflow: "hidden",
          }}
        >
          <canvas
            ref={canvasRef}
            width={canvasW}
            height={canvasH}
            style={{
              display: "block",
              width: "100%",
              height: "100%",
              background: "#0d0d0d",
            }}
          />

          {/* Toss */}
          {showToss && tossResult && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.85)",
                zIndex: 1000,
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>🪙</div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 700,
                    color: "#ffd54f",
                  }}
                >
                  {tossResult}
                </div>
              </div>
            </div>
          )}

          {/* Innings transition */}
          {inningsTransition && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.9)",
                zIndex: 1000,
              }}
            >
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: 20,
                    color: "#ffd54f",
                    fontWeight: 700,
                    marginBottom: 8,
                  }}
                >
                  End of 1st Innings
                </div>
                <div
                  style={{
                    fontSize: 28,
                    color: "#fff",
                    fontWeight: 700,
                  }}
                >
                  {batting.team.shortName}: {batting.score}/
                  {batting.wickets}
                </div>
                <div
                  style={{
                    fontSize: 16,
                    color: "#aaa",
                    marginTop: 12,
                  }}
                >
                  {bowling.team.shortName} needs{" "}
                  {batting.score + 1} to win
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SCOREBOARD PANEL */}
        <div
          style={{
            width: 320,
            height: "100vh",
            background: "rgba(8,8,8,0.95)",
            borderLeft: "3px solid rgba(61,59,59,0.55)",
            boxSizing: "border-box",
            overflow: "auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 10,
          }}
        >
          {/* Match header */}
          <div
            style={{
              textAlign: "center",
              padding: "6px 0",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              width: "100%",
              marginBottom: 8,
            }}
          >
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: "#ffd700",
                letterSpacing: 1,
              }}
            >
              🏏 {batting.team.shortName} vs {bowling.team.shortName}
            </div>
            <div
              style={{ fontSize: 12, color: "#888", marginTop: 2 }}
            >
              {matchState.innings === 1
                ? "1st Innings"
                : "2nd Innings"}{" "}
              · {MAX_OVERS} Overs
            </div>
            {matchState.target && (
              <div
                style={{
                  fontSize: 13,
                  color: "#ef5350",
                  marginTop: 3,
                  fontWeight: 600,
                }}
              >
                Target: {matchState.target} | Need{" "}
                {Math.max(0, matchState.target - batting.score)} from{" "}
                {(MAX_OVERS - matchState.currentOver) * 6 -
                  matchState.ballsInCurrentOver}{" "}
                balls
              </div>
            )}
          </div>

          {/* Batting team */}
          <div
            style={{
              padding: 8,
              borderRadius: 8,
              background: `${batting.team.primaryColor}22`,
              border: `1px solid ${batting.team.primaryColor}44`,
              width: "100%",
              marginBottom: 6,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 6,
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg,${batting.team.primaryColor},${batting.team.secondaryColor})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 7,
                  fontWeight: 800,
                  color: batting.team.textColor,
                }}
              >
                {batting.team.shortName}
              </div>
              <span
                style={{
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                {batting.team.shortName} (Bat)
              </span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <span
                style={{
                  color: "#fff",
                  fontSize: 28,
                  fontWeight: 700,
                }}
              >
                {batting.score}/{batting.wickets}
              </span>
              <span style={{ color: "#aaa", fontSize: 14 }}>
                (
                {fmtOv(
                  matchState.currentOver,
                  matchState.ballsInCurrentOver
                )}
                )
              </span>
            </div>
            {/* Current batsmen */}
            <div
              style={{
                display: "flex",
                gap: 4,
                marginTop: 6,
                flexWrap: "wrap",
              }}
            >
              {batting.currentBatsmanIndices.map((pIdx, i) => {
                const p = batting.playing11[pIdx];
                const bs = batting.battingStats[pIdx];
                if (!p) return null;
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 3,
                      background: "rgba(0,0,0,0.3)",
                      padding: "3px 6px",
                      borderRadius: 6,
                    }}
                  >
                    <div
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: ROLE_COLORS[p.role] + "44",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 7,
                        fontWeight: 700,
                        color: ROLE_COLORS[p.role],
                      }}
                    >
                      {getInitials(p.name)}
                    </div>
                    <span style={{ color: "#ccc", fontSize: 11 }}>
                      {p.name.split(" ").pop()}: {bs.runs}({bs.balls})
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* This over */}
          {matchState.thisOverBalls.length > 0 && (
            <div
              style={{
                padding: 6,
                borderRadius: 6,
                background: "rgba(255,255,255,0.05)",
                width: "100%",
                marginBottom: 6,
              }}
            >
              <div
                style={{
                  color: "#888",
                  fontSize: 11,
                  marginBottom: 3,
                }}
              >
                This Over:
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 3,
                  flexWrap: "wrap",
                }}
              >
                {matchState.thisOverBalls.map((v, i) => (
                  <span
                    key={i}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 22,
                      height: 22,
                      borderRadius: "50%",
                      fontSize: 10,
                      fontWeight: 700,
                      background:
                        v === -1
                          ? "#ef5350"
                          : v >= 4
                          ? "#ffd54f"
                          : "rgba(255,255,255,0.1)",
                      color:
                        v === -1
                          ? "#fff"
                          : v >= 4
                          ? "#000"
                          : "#fff",
                    }}
                  >
                    {v === -1 ? "W" : v}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Bowling team */}
          <div
            style={{
              padding: 8,
              borderRadius: 8,
              background: `${bowling.team.primaryColor}11`,
              border: `1px solid ${bowling.team.primaryColor}22`,
              width: "100%",
              marginBottom: 6,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 4,
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: `linear-gradient(135deg,${bowling.team.primaryColor},${bowling.team.secondaryColor})`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 7,
                  fontWeight: 800,
                  color: bowling.team.textColor,
                }}
              >
                {bowling.team.shortName}
              </div>
              <span
                style={{
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 700,
                }}
              >
                {bowling.team.shortName} (Bowl)
              </span>
            </div>
            {matchState.innings === 2 && (
              <div style={{ color: "#aaa", fontSize: 13 }}>
                1st Inn:{" "}
                <span style={{ color: "#fff", fontWeight: 600 }}>
                  {matchState.firstInningsScore}
                </span>
              </div>
            )}
            {bowling.bowlerIndices.length > 0 && (() => {
              const bpi =
                bowling.bowlerIndices[bowling.currentBowlerIndex];
              const bp = bowling.playing11[bpi];
              const bs = bowling.bowlingStats[bpi];
              if (!bp) return null;
              return (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    marginTop: 4,
                    background: "rgba(0,0,0,0.3)",
                    padding: "3px 6px",
                    borderRadius: 6,
                  }}
                >
                  <span style={{ fontSize: 12 }}>🎳</span>
                  <div
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: "50%",
                      background: ROLE_COLORS[bp.role] + "44",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 7,
                      fontWeight: 700,
                      color: ROLE_COLORS[bp.role],
                    }}
                  >
                    {getInitials(bp.name)}
                  </div>
                  <span style={{ color: "#ccc", fontSize: 11 }}>
                    {bp.name.split(" ").pop()}: {bs.overs}.
                    {bs.ballsInOver}-{bs.runsConceded}-{bs.wickets}
                  </span>
                </div>
              );
            })()}
          </div>

          {/* Run rate */}
          <div
            style={{
              padding: 6,
              borderRadius: 6,
              background: "rgba(255,255,255,0.03)",
              textAlign: "center",
              width: "100%",
              marginBottom: 6,
            }}
          >
            <span style={{ color: "#888", fontSize: 12 }}>CRR: </span>
            <span
              style={{
                color: "#fff",
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {matchState.currentOver > 0 ||
              matchState.ballsInCurrentOver > 0
                ? (
                    batting.score /
                    (matchState.currentOver +
                      matchState.ballsInCurrentOver / 6)
                  ).toFixed(2)
                : "0.00"}
            </span>
            {matchState.target && matchState.innings === 2 && (
              <>
                <span
                  style={{
                    color: "#888",
                    fontSize: 12,
                    marginLeft: 6,
                  }}
                >
                  RRR:{" "}
                </span>
                <span
                  style={{
                    color: "#ef5350",
                    fontSize: 14,
                    fontWeight: 600,
                  }}
                >
                  {(
                    (matchState.target - batting.score) /
                    Math.max(
                      0.1,
                      MAX_OVERS -
                        matchState.currentOver -
                        matchState.ballsInCurrentOver / 6
                    )
                  ).toFixed(2)}
                </span>
              </>
            )}
          </div>

        </div>
        {/* End of SCOREBOARD PANEL */}

        {/* Match complete — full-width animated overlay (covers arena + scoreboard) */}
        {matchState.isComplete && matchState.winner && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(0,0,0,0.92)",
                zIndex: 1000,
                overflow: "auto",
              }}
            >
              <style>{`
                @keyframes matchPopIn { 0%{transform:scale(0.3);opacity:0} 60%{transform:scale(1.08);opacity:1} 100%{transform:scale(1)} }
                @keyframes matchPulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.1)} }
                @keyframes matchSlideUp { 0%{transform:translateY(40px);opacity:0} 100%{transform:translateY(0);opacity:1} }
                @keyframes matchGlow { 0%,100%{box-shadow:0 0 20px rgba(255,215,0,0.4)} 50%{box-shadow:0 0 60px rgba(255,215,0,0.8)} }
                @keyframes confettiFall { 0%{transform:translateY(-100%) rotate(0deg);opacity:1} 100%{transform:translateY(100vh) rotate(720deg);opacity:0} }
                @keyframes matchFadeIn { 0%{opacity:0} 100%{opacity:1} }
                .confetti-piece { position:absolute; width:8px; height:8px; animation:confettiFall 3s ease-in forwards; }
              `}</style>

              {/* Confetti */}
              {matchState.matchEndPhase === "winner" && Array.from({ length: 30 }).map((_, i) => (
                <div key={i} className="confetti-piece" style={{
                  left: `${Math.random() * 100}%`,
                  top: `-${Math.random() * 10}%`,
                  background: ["#ffd700", "#ff4081", "#4caf50", "#2196f3", "#ff9800", "#e040fb"][i % 6],
                  borderRadius: i % 3 === 0 ? "50%" : "0",
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${2 + Math.random() * 2}s`,
                }} />
              ))}

              {/* Phase 1: Winner */}
              {matchState.matchEndPhase === "winner" && (
                <div style={{ textAlign: "center", animation: "matchPopIn 0.6s ease-out" }}>
                  <div style={{ fontSize: 72, marginBottom: 8, animation: "matchPulse 1.5s infinite" }}>🏆</div>
                  <h1 style={{
                    color: matchState.winner === "Tie!" ? "#ffd54f" : (
                      teams.find(t => t.team.shortName === matchState.winner)?.team.primaryColor ?? "#4caf50"
                    ),
                    fontSize: 42, fontWeight: 900, margin: "0 0 8px", letterSpacing: 3,
                    textShadow: "0 0 30px rgba(255,215,0,0.6)",
                  }}>
                    {matchState.winner === "Tie!" ? "MATCH TIED!" : `${matchState.winner} WINS!`}
                  </h1>
                  <div style={{ fontSize: 22, fontWeight: 600, color: "#ffd54f", marginBottom: 16, animation: "matchSlideUp 0.8s ease-out 0.3s both" }}>
                    {matchState.winMargin}
                  </div>
                  <div style={{ display: "flex", gap: 24, justifyContent: "center", animation: "matchSlideUp 0.8s ease-out 0.5s both" }}>
                    {teams.map((tm, i) => (
                      <div key={i} style={{ padding: "12px 20px", borderRadius: 10, background: `${tm.team.primaryColor}22`, border: `2px solid ${tm.team.primaryColor}` }}>
                        <div style={{ fontSize: 14, fontWeight: 700, color: tm.team.primaryColor }}>{tm.team.shortName}</div>
                        <div style={{ fontSize: 28, fontWeight: 800, color: "#fff" }}>{tm.score}/{tm.wickets}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Phase 2: Detailed Scorecards — side-by-side, compact, no scroll */}
              {matchState.matchEndPhase === "scorecard" && (
                <div style={{ animation: "matchPopIn 0.5s ease-out", width: "96%", maxWidth: 1200, height: "92vh", display: "flex", flexDirection: "column", padding: "8px 0" }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#ffd700", letterSpacing: 3, marginBottom: 8, textAlign: "center" }}>
                    📋 MATCH SCORECARD
                  </div>
                  <div style={{ display: "flex", gap: 10, flex: 1, minHeight: 0 }}>
                    {teams.map((tm, ti) => {
                      const isWinner = matchState.winner === tm.team.shortName;
                      return (
                        <div key={ti} style={{
                          flex: 1, background: "rgba(20,20,20,0.95)", borderRadius: 10, padding: "10px 12px",
                          border: `2px solid ${isWinner ? "#ffd700" : tm.team.primaryColor + "44"}`,
                          display: "flex", flexDirection: "column", minHeight: 0, overflow: "auto",
                        }}>
                          {/* Team header */}
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, paddingBottom: 4, borderBottom: `1px solid ${tm.team.primaryColor}44` }}>
                            <div style={{
                              width: 30, height: 30, borderRadius: "50%",
                              background: `linear-gradient(135deg,${tm.team.primaryColor},${tm.team.secondaryColor})`,
                              display: "flex", alignItems: "center", justifyContent: "center",
                              fontSize: 8, fontWeight: 800, color: tm.team.textColor, flexShrink: 0,
                            }}>
                              {tm.team.shortName}
                            </div>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 700, color: tm.team.primaryColor }}>{tm.team.shortName}</div>
                              <div style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>
                                {tm.score}/{tm.wickets}
                                {isWinner && <span style={{ color: "#ffd700", fontSize: 13, marginLeft: 6 }}>🏆</span>}
                              </div>
                            </div>
                          </div>
                          {/* Batting */}
                          <div style={{ marginBottom: 6 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: "#81c784", letterSpacing: 1, marginBottom: 3 }}>🏏 BATTING</div>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                              <thead>
                                <tr>
                                  {["Batter", "R", "B", "4s", "6s", "SR"].map(h => (
                                    <th key={h} style={{ padding: "2px 4px", fontSize: 10, fontWeight: 700, color: "#888", textAlign: h === "Batter" ? "left" : "center", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {tm.playing11.map((p, i) => {
                                  const bs = tm.battingStats[i];
                                  if (bs.status === "dnb") return null;
                                  const sr = bs.balls > 0 ? ((bs.runs / bs.balls) * 100).toFixed(0) : "0";
                                  return (
                                    <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                                      <td style={{ padding: "2px 4px", fontSize: 12 }}>
                                        <span style={{ color: bs.status === "batting" ? "#fff" : "#aaa", fontWeight: bs.status === "batting" ? 700 : 400 }}>
                                          {p.name.split(" ").length > 1 ? p.name.split(" ").slice(-1)[0] : p.name}
                                        </span>
                                        {bs.status === "out" && bs.outType && <span style={{ color: "#ef5350", fontSize: 10, marginLeft: 2 }}>({bs.outType})</span>}
                                        {bs.status === "batting" && <span style={{ color: "#4caf50", fontSize: 10, marginLeft: 2 }}>*</span>}
                                      </td>
                                      <td style={{ padding: "2px 4px", textAlign: "center", fontSize: 12, fontWeight: 700, color: bs.runs >= 50 ? "#ffd700" : "#fff" }}>{bs.runs}</td>
                                      <td style={{ padding: "2px 4px", textAlign: "center", fontSize: 11, color: "#aaa" }}>{bs.balls}</td>
                                      <td style={{ padding: "2px 4px", textAlign: "center", fontSize: 11, color: bs.fours > 0 ? "#81c784" : "#555" }}>{bs.fours}</td>
                                      <td style={{ padding: "2px 4px", textAlign: "center", fontSize: 11, color: bs.sixes > 0 ? "#ffd54f" : "#555" }}>{bs.sixes}</td>
                                      <td style={{ padding: "2px 4px", textAlign: "center", fontSize: 11, color: parseFloat(sr) > 150 ? "#4caf50" : parseFloat(sr) < 80 ? "#ef5350" : "#aaa" }}>{sr}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                          {/* Bowling */}
                          <div>
                            <div style={{ fontSize: 11, fontWeight: 700, color: "#ef5350", letterSpacing: 1, marginBottom: 3 }}>🎳 BOWLING</div>
                            <table style={{ width: "100%", borderCollapse: "collapse" }}>
                              <thead>
                                <tr>
                                  {["Bowler", "O", "M", "R", "W", "Econ"].map(h => (
                                    <th key={h} style={{ padding: "2px 4px", fontSize: 10, fontWeight: 700, color: "#888", textAlign: h === "Bowler" ? "left" : "center", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {tm.bowlerIndices.map((idx) => {
                                  const p = tm.playing11[idx];
                                  const bw = tm.bowlingStats[idx];
                                  const totBalls = bw.overs * 6 + bw.ballsInOver;
                                  if (totBalls === 0 && bw.wickets === 0) return null;
                                  const econ = totBalls > 0 ? ((bw.runsConceded / totBalls) * 6).toFixed(1) : "-";
                                  return (
                                    <tr key={idx} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                                      <td style={{ padding: "2px 4px", fontSize: 12, color: "#ccc" }}>{p.name.split(" ").pop()}</td>
                                      <td style={{ padding: "2px 4px", textAlign: "center", fontSize: 11, color: "#aaa" }}>{bw.overs}.{bw.ballsInOver}</td>
                                      <td style={{ padding: "2px 4px", textAlign: "center", fontSize: 11, color: bw.maidens > 0 ? "#81c784" : "#555" }}>{bw.maidens}</td>
                                      <td style={{ padding: "2px 4px", textAlign: "center", fontSize: 12, fontWeight: 700, color: "#fff" }}>{bw.runsConceded}</td>
                                      <td style={{ padding: "2px 4px", textAlign: "center", fontSize: 12, fontWeight: 700, color: bw.wickets > 0 ? "#ef5350" : "#555" }}>{bw.wickets}</td>
                                      <td style={{ padding: "2px 4px", textAlign: "center", fontSize: 11, color: econ !== "-" && parseFloat(econ) < 7 ? "#4caf50" : econ !== "-" && parseFloat(econ) > 10 ? "#ef5350" : "#aaa" }}>{econ}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Phase 3: Player of the Match */}
              {matchState.matchEndPhase === "potm" && matchState.potm && (
                <div style={{ textAlign: "center", animation: "matchPopIn 0.6s ease-out" }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#ffd700", letterSpacing: 3, marginBottom: 12 }}>
                    ⭐ PLAYER OF THE MATCH ⭐
                  </div>
                  <div style={{
                    display: "inline-block", padding: "28px 44px", borderRadius: 16,
                    background: `linear-gradient(135deg, ${matchState.potm.teamColor}33, rgba(0,0,0,0.8))`,
                    border: `3px solid ${matchState.potm.teamColor}`, animation: "matchGlow 2s infinite", minWidth: 260,
                  }}>
                    <div style={{
                      width: 80, height: 80, borderRadius: "50%",
                      background: `linear-gradient(135deg, ${matchState.potm.teamColor}, ${matchState.potm.teamColor}88)`,
                      margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 28, fontWeight: 900, color: "#fff", border: "3px solid #ffd700",
                    }}>
                      {getInitials(matchState.potm.name)}
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 800, color: "#fff", marginBottom: 4 }}>{matchState.potm.name}</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: matchState.potm.teamColor, marginBottom: 16 }}>{matchState.potm.team}</div>
                    <div style={{ display: "flex", gap: 20, justifyContent: "center" }}>
                      {matchState.potm.batting !== "-" && (
                        <div style={{ padding: "8px 16px", borderRadius: 8, background: "rgba(76,175,80,0.15)", border: "1px solid rgba(76,175,80,0.4)" }}>
                          <div style={{ fontSize: 10, color: "#81c784", fontWeight: 600, marginBottom: 2 }}>BATTING</div>
                          <div style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>🏏 {matchState.potm.batting}</div>
                        </div>
                      )}
                      {matchState.potm.bowling !== "-" && (
                        <div style={{ padding: "8px 16px", borderRadius: 8, background: "rgba(239,83,80,0.15)", border: "1px solid rgba(239,83,80,0.4)" }}>
                          <div style={{ fontSize: 10, color: "#ef5350", fontWeight: 600, marginBottom: 2 }}>BOWLING</div>
                          <div style={{ fontSize: 18, fontWeight: 700, color: "#fff" }}>🎳 {matchState.potm.bowling}</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Phase 4: Tournament Points Table — all 10 IPL teams */}
              {matchState.matchEndPhase === "table" && (
                <div style={{ textAlign: "center", animation: "matchPopIn 0.5s ease-out", maxWidth: 700, width: "95%", maxHeight: "90vh", overflowY: "auto", padding: "10px 0" }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#ffd700", letterSpacing: 3, marginBottom: 16 }}>
                    📊 IPL 2026 POINTS TABLE
                  </div>
                  <table style={{
                    width: "100%", borderCollapse: "collapse",
                    background: "rgba(20,20,20,0.95)", borderRadius: 12, overflow: "hidden",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}>
                    <thead>
                      <tr style={{ background: "rgba(107,68,255,0.3)" }}>
                        {["#", "Team", "P", "W", "L", "T", "NRR", "Pts"].map(h => (
                          <th key={h} style={{
                            padding: "10px 6px", fontSize: 11, fontWeight: 700, color: "#ffd700",
                            textAlign: h === "Team" ? "left" : "center",
                            borderBottom: "2px solid rgba(255,215,0,0.3)",
                          }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {standings
                        .map((s) => ({ ...s, nrr: calcNRR(s) }))
                        .sort((a, b) => b.pts - a.pts || b.nrr - a.nrr)
                        .map((row, idx) => {
                          const iplTeam = IPL_TEAMS.find(t => t.shortName === row.shortName);
                          if (!iplTeam) return null;
                          const isPlaying = teams.some(t => t.team.shortName === row.shortName);
                          return (
                            <tr key={row.shortName} style={{
                              background: isPlaying ? `${iplTeam.primaryColor}15` : "transparent",
                              borderBottom: "1px solid rgba(255,255,255,0.05)",
                              transition: "background 0.3s",
                            }}>
                              <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 13, fontWeight: 700, color: idx < 4 ? "#4caf50" : "#888" }}>
                                {idx + 1}
                              </td>
                              <td style={{ padding: "8px 6px", textAlign: "left" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                  <div style={{
                                    width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                                    background: `linear-gradient(135deg,${iplTeam.primaryColor},${iplTeam.secondaryColor})`,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 7, fontWeight: 800, color: iplTeam.textColor,
                                  }}>
                                    {iplTeam.shortName}
                                  </div>
                                  <span style={{ fontSize: 13, fontWeight: 700, color: isPlaying ? iplTeam.primaryColor : "#bbb" }}>
                                    {iplTeam.shortName}
                                  </span>
                                </div>
                              </td>
                              <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 13, color: "#ccc" }}>{row.played}</td>
                              <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 13, fontWeight: 700, color: "#4caf50" }}>{row.won}</td>
                              <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 13, fontWeight: 700, color: row.lost > 0 ? "#ef5350" : "#555" }}>{row.lost}</td>
                              <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 13, color: row.tied > 0 ? "#ffd54f" : "#555" }}>{row.tied}</td>
                              <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 13, fontWeight: 600, color: row.nrr >= 0 ? "#4caf50" : "#ef5350" }}>
                                {row.played > 0 ? (row.nrr >= 0 ? "+" : "") + row.nrr.toFixed(3) : "-"}
                              </td>
                              <td style={{ padding: "8px 6px", textAlign: "center", fontSize: 15, fontWeight: 800, color: "#ffd700" }}>{row.pts}</td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                  <div style={{ marginTop: 6, fontSize: 10, color: "#666", textAlign: "center" }}>
                    Top 4 qualify for playoffs • Points persist across matches
                  </div>
                  <div style={{ marginTop: 16, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", animation: "matchSlideUp 0.5s ease-out 0.3s both" }}>
                    <button onClick={() => { resetMatch(); setTimeout(startMatch, 100); }}
                      style={{ padding: "12px 30px", background: "linear-gradient(90deg,#6b44ff,#a855f7)", border: "none", color: "#fff", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 15, letterSpacing: 1 }}>
                      🔄 Play Again
                    </button>
                    <button onClick={onBackToTeams}
                      style={{ padding: "12px 30px", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 15 }}>
                      ↩ Back to Teams
                    </button>
                    <button onClick={() => { if (confirm("Reset all tournament data? This cannot be undone.")) { onResetTournament(); } }}
                      style={{ padding: "12px 20px", background: "rgba(239,83,80,0.15)", border: "1px solid rgba(239,83,80,0.3)", color: "#ef5350", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 12 }}>
                      🗑 Reset Tournament
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      {/* CONTROLS PANEL */}
      <div
        style={{
          width: 240,
          minWidth: 200,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          marginTop: 18,
          zIndex: 41,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 240,
            background: "rgba(24,24,24,0.95)",
            borderRadius: 12,
            padding: 12,
            boxSizing: "border-box",
            maxHeight: "88vh",
            overflowY: "auto",
          }}
        >
          {/* Action buttons */}
          <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
            {!isRunning && !matchState.isComplete ? (
              <button
                onClick={gameStarted ? () => setIsRunning(true) : startMatch}
                style={{
                  flex: 1,
                  padding: "12px",
                  background: "linear-gradient(90deg,#6b44ff,#a855f7)",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 14,
                  letterSpacing: 1,
                }}
              >
                ▶ {gameStarted ? "Resume" : "Start Match"}
              </button>
            ) : (
              <button
                onClick={() => setIsRunning((r) => !r)}
                style={{
                  flex: 1,
                  padding: "12px",
                  background: isRunning ? "#ff4081" : "#6b44ff",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  cursor: "pointer",
                  fontWeight: 700,
                  fontSize: 14,
                  letterSpacing: 1,
                }}
              >
                {isRunning ? "⏸ Pause" : "▶ Resume"}
              </button>
            )}
          </div>
          <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
            <button
              onClick={onBackToTeams}
              style={{
                flex: 1,
                padding: 8,
                background: "#6b44ff",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 12,
              }}
            >
              ↩ Teams
            </button>
            <button
              onClick={resetMatch}
              style={{
                flex: 1,
                padding: 8,
                background: "#ff9800",
                color: "#000",
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                fontWeight: 600,
                fontSize: 12,
              }}
            >
              🔄 Reset
            </button>
          </div>

          {/* Test Mode toggle */}
          <div style={{ display: "flex", gap: 6, marginBottom: 10, alignItems: "center" }}>
            <label style={{
              flex: 1, display: "flex", alignItems: "center", gap: 6,
              padding: "6px 10px", borderRadius: 8, cursor: "pointer",
              background: testMode ? "rgba(255,152,0,0.2)" : "rgba(255,255,255,0.05)",
              border: `1px solid ${testMode ? "#ff9800" : "rgba(255,255,255,0.1)"}`,
            }}>
              <input type="checkbox" checked={testMode}
                onChange={(e) => {
                  const v = e.target.checked;
                  onTestModeChange(v);
                  fetch("http://localhost:5000/api/cricket/testmode", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ enabled: v }),
                  }).catch(() => {});
                }}
                style={{ marginRight: 2 }}
              />
              <span style={{ color: testMode ? "#ff9800" : "#888", fontSize: 11, fontWeight: 600 }}>
                🧪 {testMode ? "TEST MODE" : "Test Mode"}
              </span>
            </label>
          </div>

          {/* Clear Stats buttons */}
          <div style={{ display: "flex", gap: 4, marginBottom: 10, width: "100%" }}>
            <button
              onClick={() => {
                if (!confirm("Clear MAIN stats (matches + standings)?")) return;
                fetch("http://localhost:5000/api/cricket/clear/main", { method: "DELETE" }).catch(() => {});
                localStorage.removeItem("ipl_brawl_tournament_main");
                if (!testMode) onResetTournament();
              }}
              style={{ flex: 1, padding: "5px 4px", fontSize: 10, fontWeight: 600, border: "none", borderRadius: 6, cursor: "pointer", background: "rgba(239,83,80,0.15)", color: "#ef5350" }}
            >🗑 Main</button>
            <button
              onClick={() => {
                if (!confirm("Clear TEST stats (matches + standings)?")) return;
                fetch("http://localhost:5000/api/cricket/clear/test", { method: "DELETE" }).catch(() => {});
                localStorage.removeItem("ipl_brawl_tournament_test");
                if (testMode) onResetTournament();
              }}
              style={{ flex: 1, padding: "5px 4px", fontSize: 10, fontWeight: 600, border: "none", borderRadius: 6, cursor: "pointer", background: "rgba(255,152,0,0.15)", color: "#ff9800" }}
            >🗑 Test</button>
            <button
              onClick={() => {
                if (!confirm("Clear ALL stats (main + test)?")) return;
                fetch("http://localhost:5000/api/cricket/clear/both", { method: "DELETE" }).catch(() => {});
                localStorage.removeItem("ipl_brawl_tournament_main");
                localStorage.removeItem("ipl_brawl_tournament_test");
                onResetTournament();
              }}
              style={{ flex: 1, padding: "5px 4px", fontSize: 10, fontWeight: 600, border: "none", borderRadius: 6, cursor: "pointer", background: "rgba(239,83,80,0.25)", color: "#ff5252" }}
            >🗑 Both</button>
          </div>

          {/* Auto / Manual phase toggle */}
          <div style={{ display: "flex", gap: 6, marginBottom: 10, alignItems: "center" }}>
            <button
              onClick={() => setAutoPhase(true)}
              style={{
                flex: 1, padding: "6px", fontSize: 11, fontWeight: 700,
                border: "none", borderRadius: "8px 0 0 8px", cursor: "pointer",
                background: autoPhase ? "#4caf50" : "rgba(255,255,255,0.08)",
                color: autoPhase ? "#fff" : "#888",
              }}
            >
              Auto (5s)
            </button>
            <button
              onClick={() => setAutoPhase(false)}
              style={{
                flex: 1, padding: "6px", fontSize: 11, fontWeight: 700,
                border: "none", borderRadius: "0 8px 8px 0", cursor: "pointer",
                background: !autoPhase ? "#6b44ff" : "rgba(255,255,255,0.08)",
                color: !autoPhase ? "#fff" : "#888",
              }}
            >
              Manual
            </button>
          </div>

          {/* Next Phase button (manual mode or always visible during end phases) */}
          {matchState.isComplete && matchState.matchEndPhase && matchState.matchEndPhase !== "table" && (
            <button
              onClick={advancePhase}
              style={{
                width: "100%", padding: "10px", marginBottom: 10,
                background: "linear-gradient(90deg,#6b44ff,#a855f7)",
                color: "#fff", border: "none", borderRadius: 8,
                cursor: "pointer", fontWeight: 700, fontSize: 13, letterSpacing: 1,
              }}
            >
              Next Phase →
            </button>
          )}

          <button
            onClick={() => setShowSettings(!showSettings)}
            style={{
              width: "100%",
              padding: 8,
              marginBottom: 10,
              background: showSettings
                ? "#4caf50"
                : "rgba(255,255,255,0.08)",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              fontWeight: 600,
              fontSize: 12,
            }}
          >
            ⚙️ {showSettings ? "Hide Settings" : "Settings"}
          </button>

          {showSettings && (
            <div>
              <div
                style={{
                  color: "#6b44ff",
                  fontWeight: 700,
                  fontSize: 11,
                  letterSpacing: 1,
                  marginBottom: 6,
                }}
              >
                ⚙ GAMEPLAY
              </div>
              <CSection title="Speed" icon="⚡" color="#6b44ff">
                <label
                  style={{
                    color: "#ccc",
                    fontSize: 12,
                    display: "block",
                    marginBottom: 4,
                  }}
                >
                  Multiplier:{" "}
                  <span style={{ color: "#6b44ff", fontWeight: 600 }}>
                    {speedMul.toFixed(1)}x
                  </span>
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={5}
                  step={0.1}
                  value={speedMul}
                  onChange={(e) => setSpeedMul(parseFloat(e.target.value))}
                  style={{ width: "100%", cursor: "pointer" }}
                />
              </CSection>
              <CSection title="Spikes" icon="🔺" color="#ff9800">
                <label style={{ color: "#ccc", fontSize: 12 }}>
                  <input
                    type="checkbox"
                    checked={spikeOn}
                    onChange={() => setSpikeOn((s) => !s)}
                    style={{ marginRight: 6 }}
                  />
                  Enable spikes
                </label>
                {spikeOn && (
                  <>
                    <label
                      style={{
                        color: "#ccc",
                        fontSize: 12,
                        display: "block",
                        marginTop: 6,
                        marginBottom: 4,
                      }}
                    >
                      Count:{" "}
                      <span style={{ color: "#fff", fontWeight: 600 }}>
                        {spikeCount}
                      </span>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={20}
                      step={1}
                      value={spikeCount}
                      onChange={(e) =>
                        setSpikeCount(parseInt(e.target.value))
                      }
                      style={{
                        width: "100%",
                        cursor: "pointer",
                        marginBottom: 8,
                      }}
                    />
                    <label
                      style={{
                        color: "#ccc",
                        fontSize: 12,
                        display: "block",
                        marginBottom: 4,
                      }}
                    >
                      Size:{" "}
                      <span style={{ color: "#fff", fontWeight: 600 }}>
                        {spikeSize}px
                      </span>
                    </label>
                    <input
                      type="range"
                      min={10}
                      max={80}
                      step={1}
                      value={spikeSize}
                      onChange={(e) =>
                        setSpikeSize(parseInt(e.target.value))
                      }
                      style={{ width: "100%", cursor: "pointer" }}
                    />
                  </>
                )}
              </CSection>
              <div
                style={{
                  background: "rgba(255,255,255,0.05)",
                  borderRadius: 8,
                  padding: 10,
                  fontSize: 10,
                  color: "#aaa",
                  lineHeight: 1.8,
                  marginTop: 8,
                }}
              >
                <div>• 3 bubbles: 2 batsmen + 1 bowler</div>
                <div>• Ball values: 1,2,3,4,6 or W</div>
                <div>• Only bowlers &amp; all-rounders bowl</div>
                <div>• Max 4 overs per bowler</div>
                <div>• 6 balls/over, {MAX_OVERS} overs/innings</div>
                <div>• 10 wickets = all out</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* Collapsible Section */
const CSection: React.FC<{
  title: string;
  icon: string;
  color: string;
  children: React.ReactNode;
}> = ({ title, icon, color, children }) => {
  const [open, setOpen] = useState(true);
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.05)",
        borderRadius: 8,
        marginBottom: 6,
        border: "1px solid rgba(255,255,255,0.1)",
        overflow: "hidden",
      }}
    >
      <div
        onClick={() => setOpen((o) => !o)}
        style={{
          padding: 10,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: open ? `${color}33` : "transparent",
          transition: "background 0.2s",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <span style={{ fontSize: 16 }}>{icon}</span>
          <span style={{ color: "#fff", fontWeight: 600, fontSize: 13 }}>
            {title}
          </span>
        </div>
        <span style={{ color: "#999", fontSize: 11 }}>
          {open ? "▼" : "▶"}
        </span>
      </div>
      {open && (
        <div style={{ padding: "0 10px 10px 10px" }}>{children}</div>
      )}
    </div>
  );
};

export default CricketPage;
