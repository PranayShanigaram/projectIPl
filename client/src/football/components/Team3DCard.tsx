import React from "react";
import { FootballTeam } from "../types/football";
import "../pages/FootballPage.css";

interface Team3DCardProps {
  team: FootballTeam;
  isSelected: boolean;
  onClick: () => void;
}

export const Team3DCard: React.FC<Team3DCardProps> = ({
  team,
  isSelected,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "180px",
        height: "180px",
        borderRadius: "12px",
        background: `linear-gradient(135deg, ${team.primaryColor}, ${team.secondaryColor})`,
        border: isSelected ? `4px solid ${team.accentColor}` : "2px solid rgba(255,255,255,0.2)",
        cursor: "pointer",
        transition: "all 0.3s ease",
        transform: isSelected ? "scale(1.1)" : "scale(1)",
        boxShadow: isSelected
          ? `0 0 30px ${team.accentColor}, inset 0 0 20px rgba(255,255,255,0.1)`
          : "0 4px 15px rgba(0,0,0,0.3)",
        gap: "12px",
        padding: "12px",
        textAlign: "center",
      }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          (e.currentTarget as HTMLElement).style.transform = "scale(1.05)";
          (e.currentTarget as HTMLElement).style.boxShadow = `0 0 20px ${team.accentColor}`;
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          (e.currentTarget as HTMLElement).style.transform = "scale(1)";
          (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 15px rgba(0,0,0,0.3)";
        }
      }}
    >
      {/* Flag Emoji */}
      <div style={{ fontSize: "64px", lineHeight: "1" }}>
        {team.flag}
      </div>

      {/* Team Name */}
      <div
        style={{
          fontSize: "14px",
          fontWeight: "bold",
          color: "#FFF",
          textShadow: "0 2px 4px rgba(0,0,0,0.5)",
          wordBreak: "break-word",
        }}
      >
        {team.shortCode}
      </div>

      {/* Overall Rating */}
      <div
        style={{
          fontSize: "11px",
          color: team.accentColor,
          fontWeight: "600",
        }}
      >
        OVR: {team.overallRating}
      </div>
    </div>
  );
};
