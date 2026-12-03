import React, { useState } from "react";
import type { TimelineMarker } from "../types";
import { colors, fonts, spacing, layout, transitions } from "../theme";

interface TimelineProps {
  markers: TimelineMarker[];
}

export const Timeline: React.FC<TimelineProps> = ({ markers }) => {
  const containerStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    width: "90px",
    minWidth: "90px",
    position: "relative",
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  };

  const lineStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: "0",
    width: "2px",
    backgroundColor: colors.timelineLine,
    zIndex: 0,
  };

  return (
    <div style={containerStyle}>
      <div style={lineStyle} />
      {markers.map((marker, i) => (
        <TimelineDot key={i} marker={marker} />
      ))}
    </div>
  );
};

const TimelineDot: React.FC<{ marker: TimelineMarker }> = ({ marker }) => {
  const [hovered, setHovered] = useState(false);
  const isStart = marker.position === "start";

  const wrapperStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
    zIndex: 1,
    marginBottom: spacing.xxxl,
    cursor: "default",
    gap: spacing.sm,
  };

  const dotSize = hovered ? 12 : 10;
  const dotStyle: React.CSSProperties = {
    width: dotSize,
    height: dotSize,
    minWidth: dotSize,
    borderRadius: "50%",
    backgroundColor: isStart ? marker.color : colors.timelineDot,
    border: `2px solid ${isStart ? marker.color : colors.timelineDot}`,
    transition: `all ${transitions.fast}`,
    zIndex: 2,
    boxShadow: hovered ? `0 0 8px ${marker.color}66` : "none",
    order: 1,
  };

  const labelStyle: React.CSSProperties = {
    fontSize: hovered ? fonts.sizeSm : fonts.sizeXs,
    color: hovered ? marker.color : isStart ? marker.color : colors.timelineLabel,
    fontWeight: isStart || hovered ? fonts.weightBold : fonts.weightNormal,
    whiteSpace: "nowrap",
    transition: `all ${transitions.fast}`,
    order: 0,
    textAlign: "right",
    opacity: hovered ? 1 : 0.85,
  };

  return (
    <div
      style={wrapperStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={labelStyle}>{marker.label}</div>
      <div style={dotStyle} />
    </div>
  );
};
