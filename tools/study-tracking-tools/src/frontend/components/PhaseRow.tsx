import React, { useState } from "react";
import type { Phase as PhaseModel } from "../../backend/models";
import { Phase } from "./Phase";
import { colors, fonts, spacing, transitions } from "../theme";

interface PhaseRowProps {
  phase: PhaseModel;
  phaseColor: string;
  onToggle: (id: string, checked: boolean) => void;
  isLast: boolean;
}

export const PhaseRow: React.FC<PhaseRowProps> = ({
  phase,
  phaseColor: pColor,
  onToggle,
  isLast,
}) => {
  const [hovered, setHovered] = useState(false);

  const rowStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "row",
    gap: spacing.lg,
  };

  const timelineStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    width: "100px",
    minWidth: "100px",
    position: "relative",
  };

  const lineColor = hovered ? pColor : colors.timelineLine;
  const lineOpacity = hovered ? 1 : 0.6;

  const verticalLineStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: "5px",
    width: hovered ? "3px" : "2px",
    backgroundColor: lineColor,
    opacity: lineOpacity,
    transition: `all ${transitions.normal}`,
    zIndex: 0,
  };

  const startMarkerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: spacing.sm,
    position: "relative",
    zIndex: 1,
  };

  const endMarkerStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: spacing.sm,
    position: "relative",
    zIndex: 1,
    marginTop: "auto",
  };

  const dotStyle = (isStart: boolean): React.CSSProperties => ({
    width: hovered ? 14 : isStart ? 12 : 10,
    height: hovered ? 14 : isStart ? 12 : 10,
    minWidth: hovered ? 14 : isStart ? 12 : 10,
    borderRadius: "50%",
    backgroundColor: isStart || hovered ? pColor : colors.timelineDot,
    border: `2px solid ${isStart || hovered ? pColor : colors.timelineDot}`,
    transition: `all ${transitions.fast}`,
    boxShadow: hovered ? `0 0 8px ${pColor}55` : "none",
  });

  const labelStyle = (isStart: boolean): React.CSSProperties => ({
    fontSize: hovered ? fonts.sizeMd : fonts.sizeSm,
    color: isStart || hovered ? pColor : colors.timelineLabel,
    fontWeight: isStart || hovered ? fonts.weightBold : fonts.weightNormal,
    whiteSpace: "nowrap",
    transition: `all ${transitions.fast}`,
    textAlign: "right" as const,
  });

  const phaseContainerStyle: React.CSSProperties = {
    flex: 1,
    minWidth: 0,
    transition: `opacity ${transitions.normal}`,
  };

  return (
    <div
      style={rowStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Timeline segment */}
      <div style={timelineStyle}>
        <div style={verticalLineStyle} />

        {/* Start marker */}
        {phase.startDate && (
          <div style={startMarkerStyle}>
            <span style={labelStyle(true)}>{phase.startDate}</span>
            <span style={dotStyle(true)} />
          </div>
        )}

        {/* End marker */}
        {phase.endDate && (
          <div style={endMarkerStyle}>
            <span style={labelStyle(false)}>{phase.endDate}</span>
            <span style={dotStyle(false)} />
          </div>
        )}
      </div>

      {/* Phase content */}
      <div style={phaseContainerStyle}>
        <Phase phase={phase} onToggle={onToggle} />
      </div>
    </div>
  );
};
