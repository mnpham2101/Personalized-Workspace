import React, { useState, useEffect, useCallback } from "react";
import type { Roadmap } from "../backend/models";
import { parseMarkdown, toggleCheckbox } from "../backend/parser";
import { Foundation } from "./components/Foundation";
import { PhaseRow } from "./components/PhaseRow";
import { GoalBox } from "./components/GoalBox";
import { Arrow } from "./components/Arrow";
import { colors as themeColors, fonts, spacing, layout } from "./theme";

function phaseColor(level: number): string {
  if (level === 1) return themeColors.level1;
  if (level === 2) return themeColors.level2;
  return themeColors.level3;
}

interface AppProps {
  initialMarkdown: string;
  onMarkdownChange?: (md: string) => void;
}

export const App: React.FC<AppProps> = ({ initialMarkdown, onMarkdownChange }) => {
  const [markdown, setMarkdown] = useState(initialMarkdown);
  const [roadmap, setRoadmap] = useState<Roadmap>(() => parseMarkdown(initialMarkdown));

  useEffect(() => {
    setRoadmap(parseMarkdown(markdown));
  }, [markdown]);

  const handleToggle = useCallback(
    (id: string, checked: boolean) => {
      const updated = toggleCheckbox(markdown, id, checked);
      setMarkdown(updated);
      onMarkdownChange?.(updated);
    },
    [markdown, onMarkdownChange]
  );

  const pageStyle: React.CSSProperties = {
    fontFamily: fonts.family,
    backgroundColor: themeColors.bg,
    minHeight: "100vh",
    padding: spacing.xl,
  };

  const containerStyle: React.CSSProperties = {
    maxWidth: layout.maxWidth,
    margin: "0 auto",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: fonts.sizeTitle,
    fontWeight: fonts.weightBold,
    color: "#333",
    textAlign: "center",
    marginBottom: spacing.lg,
  };

  const mainColumnStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: spacing.xl,
  };

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <h1 style={titleStyle}>{roadmap.title}</h1>

        <div style={mainColumnStyle}>
          {/* Foundations */}
          {roadmap.foundations.length > 0 && (
            <>
              <Foundation items={roadmap.foundations} />
              <Arrow />
            </>
          )}

          {/* Phases with integrated timeline */}
          {roadmap.phases.map((phase, i) => (
            <React.Fragment key={phase.name}>
              <PhaseRow
                phase={phase}
                phaseColor={phaseColor(phase.level)}
                onToggle={handleToggle}
                isLast={i === roadmap.phases.length - 1}
              />
              {i < roadmap.phases.length - 1 && <Arrow />}
            </React.Fragment>
          ))}

          {/* Goal */}
          {roadmap.goal.title && (
            <>
              <Arrow />
              <GoalBox goal={roadmap.goal} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
