import React, { useEffect, useRef, useState } from "react";
import { FootballPlayer, FootballTeam, PlayerPosition } from "../types/football";

type TeamSide = "home" | "away";

interface MatchResult {
  winner: TeamSide | "draw";
  goals: number;
  scoreline: string;
  stats: {
    homeShots: number;
    awayShots: number;
    homeShotsOnTarget: number;
    awayShotsOnTarget: number;
    goals: GoalEvent[];
  };
}

interface Props {
  homeTeam: FootballTeam;
  awayTeam: FootballTeam;
  homeSquad?: FootballPlayer[];
  awaySquad?: FootballPlayer[];
  homeFormation?: string;
  awayFormation?: string;
  onMatchEnd?: (result: MatchResult) => void;
}

interface PlayerBubble {
  id: string;
  team: TeamSide;
  player: FootballPlayer;
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  role: PlayerPosition;
  hasBall: boolean;
  intent: "shape" | "press" | "support" | "run";
}

interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  holderId: string | null;
  targetId: string | null;
  lastTouchId: string | null;
  mode: "held" | "pass" | "shot" | "loose";
}

interface GoalEvent {
  minute: number;
  team: TeamSide;
  player: string;
}

interface GameState {
  homeScore: number;
  awayScore: number;
  timePassed: number;
  possession: TeamSide;
  homePlayers: PlayerBubble[];
  awayPlayers: PlayerBubble[];
  ball: BallState;
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homePossessionTicks: number;
  awayPossessionTicks: number;
  matchEnded: boolean;
  goals: GoalEvent[];
  goalFlash: { text: string; until: number } | null;
  nextDecisionAt: number;
}

const PITCH_WIDTH = 1200;
const PITCH_HEIGHT = 620;
const MARGIN = 64;
const HUD_HEIGHT = 74;
const CANVAS_WIDTH = PITCH_WIDTH + MARGIN * 2;
const CANVAS_HEIGHT = PITCH_HEIGHT + MARGIN * 2 + HUD_HEIGHT;

const PLAYER_RADIUS = 17;
const BALL_RADIUS = 8;
const MATCH_DURATION = 180000;
const GOAL_HEIGHT = 170;
const GOAL_DEPTH = 42;
const GOAL_TOP = MARGIN + PITCH_HEIGHT / 2 - GOAL_HEIGHT / 2;
const GOAL_BOTTOM = MARGIN + PITCH_HEIGHT / 2 + GOAL_HEIGHT / 2;
const LEFT_GOAL_X = MARGIN;
const RIGHT_GOAL_X = MARGIN + PITCH_WIDTH;

const ROLE_ORDER: PlayerPosition[] = ["GK", "DEF", "MID", "FWD"];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const distance = (x1: number, y1: number, x2: number, y2: number) => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy) || 0.0001;
};

const moveToward = (bubble: PlayerBubble, targetX: number, targetY: number, speed: number) => {
  const dx = targetX - bubble.x;
  const dy = targetY - bubble.y;
  const d = Math.sqrt(dx * dx + dy * dy) || 1;
  const desiredVx = (dx / d) * speed;
  const desiredVy = (dy / d) * speed;
  bubble.vx += (desiredVx - bubble.vx) * 0.16;
  bubble.vy += (desiredVy - bubble.vy) * 0.16;
};

const keepInsidePitch = (bubble: PlayerBubble) => {
  const minX = MARGIN + PLAYER_RADIUS;
  const maxX = MARGIN + PITCH_WIDTH - PLAYER_RADIUS;
  const minY = MARGIN + PLAYER_RADIUS;
  const maxY = MARGIN + PITCH_HEIGHT - PLAYER_RADIUS;
  bubble.x = clamp(bubble.x, minX, maxX);
  bubble.y = clamp(bubble.y, minY, maxY);
};

const getSquad = (team: FootballTeam, selected?: FootballPlayer[]) =>
  selected && selected.length === 11 ? selected : team.players.slice(0, 11);

const sortSquadForFormation = (players: FootballPlayer[]) =>
  [...players].sort((a, b) => {
    const roleDiff = ROLE_ORDER.indexOf(a.position) - ROLE_ORDER.indexOf(b.position);
    return roleDiff || a.jersey - b.jersey;
  });

const parseFormation = (formation?: string) => {
  const numbers = (formation || "4-3-3")
    .split("-")
    .map((part) => Number(part))
    .filter((value) => Number.isFinite(value) && value > 0);
  const defenders = numbers[0] || 4;
  const forwards = numbers[numbers.length - 1] || 3;
  const midfielders = Math.max(1, 10 - defenders - forwards);
  return { defenders, midfielders, forwards };
};

const distributeY = (count: number) => {
  if (count <= 1) return [MARGIN + PITCH_HEIGHT / 2];
  const top = MARGIN + PITCH_HEIGHT * 0.18;
  const bottom = MARGIN + PITCH_HEIGHT * 0.82;
  return Array.from({ length: count }, (_, index) => top + ((bottom - top) * index) / (count - 1));
};

const buildFormationSlots = (formation: string | undefined, side: TeamSide) => {
  const isHome = side === "home";
  const direction = isHome ? 1 : -1;
  const { defenders, midfielders, forwards } = parseFormation(formation);
  const slotGroups = [
    { role: "GK" as PlayerPosition, count: 1, x: isHome ? 82 : PITCH_WIDTH - 82 },
    { role: "DEF" as PlayerPosition, count: defenders, x: isHome ? PITCH_WIDTH * 0.22 : PITCH_WIDTH * 0.78 },
    { role: "MID" as PlayerPosition, count: midfielders, x: isHome ? PITCH_WIDTH * 0.47 : PITCH_WIDTH * 0.53 },
    { role: "FWD" as PlayerPosition, count: forwards, x: isHome ? PITCH_WIDTH * 0.74 : PITCH_WIDTH * 0.26 },
  ];

  return slotGroups.flatMap((group) =>
    distributeY(group.count).map((y) => ({
      role: group.role,
      x: MARGIN + group.x + (Math.random() - 0.5) * 8 * direction,
      y,
    }))
  );
};

const makeTeamBubbles = (
  team: FootballTeam,
  side: TeamSide,
  formation: string | undefined,
  selected?: FootballPlayer[]
): PlayerBubble[] => {
  const players = sortSquadForFormation(getSquad(team, selected));
  const slots = buildFormationSlots(formation, side);

  return slots.slice(0, 11).map((slot, index) => {
    const player =
      players.find((candidate) => candidate.position === slot.role && !players.slice(0, index).includes(candidate)) ||
      players[index] ||
      players[players.length - 1];

    return {
      id: `${side}-${player.id}-${index}`,
      team: side,
      player,
      x: slot.x,
      y: slot.y,
      vx: 0,
      vy: 0,
      homeX: slot.x,
      homeY: slot.y,
      role: slot.role,
      hasBall: false,
      intent: "shape",
    };
  });
};

const playerSpeed = (player: FootballPlayer, intent: PlayerBubble["intent"]) => {
  const base = 1.25 + (player.pace / 100) * 2.1;
  if (intent === "press" || intent === "run") return base * 1.25;
  if (intent === "support") return base * 1.05;
  return base * 0.78;
};

const goalCenterFor = (team: TeamSide) => ({
  x: team === "home" ? RIGHT_GOAL_X + GOAL_DEPTH : LEFT_GOAL_X - GOAL_DEPTH,
  y: MARGIN + PITCH_HEIGHT / 2,
});

const opponentGoalLineFor = (team: TeamSide) => (team === "home" ? RIGHT_GOAL_X : LEFT_GOAL_X);

const findPlayer = (state: GameState, id: string | null) => {
  if (!id) return null;
  return [...state.homePlayers, ...state.awayPlayers].find((player) => player.id === id) || null;
};

const teamPlayers = (state: GameState, team: TeamSide) => (team === "home" ? state.homePlayers : state.awayPlayers);

const opposingPlayers = (state: GameState, team: TeamSide) => (team === "home" ? state.awayPlayers : state.homePlayers);

const nearestToBall = (players: PlayerBubble[], ball: BallState) =>
  players.reduce(
    (best, player) => {
      const d = distance(player.x, player.y, ball.x, ball.y);
      return d < best.distance ? { player, distance: d } : best;
    },
    { player: players[0], distance: Number.POSITIVE_INFINITY }
  );

const choosePassTarget = (state: GameState, holder: PlayerBubble) => {
  const mates = teamPlayers(state, holder.team).filter((mate) => mate.id !== holder.id);
  const direction = holder.team === "home" ? 1 : -1;
  const goal = goalCenterFor(holder.team);

  return mates
    .map((mate) => {
      const forwardBonus = (mate.x - holder.x) * direction * 0.45;
      const spacing = Math.min(140, distance(holder.x, holder.y, mate.x, mate.y)) * 0.35;
      const goalBonus = Math.max(0, 500 - distance(mate.x, mate.y, goal.x, goal.y)) * 0.18;
      const pressurePenalty = Math.min(
        ...opposingPlayers(state, holder.team).map((opponent) => distance(opponent.x, opponent.y, mate.x, mate.y))
      );
      return { mate, score: forwardBonus + spacing + goalBonus + pressurePenalty * 0.4 + Math.random() * 80 };
    })
    .sort((a, b) => b.score - a.score)[0]?.mate;
};

const setBallToPlayer = (state: GameState, player: PlayerBubble) => {
  [...state.homePlayers, ...state.awayPlayers].forEach((bubble) => {
    bubble.hasBall = bubble.id === player.id;
  });
  state.possession = player.team;
  state.ball.holderId = player.id;
  state.ball.targetId = null;
  state.ball.lastTouchId = player.id;
  state.ball.mode = "held";
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.x = player.x + (player.team === "home" ? PLAYER_RADIUS + 8 : -PLAYER_RADIUS - 8);
  state.ball.y = player.y;
};

const startPass = (state: GameState, from: PlayerBubble, to: PlayerBubble) => {
  const d = distance(from.x, from.y, to.x, to.y);
  const speed = 8.5 + from.player.passing / 18;
  state.ball.holderId = null;
  state.ball.targetId = to.id;
  state.ball.lastTouchId = from.id;
  state.ball.mode = "pass";
  state.ball.vx = ((to.x - state.ball.x) / d) * speed;
  state.ball.vy = ((to.y - state.ball.y) / d) * speed;
  from.hasBall = false;
  state.nextDecisionAt = state.timePassed + 650 + Math.random() * 650;
};

const startShot = (state: GameState, shooter: PlayerBubble) => {
  const goal = goalCenterFor(shooter.team);
  const aimError = (Math.random() - 0.5) * (150 - shooter.player.shooting);
  const targetY = clamp(goal.y + aimError, GOAL_TOP + 8, GOAL_BOTTOM - 8);
  const d = distance(shooter.x, shooter.y, goal.x, targetY);
  const speed = 12 + shooter.player.shooting / 14;

  state.ball.holderId = null;
  state.ball.targetId = null;
  state.ball.lastTouchId = shooter.id;
  state.ball.mode = "shot";
  state.ball.vx = ((goal.x - state.ball.x) / d) * speed;
  state.ball.vy = ((targetY - state.ball.y) / d) * speed;
  shooter.hasBall = false;

  if (shooter.team === "home") state.homeShots += 1;
  else state.awayShots += 1;
};

const resetAfterGoal = (state: GameState, concedingTeam: TeamSide) => {
  const starter = teamPlayers(state, concedingTeam).find((player) => player.role === "FWD") || teamPlayers(state, concedingTeam)[0];
  state.homePlayers.forEach((player) => {
    player.x = player.homeX;
    player.y = player.homeY;
    player.vx = 0;
    player.vy = 0;
  });
  state.awayPlayers.forEach((player) => {
    player.x = player.homeX;
    player.y = player.homeY;
    player.vx = 0;
    player.vy = 0;
  });
  setBallToPlayer(state, starter);
  state.nextDecisionAt = state.timePassed + 1000;
};

const createInitialState = (
  homeTeam: FootballTeam,
  awayTeam: FootballTeam,
  homeSquad: FootballPlayer[] | undefined,
  awaySquad: FootballPlayer[] | undefined,
  homeFormation: string | undefined,
  awayFormation: string | undefined
): GameState => {
  const homePlayers = makeTeamBubbles(homeTeam, "home", homeFormation, homeSquad);
  const awayPlayers = makeTeamBubbles(awayTeam, "away", awayFormation, awaySquad);
  const starter = homePlayers.find((player) => player.role === "FWD") || homePlayers[0];
  const state: GameState = {
    homeScore: 0,
    awayScore: 0,
    timePassed: 0,
    possession: "home",
    homePlayers,
    awayPlayers,
    ball: {
      x: MARGIN + PITCH_WIDTH / 2,
      y: MARGIN + PITCH_HEIGHT / 2,
      vx: 0,
      vy: 0,
      holderId: null,
      targetId: null,
      lastTouchId: null,
      mode: "loose",
    },
    homeShots: 0,
    awayShots: 0,
    homeShotsOnTarget: 0,
    awayShotsOnTarget: 0,
    homePossessionTicks: 0,
    awayPossessionTicks: 0,
    matchEnded: false,
    goals: [],
    goalFlash: null,
    nextDecisionAt: 900,
  };
  setBallToPlayer(state, starter);
  return state;
};

export const FootballArena: React.FC<Props> = ({
  homeTeam,
  awayTeam,
  homeSquad,
  awaySquad,
  homeFormation,
  awayFormation,
  onMatchEnd,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);
  const matchEndedNotifiedRef = useRef(false);
  const gameStateRef = useRef<GameState>(
    createInitialState(homeTeam, awayTeam, homeSquad, awaySquad, homeFormation, awayFormation)
  );
  const [matchState, setMatchState] = useState(gameStateRef.current);

  useEffect(() => {
    gameStateRef.current = createInitialState(homeTeam, awayTeam, homeSquad, awaySquad, homeFormation, awayFormation);
    setMatchState(gameStateRef.current);
    matchEndedNotifiedRef.current = false;
    lastTimeRef.current = 0;
  }, [homeTeam, awayTeam, homeSquad, awaySquad, homeFormation, awayFormation]);

  const updatePlayers = (state: GameState) => {
    const holder = findPlayer(state, state.ball.holderId);
    const activeTeam = state.possession;
    const ballCarrierX = holder?.x || state.ball.x;
    const attackDirection = activeTeam === "home" ? 1 : -1;

    [...state.homePlayers, ...state.awayPlayers].forEach((player) => {
      const isPossessionTeam = player.team === activeTeam;
      const rolePush =
        player.role === "FWD" ? 112 : player.role === "MID" ? 64 : player.role === "DEF" ? 22 : 0;
      let targetX = player.homeX;
      let targetY = player.homeY;

      player.intent = "shape";

      if (player.id === state.ball.holderId) {
        const goal = goalCenterFor(player.team);
        targetX = goal.x - attackDirection * 120;
        targetY = goal.y + Math.sin(state.timePassed / 450) * 55;
        player.intent = "run";
      } else if (isPossessionTeam) {
        const laneOffset = player.role === "FWD" ? 75 : player.role === "MID" ? 35 : 10;
        targetX = player.homeX + attackDirection * rolePush + (ballCarrierX - (MARGIN + PITCH_WIDTH / 2)) * 0.12;
        targetY = player.homeY + Math.sin((state.timePassed + player.player.jersey * 173) / 700) * laneOffset;
        player.intent = "support";

        if (state.ball.targetId === player.id) {
          targetX = state.ball.x;
          targetY = state.ball.y;
          player.intent = "run";
        }
      } else {
        const nearest = nearestToBall(teamPlayers(state, player.team), state.ball).player;
        if (nearest?.id === player.id || distance(player.x, player.y, state.ball.x, state.ball.y) < 125) {
          targetX = state.ball.x;
          targetY = state.ball.y;
          player.intent = "press";
        } else {
          targetX = player.homeX + attackDirection * -42;
          targetY = player.homeY + (state.ball.y - (MARGIN + PITCH_HEIGHT / 2)) * 0.08;
        }
      }

      moveToward(player, targetX, targetY, playerSpeed(player.player, player.intent));
      player.x += player.vx;
      player.y += player.vy;
      player.vx *= 0.88;
      player.vy *= 0.88;
      keepInsidePitch(player);
    });
  };

  const separatePlayers = (state: GameState) => {
    const players = [...state.homePlayers, ...state.awayPlayers];
    for (let i = 0; i < players.length; i += 1) {
      for (let j = i + 1; j < players.length; j += 1) {
        const a = players[i];
        const b = players[j];
        const d = distance(a.x, a.y, b.x, b.y);
        const minDistance = PLAYER_RADIUS * 2 + 4;
        if (d < minDistance) {
          const overlap = (minDistance - d) / 2;
          const ux = (b.x - a.x) / d;
          const uy = (b.y - a.y) / d;
          a.x -= ux * overlap;
          a.y -= uy * overlap;
          b.x += ux * overlap;
          b.y += uy * overlap;
          keepInsidePitch(a);
          keepInsidePitch(b);
        }
      }
    }
  };

  const updateBall = (state: GameState) => {
    const holder = findPlayer(state, state.ball.holderId);
    if (holder) {
      state.ball.x = holder.x + (holder.team === "home" ? PLAYER_RADIUS + 8 : -PLAYER_RADIUS - 8);
      state.ball.y = holder.y;
      state.ball.vx = holder.vx;
      state.ball.vy = holder.vy;
      return;
    }

    state.ball.x += state.ball.vx;
    state.ball.y += state.ball.vy;
    state.ball.vx *= state.ball.mode === "shot" ? 0.992 : 0.985;
    state.ball.vy *= state.ball.mode === "shot" ? 0.992 : 0.985;

    if (state.ball.y < MARGIN + BALL_RADIUS || state.ball.y > MARGIN + PITCH_HEIGHT - BALL_RADIUS) {
      state.ball.y = clamp(state.ball.y, MARGIN + BALL_RADIUS, MARGIN + PITCH_HEIGHT - BALL_RADIUS);
      state.ball.vy *= -0.72;
      state.ball.mode = "loose";
    }

    const insideGoalMouth = state.ball.y > GOAL_TOP && state.ball.y < GOAL_BOTTOM;
    if (state.ball.x > RIGHT_GOAL_X && insideGoalMouth && state.ball.mode === "shot") {
      recordGoal(state, "home");
      return;
    }
    if (state.ball.x < LEFT_GOAL_X && insideGoalMouth && state.ball.mode === "shot") {
      recordGoal(state, "away");
      return;
    }

    if (state.ball.x < MARGIN + BALL_RADIUS || state.ball.x > MARGIN + PITCH_WIDTH - BALL_RADIUS) {
      state.ball.x = clamp(state.ball.x, MARGIN + BALL_RADIUS, MARGIN + PITCH_WIDTH - BALL_RADIUS);
      state.ball.vx *= -0.52;
      state.ball.mode = "loose";
    }
  };

  const resolveTouches = (state: GameState) => {
    if (state.ball.holderId) return;

    const allPlayers = [...state.homePlayers, ...state.awayPlayers];
    const nearest = allPlayers.reduce(
      (best, player) => {
        const d = distance(player.x, player.y, state.ball.x, state.ball.y);
        return d < best.distance ? { player, distance: d } : best;
      },
      { player: allPlayers[0], distance: Number.POSITIVE_INFINITY }
    );

    if (nearest.distance < PLAYER_RADIUS + BALL_RADIUS + 8) {
      setBallToPlayer(state, nearest.player);
      state.nextDecisionAt = state.timePassed + 360 + Math.random() * 620;
    }
  };

  const makeDecision = (state: GameState) => {
    const holder = findPlayer(state, state.ball.holderId);
    if (!holder || state.timePassed < state.nextDecisionAt) return;

    const goalLine = opponentGoalLineFor(holder.team);
    const distanceToGoal = Math.abs(goalLine - holder.x);
    const central = holder.y > GOAL_TOP - 85 && holder.y < GOAL_BOTTOM + 85;
    const shouldShoot =
      distanceToGoal < (holder.role === "FWD" ? 315 : 225) &&
      central &&
      Math.random() < 0.45 + holder.player.shooting / 220;

    if (shouldShoot) {
      startShot(state, holder);
      state.nextDecisionAt = state.timePassed + 1200;
      return;
    }

    const target = choosePassTarget(state, holder);
    if (target) {
      startPass(state, holder, target);
      return;
    }

    state.nextDecisionAt = state.timePassed + 500;
  };

  const recordGoal = (state: GameState, scoringTeam: TeamSide) => {
    const scorer = findPlayer(state, state.ball.lastTouchId) || teamPlayers(state, scoringTeam)[0];
    if (scoringTeam === "home") {
      state.homeScore += 1;
      state.homeShotsOnTarget += 1;
    } else {
      state.awayScore += 1;
      state.awayShotsOnTarget += 1;
    }

    const teamName = scoringTeam === "home" ? homeTeam.shortCode : awayTeam.shortCode;
    state.goals.push({
      minute: Math.max(1, Math.floor((state.timePassed / MATCH_DURATION) * 90)),
      team: scoringTeam,
      player: scorer.player.name,
    });
    state.goalFlash = {
      text: `GOAL ${teamName} - ${scorer.player.name}`,
      until: state.timePassed + 1800,
    };
    resetAfterGoal(state, scoringTeam === "home" ? "away" : "home");
  };

  const updateGameState = (deltaMs: number) => {
    const state = gameStateRef.current;
    if (state.matchEnded) return;

    state.timePassed += deltaMs;
    if (state.possession === "home") state.homePossessionTicks += 1;
    else state.awayPossessionTicks += 1;

    updatePlayers(state);
    separatePlayers(state);
    updateBall(state);
    resolveTouches(state);
    makeDecision(state);

    if (state.goalFlash && state.timePassed > state.goalFlash.until) {
      state.goalFlash = null;
    }

    if (state.timePassed >= MATCH_DURATION) {
      state.matchEnded = true;
    }
  };

  const drawPitch = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = "#0c1726";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.fillStyle = "#234f17";
    ctx.fillRect(MARGIN - GOAL_DEPTH, MARGIN, PITCH_WIDTH + GOAL_DEPTH * 2, PITCH_HEIGHT);

    for (let i = 0; i < 8; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? "#347224" : "#2d651f";
      ctx.fillRect(MARGIN + (PITCH_WIDTH / 8) * i, MARGIN, PITCH_WIDTH / 8, PITCH_HEIGHT);
    }

    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.lineWidth = 3;
    ctx.strokeRect(MARGIN, MARGIN, PITCH_WIDTH, PITCH_HEIGHT);

    ctx.beginPath();
    ctx.moveTo(MARGIN + PITCH_WIDTH / 2, MARGIN);
    ctx.lineTo(MARGIN + PITCH_WIDTH / 2, MARGIN + PITCH_HEIGHT);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(MARGIN + PITCH_WIDTH / 2, MARGIN + PITCH_HEIGHT / 2, 62, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(MARGIN + PITCH_WIDTH / 2, MARGIN + PITCH_HEIGHT / 2, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#fff";
    ctx.fill();

    const penaltyWidth = 330;
    const penaltyHeight = 242;
    const boxY = MARGIN + (PITCH_HEIGHT - penaltyHeight) / 2;
    ctx.strokeRect(MARGIN, boxY, penaltyWidth, penaltyHeight);
    ctx.strokeRect(MARGIN + PITCH_WIDTH - penaltyWidth, boxY, penaltyWidth, penaltyHeight);

    const sixY = MARGIN + (PITCH_HEIGHT - 120) / 2;
    ctx.strokeRect(MARGIN, sixY, 92, 120);
    ctx.strokeRect(MARGIN + PITCH_WIDTH - 92, sixY, 92, 120);

    ctx.strokeStyle = "#dff5df";
    ctx.lineWidth = 4;
    ctx.strokeRect(MARGIN - GOAL_DEPTH, GOAL_TOP, GOAL_DEPTH, GOAL_HEIGHT);
    ctx.strokeRect(MARGIN + PITCH_WIDTH, GOAL_TOP, GOAL_DEPTH, GOAL_HEIGHT);

    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1;
    for (let y = GOAL_TOP + 16; y < GOAL_BOTTOM; y += 16) {
      ctx.beginPath();
      ctx.moveTo(MARGIN - GOAL_DEPTH, y);
      ctx.lineTo(MARGIN, y);
      ctx.moveTo(MARGIN + PITCH_WIDTH, y);
      ctx.lineTo(MARGIN + PITCH_WIDTH + GOAL_DEPTH, y);
      ctx.stroke();
    }
  };

  const drawPlayer = (ctx: CanvasRenderingContext2D, bubble: PlayerBubble, team: FootballTeam) => {
    const isHolding = bubble.hasBall;
    const fill = bubble.team === "home" ? team.primaryColor : team.primaryColor;
    const outline = bubble.team === "home" ? team.secondaryColor : team.accentColor || team.secondaryColor;

    ctx.save();
    ctx.shadowColor = isHolding ? "#fff176" : "rgba(0,0,0,0.35)";
    ctx.shadowBlur = isHolding ? 16 : 5;
    ctx.beginPath();
    ctx.arc(bubble.x, bubble.y, PLAYER_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = isHolding ? 4 : 2.5;
    ctx.strokeStyle = outline || "#ffffff";
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "rgba(0,0,0,0.7)";
    ctx.lineWidth = 3;
    ctx.font = "700 12px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeText(String(bubble.player.jersey), bubble.x, bubble.y);
    ctx.fillText(String(bubble.player.jersey), bubble.x, bubble.y);

    if (isHolding) {
      ctx.beginPath();
      ctx.arc(bubble.x, bubble.y, PLAYER_RADIUS + 7, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,241,118,0.95)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  };

  const drawBall = (ctx: CanvasRenderingContext2D) => {
    const ball = gameStateRef.current.ball;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#1c1c1c";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  };

  const drawHud = (ctx: CanvasRenderingContext2D) => {
    const state = gameStateRef.current;
    const playedSeconds = Math.floor((state.timePassed / MATCH_DURATION) * 90 * 60);
    const minute = Math.floor(playedSeconds / 60);
    const second = playedSeconds % 60;
    const totalTicks = state.homePossessionTicks + state.awayPossessionTicks || 1;
    const homePossession = Math.round((state.homePossessionTicks / totalTicks) * 100);
    const awayPossession = 100 - homePossession;

    ctx.fillStyle = "rgba(10,18,30,0.92)";
    ctx.fillRect(0, 0, CANVAS_WIDTH, HUD_HEIGHT);

    ctx.textBaseline = "middle";
    ctx.font = "800 26px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.fillText(`${homeTeam.flag} ${homeTeam.shortCode}`, 24, 24);
    ctx.font = "700 13px Arial";
    ctx.fillStyle = "rgba(255,255,255,0.76)";
    ctx.fillText(`${homePossession}% POS | ${state.homeShotsOnTarget}/${state.homeShots} SOT`, 24, 54);

    ctx.textAlign = "right";
    ctx.font = "800 26px Arial";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(`${awayTeam.shortCode} ${awayTeam.flag}`, CANVAS_WIDTH - 24, 24);
    ctx.font = "700 13px Arial";
    ctx.fillStyle = "rgba(255,255,255,0.76)";
    ctx.fillText(`${awayPossession}% POS | ${state.awayShotsOnTarget}/${state.awayShots} SOT`, CANVAS_WIDTH - 24, 54);

    ctx.textAlign = "center";
    ctx.font = "900 34px Arial";
    ctx.fillStyle = "#f7f7f7";
    ctx.fillText(`${state.homeScore}  -  ${state.awayScore}`, CANVAS_WIDTH / 2, 25);
    ctx.font = "800 15px Arial";
    ctx.fillStyle = "#b9f6ca";
    ctx.fillText(`${String(minute).padStart(2, "0")}:${String(second).padStart(2, "0")}`, CANVAS_WIDTH / 2, 56);

    if (state.goalFlash) {
      ctx.fillStyle = "rgba(0,0,0,0.72)";
      ctx.fillRect(CANVAS_WIDTH / 2 - 250, MARGIN + PITCH_HEIGHT / 2 - 45, 500, 90);
      ctx.strokeStyle = "#fff176";
      ctx.lineWidth = 3;
      ctx.strokeRect(CANVAS_WIDTH / 2 - 250, MARGIN + PITCH_HEIGHT / 2 - 45, 500, 90);
      ctx.fillStyle = "#fff176";
      ctx.font = "900 30px Arial";
      ctx.fillText(state.goalFlash.text, CANVAS_WIDTH / 2, MARGIN + PITCH_HEIGHT / 2);
    }
  };

  const drawFrame = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const state = gameStateRef.current;
    drawPitch(ctx);
    state.homePlayers.forEach((player) => drawPlayer(ctx, player, homeTeam));
    state.awayPlayers.forEach((player) => drawPlayer(ctx, player, awayTeam));
    drawBall(ctx);
    drawHud(ctx);
  };

  useEffect(() => {
    const gameLoop = (currentTime: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = currentTime;
      const deltaMs = Math.min(currentTime - lastTimeRef.current, 32);
      lastTimeRef.current = currentTime;

      updateGameState(deltaMs);
      drawFrame();
      setMatchState({ ...gameStateRef.current });

      const state = gameStateRef.current;
      if (!state.matchEnded) {
        animationRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      if (!matchEndedNotifiedRef.current) {
        matchEndedNotifiedRef.current = true;
        onMatchEnd?.({
          winner: state.homeScore === state.awayScore ? "draw" : state.homeScore > state.awayScore ? "home" : "away",
          goals: state.homeScore + state.awayScore,
          scoreline: `${state.homeScore}-${state.awayScore}`,
          stats: {
            homeShots: state.homeShots,
            awayShots: state.awayShots,
            homeShotsOnTarget: state.homeShotsOnTarget,
            awayShotsOnTarget: state.awayShotsOnTarget,
            goals: state.goals,
          },
        });
      }
    };

    animationRef.current = requestAnimationFrame(gameLoop);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [homeTeam, awayTeam, onMatchEnd]);

  return (
    <div className="football-arena-stage">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        style={{
          width: "100%",
          maxHeight: "calc(100vh - 28px)",
          aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}`,
          display: "block",
          background: "#0c1726",
          border: "2px solid rgba(255,255,255,0.25)",
          borderRadius: 8,
        }}
      />
      {matchState.matchEnded && (
        <div className="match-ended-banner">
          Match Ended: {matchState.homeScore} - {matchState.awayScore}
        </div>
      )}
    </div>
  );
};

export default FootballArena;
