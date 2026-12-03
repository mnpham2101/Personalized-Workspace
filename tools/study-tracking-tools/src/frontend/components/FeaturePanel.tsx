import React from "react";
import type { FeaturePanel as FeaturePanelModel } from "../../backend/models";
import { Checkbox } from "./Checkbox";
import { fonts, spacing, radii, colors } from "../theme";

interface FeaturePanelProps {
  panel: FeaturePanelModel;
  level: number;
  colors: { bg: string; border: string; accent: string; head: string };
  onToggle: (id: string, checked: boolean) => void;
}

export const FeaturePanel: React.FC<FeaturePanelProps> = ({
  panel,
  level,
  colors: panelColors,
  onToggle,
}) => {
  const containerStyle: React.CSSProperties = {
    width: "320px",
    minWidth: "280px",
    backgroundColor: panelColors.bg,
    border: `1px solid ${panelColors.border}`,
    borderRadius: radii.lg,
    borderLeft: `5px solid ${panelColors.accent}`,
    padding: spacing.lg,
    alignSelf: "flex-start",
    position: "sticky",
    top: spacing.lg,
  };

  const headingStyle: React.CSSProperties = {
    fontSize: fonts.sizeLg,
    fontWeight: fonts.weightBold,
    letterSpacing: "0.8px",
    color: panelColors.head,
    marginBottom: spacing.md,
  };

  const groupStyle: React.CSSProperties = {
    fontSize: fonts.sizeSm,
    fontWeight: fonts.weightSemibold,
    color: colors.textMuted,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  };

  const itemStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: spacing.sm,
    padding: `${spacing.xs} 0`,
    fontSize: fonts.sizeSm,
    color: colors.textPrimary,
    cursor: "pointer",
  };

  let currentGroup = "";

  return (
    <aside style={containerStyle} data-role="feature-panel">
      <div style={headingStyle}>{panel.heading}</div>
      {panel.items.map((item) => {
        const showGroup = item.group && item.group !== currentGroup;
        if (showGroup) currentGroup = item.group;

        return (
          <React.Fragment key={item.id}>
            {showGroup && <div style={groupStyle}>{item.group}</div>}
            <div
              style={itemStyle}
              onClick={() => onToggle(item.id, !item.checked)}
            >
              <Checkbox
                checked={item.checked}
                size={13}
                onChange={(checked) => onToggle(item.id, checked)}
              />
              <span
                style={{
                  textDecoration: item.checked ? "line-through" : "none",
                  opacity: item.checked ? 0.6 : 1,
                }}
              >
                {item.text}
              </span>
            </div>
          </React.Fragment>
        );
      })}
    </aside>
  );
};
