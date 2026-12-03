import React from "react";
import type { Goal } from "../../backend/models";
import { colors, fonts, spacing, radii } from "../theme";

interface GoalBoxProps {
  goal: Goal;
}

export const GoalBox: React.FC<GoalBoxProps> = ({ goal }) => {
  const containerStyle: React.CSSProperties = {
    backgroundColor: colors.goalBox,
    border: `2.5px solid ${colors.goalBorder}`,
    borderRadius: radii.xl,
    padding: `${spacing.xl} ${spacing.xxl}`,
    textAlign: "center",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "20px",
    fontWeight: fonts.weightBold,
    color: colors.goal,
    marginBottom: spacing.sm,
  };

  const descStyle: React.CSSProperties = {
    fontSize: fonts.sizeMd,
    color: "#795548",
    lineHeight: 1.6,
  };

  return (
    <div style={containerStyle}>
      <div style={titleStyle}>{goal.title}</div>
      {goal.descriptions.map((desc, i) => (
        <div key={i} style={descStyle}>
          {desc}
        </div>
      ))}
    </div>
  );
};
