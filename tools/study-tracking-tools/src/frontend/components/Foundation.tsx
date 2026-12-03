import React from "react";
import type { FoundationItem } from "../../backend/models";
import { colors, fonts, spacing, radii } from "../theme";

interface FoundationProps {
  items: FoundationItem[];
}

export const Foundation: React.FC<FoundationProps> = ({ items }) => {
  const headerStyle: React.CSSProperties = {
    textAlign: "center",
    fontSize: fonts.sizeSm,
    color: colors.textLight,
    fontStyle: "italic",
    marginBottom: spacing.md,
  };

  const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: `repeat(${Math.min(items.length, 5)}, 1fr)`,
    gap: spacing.md,
  };

  const boxStyle: React.CSSProperties = {
    backgroundColor: colors.foundationBox,
    border: `1.5px dashed ${colors.foundationBorder}`,
    borderRadius: radii.md,
    padding: `${spacing.md} ${spacing.lg}`,
    pointerEvents: "none",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: fonts.sizeLg,
    fontWeight: fonts.weightBold,
    color: "#424242",
  };

  const subStyle: React.CSSProperties = {
    fontSize: fonts.sizeSm,
    color: "#555",
    marginTop: spacing.xs,
  };

  return (
    <div>
      <div style={headerStyle}>Prerequisites — Strong Foundation Assumed</div>
      <div style={gridStyle}>
        {items.map((item, i) => (
          <div key={i} style={boxStyle}>
            <div style={titleStyle}>{item.title}</div>
            <div style={subStyle}>{item.subtitle}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
