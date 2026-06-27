// src/football/pages/FootballPage.tsx - Main Football Arena Entry Point
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  WORLD_CUP_2026_TEAMS,
} from "../data/worldcup2026_complete";
import {
  FootballTeam,
  FootballPlayer,
  FORMATION_TEMPLATES,
  FormationType,
} from "../types/football";
import { Team3DCard } from "../components/Team3DCard";
import FootballArena from "../components/FootballArena";
import "./FootballPage.css";

type GamePhaseType = "team-select" | "squad-select" | "formation-select" | "match" | "result";

interface GameState {
  phase: GamePhaseType;
  homeTeam: FootballTeam | null;
  awayTeam: FootballTeam | null;
  homeSquad: FootballPlayer[] | null;
  awaySquad: FootballPlayer[] | null;
  homeFormation: FormationType | null;
  awayFormation: FormationType | null;
  matchResult?: { winner: string; goals: number; scoreline: string };
}

export const FootballPage: React.FC = () => {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<GameState>({
    phase: "team-select",
    homeTeam: null,
    awayTeam: null,
    homeSquad: null,
    awaySquad: null,
    homeFormation: null,
    awayFormation: null,
  });

  const [selectedTeamSide, setSelectedTeamSide] = useState<"home" | "away">("home");
  const [selectedSquad, setSelectedSquad] = useState<Set<string>>(new Set());
  const [selectedFormation, setSelectedFormation] = useState<FormationType>("4-3-3");

  /* ════════════════════════════════════════════════════════════
     TEAM SELECTION PHASE
     ════════════════════════════════════════════════════════════ */

  const handleTeamSelect = (team: FootballTeam) => {
    setGameState((prev) => {
      if (selectedTeamSide === "home") {
        return {
          ...prev,
          homeTeam: team,
          phase: "squad-select",
        };
      } else {
        return {
          ...prev,
          awayTeam: team,
          phase: "squad-select",
        };
      }
    });
  };

  /* ════════════════════════════════════════════════════════════
     SQUAD SELECTION PHASE
     ════════════════════════════════════════════════════════════ */

  const handlePlayerToggle = (playerId: string) => {
    const newSquad = new Set(selectedSquad);
    if (newSquad.has(playerId)) {
      newSquad.delete(playerId);
    } else {
      if (newSquad.size < 11) {
        newSquad.add(playerId);
      }
    }
    setSelectedSquad(newSquad);
  };

  const handleSquadConfirm = () => {
    const team = selectedTeamSide === "home" ? gameState.homeTeam : gameState.awayTeam;
    if (!team || selectedSquad.size !== 11) {
      alert("Please select exactly 11 players");
      return;
    }

    const squadPlayers = Array.from(selectedSquad)
      .map((id) => team.players.find((p) => p.id === id))
      .filter((p) => p !== undefined) as FootballPlayer[];

    const willEnterFormationSelect =
      selectedTeamSide === "away" || (selectedTeamSide === "home" && !!gameState.awayTeam);

    setGameState((prev) => {
      if (selectedTeamSide === "home") {
        return {
          ...prev,
          homeSquad: squadPlayers,
          phase: prev.awayTeam ? "formation-select" : "team-select",
        };
      } else {
        return {
          ...prev,
          awaySquad: squadPlayers,
          phase: "formation-select",
        };
      }
    });

    setSelectedSquad(new Set());

    // If we are about to enter formation selection (both squads ready), start with HOME
    if (willEnterFormationSelect) {
      setSelectedTeamSide("home");
    } else if (selectedTeamSide === "home" && !gameState.awayTeam) {
      // Otherwise, switch to away team selection
      setSelectedTeamSide("away");
      setGameState((prev) => ({ ...prev, phase: "team-select" }));
    }
  };

  /* ════════════════════════════════════════════════════════════
     FORMATION SELECTION PHASE
     ════════════════════════════════════════════════════════════ */

  const handleFormationSelect = (formation: FormationType) => {
    setSelectedFormation(formation);
  };

  const handleFormationConfirm = () => {
    const otherFormationExists =
      selectedTeamSide === "home" ? !!gameState.awayFormation : !!gameState.homeFormation;

    if (otherFormationExists) {
      // Both formations will be set -> start match
      setGameState((prev) => ({
        ...prev,
        [selectedTeamSide === "home" ? "homeFormation" : "awayFormation"]: selectedFormation,
        phase: "match",
      }));
    } else {
      // Set formation for current side and switch to the other side to select theirs
      setGameState((prev) => ({
        ...prev,
        [selectedTeamSide === "home" ? "homeFormation" : "awayFormation"]: selectedFormation,
        phase: "formation-select",
      }));
      setSelectedTeamSide((prev) => (prev === "home" ? "away" : "home"));
    }
  };

  /* ════════════════════════════════════════════════════════════
     RENDER PHASES
     ════════════════════════════════════════════════════════════ */

  if (gameState.phase === "team-select") {
    return (
      <div className="football-container team-select-phase">
        <div className="header">
          <h1>🏆 WORLD CUP 2026 - TEAM SELECT 🏆</h1>
          <p>
            {selectedTeamSide === "home" ? "Select HOME Team" : "Select AWAY Team"}
          </p>
        </div>

        <div className="teams-grid 3d-cards">
          {WORLD_CUP_2026_TEAMS.map((team) => (
            <Team3DCard
              key={team.id}
              team={team}
              isSelected={
                (selectedTeamSide === "home" && team.id === gameState.homeTeam?.id) ||
                (selectedTeamSide === "away" && team.id === gameState.awayTeam?.id)
              }
              onClick={() => handleTeamSelect(team)}
            />
          ))}
        </div>

        <div className="footer-controls">
          <button onClick={() => navigate("/")} className="btn btn-secondary">
            ← BACK
          </button>
        </div>
      </div>
    );
  }

  if (gameState.phase === "squad-select") {
    const currentTeam = selectedTeamSide === "home" ? gameState.homeTeam : gameState.awayTeam;
    if (!currentTeam) return <div>Loading...</div>;

    // Group players by position
    const gk = currentTeam.players.filter((p) => p.position === "GK");
    const def = currentTeam.players.filter((p) => p.position === "DEF");
    const mid = currentTeam.players.filter((p) => p.position === "MID");
    const fwd = currentTeam.players.filter((p) => p.position === "FWD");

    return (
      <div className="football-container squad-select-phase">
        <div className="header">
          <h1>
            {currentTeam.flag} {currentTeam.name} - SQUAD SELECT {currentTeam.flag}
          </h1>
          <p>Selected: {selectedSquad.size} / 11</p>
        </div>

        <div className="squad-selection">
          <div className="position-group">
            <h3>🧤 GOALKEEPERS ({gk.length})</h3>
            <div className="players-list">
              {gk.map((player) => (
                <div
                  key={player.id}
                  className={`player-item ${selectedSquad.has(player.id) ? "selected" : ""}`}
                  onClick={() => handlePlayerToggle(player.id)}
                >
                  <span className="jersey">{player.jersey}</span>
                  <span className="name">{player.name}</span>
                  <span className="overall">⭐ {player.overall}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="position-group">
            <h3>🛡️ DEFENDERS ({def.length})</h3>
            <div className="players-list">
              {def.map((player) => (
                <div
                  key={player.id}
                  className={`player-item ${selectedSquad.has(player.id) ? "selected" : ""}`}
                  onClick={() => handlePlayerToggle(player.id)}
                >
                  <span className="jersey">{player.jersey}</span>
                  <span className="name">{player.name}</span>
                  <span className="overall">⭐ {player.overall}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="position-group">
            <h3>⚙️ MIDFIELDERS ({mid.length})</h3>
            <div className="players-list">
              {mid.map((player) => (
                <div
                  key={player.id}
                  className={`player-item ${selectedSquad.has(player.id) ? "selected" : ""}`}
                  onClick={() => handlePlayerToggle(player.id)}
                >
                  <span className="jersey">{player.jersey}</span>
                  <span className="name">{player.name}</span>
                  <span className="overall">⭐ {player.overall}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="position-group">
            <h3>🎯 FORWARDS ({fwd.length})</h3>
            <div className="players-list">
              {fwd.map((player) => (
                <div
                  key={player.id}
                  className={`player-item ${selectedSquad.has(player.id) ? "selected" : ""}`}
                  onClick={() => handlePlayerToggle(player.id)}
                >
                  <span className="jersey">{player.jersey}</span>
                  <span className="name">{player.name}</span>
                  <span className="overall">⭐ {player.overall}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="footer-controls">
          <button
            onClick={() => {
              setGameState((prev) => ({ ...prev, phase: "team-select" }));
              setSelectedSquad(new Set());
            }}
            className="btn btn-secondary"
          >
            ← BACK
          </button>
          <button
            onClick={handleSquadConfirm}
            disabled={selectedSquad.size !== 11}
            className="btn btn-primary"
          >
            CONTINUE →
          </button>
        </div>
      </div>
    );
  }

  if (gameState.phase === "formation-select") {
    const currentTeam = selectedTeamSide === "home" ? gameState.homeTeam : gameState.awayTeam;
    if (!currentTeam) return <div>Loading...</div>;

    return (
      <div className="football-container formation-select-phase">
        <div className="header">
          <h1>
            {currentTeam.flag} {currentTeam.name} - FORMATION SELECT {currentTeam.flag}
          </h1>
        </div>

        <div className="formations-grid">
          {Object.values(FORMATION_TEMPLATES).map((template) => (
            <div
              key={template.type}
              className={`formation-card ${selectedFormation === template.type ? "selected" : ""}`}
              onClick={() => handleFormationSelect(template.type)}
            >
              <div className="formation-name">{template.name}</div>
              <div className="formation-type">{template.type}</div>
              <div className="formation-desc">{template.description}</div>
              <div className="formation-layout">
                <span>Defenders: {template.layout.defenders}</span>
                <span>Midfielders: {template.layout.midfielders}</span>
                <span>Forwards: {template.layout.forwards}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="footer-controls">
          <button
            onClick={() => {
              setGameState((prev) => ({ ...prev, phase: "squad-select" }));
            }}
            className="btn btn-secondary"
          >
            ← BACK
          </button>
          <button
            onClick={handleFormationConfirm}
            className="btn btn-primary"
          >
            CONFIRM →
          </button>
        </div>
      </div>
    );
  }

  if (gameState.phase === "match") {
    if (!gameState.homeTeam || !gameState.awayTeam || !gameState.homeFormation || !gameState.awayFormation) {
      return <div>Loading match...</div>;
    }

    return (
      <div className="football-container match-phase">
        <FootballArena
          homeTeam={gameState.homeTeam}
          awayTeam={gameState.awayTeam}
          homeSquad={gameState.homeSquad || undefined}
          awaySquad={gameState.awaySquad || undefined}
          homeFormation={gameState.homeFormation || undefined}
          awayFormation={gameState.awayFormation || undefined}
          onMatchEnd={(result) => {
            setGameState((prev) => ({
              ...prev,
              phase: "result",
              matchResult: result,
            }));
          }}
        />
      </div>
    );
  }

  if (gameState.phase === "result") {
    const result = gameState.matchResult;
    if (!result || !gameState.homeTeam || !gameState.awayTeam) {
      return <div>Loading result...</div>;
    }

    return (
      <div className="football-container result-phase">
        <div className="result-card">
          <h1>⚽ MATCH RESULTS ⚽</h1>
          
          <div className="result-display">
            <div className="team-result">
              <div className="flag">{gameState.homeTeam.flag}</div>
              <div className="name">{gameState.homeTeam.shortCode}</div>
              <div className={`score ${result.winner === "home" ? "winner" : ""}`}>
                {result.scoreline.split("-")[0]}
              </div>
            </div>

            <div className="vs">VS</div>

            <div className="team-result">
              <div className={`score ${result.winner === "away" ? "winner" : ""}`}>
                {result.scoreline.split("-")[1]}
              </div>
              <div className="name">{gameState.awayTeam.shortCode}</div>
              <div className="flag">{gameState.awayTeam.flag}</div>
            </div>
          </div>

          <div className="result-message">
            {result.winner === "draw" ? (
              <h2>🤝 IT'S A DRAW! 🤝</h2>
            ) : result.winner === "home" ? (
              <h2>🏆 {gameState.homeTeam.name} WINS! 🏆</h2>
            ) : (
              <h2>🏆 {gameState.awayTeam.name} WINS! 🏆</h2>
            )}
          </div>

          <div className="result-actions">
            <button
              onClick={() => {
                setGameState({
                  phase: "team-select",
                  homeTeam: null,
                  awayTeam: null,
                  homeSquad: null,
                  awaySquad: null,
                  homeFormation: null,
                  awayFormation: null,
                });
                setSelectedTeamSide("home");
                setSelectedSquad(new Set());
              }}
              className="btn btn-primary"
            >
              🔄 PLAY AGAIN
            </button>
            <button
              onClick={() => navigate("/menu")}
              className="btn btn-secondary"
            >
              ← MENU
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <div>Unknown phase</div>;
};

export default FootballPage;
