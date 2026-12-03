import React from "react";
import { colors, spacing } from "../theme";

export const Arrow: React.FC = () => {
  const style: React.CSSProperties = {
    display: "flex",
    justifyContent: "center",
    padding: `${spacing.sm} 0`,
  };

  return (
    <div style={style}>
      <svg width="20" height="24" viewBox="0 0 20 24" fill="none">
        <line x1="10" y1="0" x2="10" y2="18" stroke={colors.timelineLine} strokeWidth="2" />
        <path d="M4,14 L10,22 L16,14" fill={colors.timelineLine} />
      </svg>
    </div>
  );
};
