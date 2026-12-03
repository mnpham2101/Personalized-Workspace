import React, { useState } from "react";
import type { BoxProps } from "../types";
import { Checkbox } from "./Checkbox";
import { colors, fonts, spacing, radii, shadows, transitions } from "../theme";

export const Box: React.FC<BoxProps> = ({
  id,
  title,
  subtitle,
  items,
  done,
  role,
  timeline,
  group,
  colorBg,
  colorBorder,
  onToggle,
}) => {
  const [hovered, setHovered] = useState(false);

  const isFoundation = role === "foundation-box";
  const isProject = role === "project-box";

  const containerStyle: React.CSSProperties = {
    position: "relative",
    backgroundColor: colorBg,
    border: `${isFoundation ? "1.5px dashed" : "1.8px solid"} ${colorBorder}`,
    borderRadius: radii.lg,
    padding: spacing.lg,
    minHeight: isProject ? "auto" : "120px",
    cursor: isFoundation ? "default" : "pointer",
    transition: `filter ${transitions.normal}, transform ${transitions.fast}, box-shadow ${transitions.normal}`,
    filter: hovered && !isFoundation ? `drop-shadow(${shadows.hover})` : "none",
    transform: hovered && !isFoundation ? "translateY(-1px)" : "none",
    display: "flex",
    flexDirection: "column",
    gap: spacing.sm,
    opacity: done ? 0.85 : 1,
  };

  const titleStyle: React.CSSProperties = {
    fontSize: isProject ? fonts.sizeLg : fonts.sizeXl,
    fontWeight: fonts.weightBold,
    color: colors.textPrimary,
    display: "flex",
    alignItems: "center",
    gap: spacing.sm,
    textDecoration: done && isProject ? "line-through" : "none",
  };

  const subtitleStyle: React.CSSProperties = {
    fontSize: isProject ? fonts.sizeSm : fonts.sizeMd,
    color: colors.textSecondary,
    lineHeight: 1.5,
  };

  const itemStyle: React.CSSProperties = {
    fontSize: fonts.sizeMd,
    color: colors.textSecondary,
    lineHeight: 1.7,
    paddingLeft: spacing.xs,
  };

  const timelineStyle: React.CSSProperties = {
    fontSize: fonts.sizeXs,
    color: colors.textMuted,
    marginTop: "auto",
    paddingTop: spacing.sm,
    borderTop: `1px solid ${colorBorder}44`,
  };

  return (
    <div
      style={containerStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => {
        if (!isFoundation && onToggle) onToggle(id, !done);
      }}
      data-role={role}
      data-id={id}
    >
      <div style={titleStyle}>
        {!isFoundation && (
          <Checkbox
            checked={done}
            size={isProject ? 14 : 16}
            onChange={(checked) => onToggle?.(id, checked)}
          />
        )}
        <span>{title}</span>
      </div>

      {subtitle && <div style={subtitleStyle}>{subtitle}</div>}

      {items && items.length > 0 && (
        <div style={itemStyle}>
          {items.map((item, i) => (
            <div key={i}>{item}</div>
          ))}
        </div>
      )}

      {timeline && (
        <div style={timelineStyle}>
          {timeline.start} — {timeline.end}
        </div>
      )}

      {group && (
        <div
          style={{
            position: "absolute",
            top: spacing.xs,
            right: spacing.sm,
            fontSize: fonts.sizeXs,
            color: colors.textLight,
            fontWeight: fonts.weightSemibold,
            textTransform: "uppercase",
            letterSpacing: "0.5px",
          }}
        >
          {group}
        </div>
      )}
    </div>
  );
};
