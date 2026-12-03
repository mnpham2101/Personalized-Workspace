import React from "react";
import type { Phase as PhaseModel } from "../../backend/models";
import type { BoxProps } from "../types";
import { Box } from "./Box";
import { FeaturePanel } from "./FeaturePanel";
import { colors, fonts, spacing, radii, layout } from "../theme";

interface PhaseProps {
  phase: PhaseModel;
  onToggle: (id: string, checked: boolean) => void;
}

function getBoxColors(level: number, lane: "" | "cloud" | "edge") {
  if (lane === "cloud") {
    if (level === 2) return { bg: colors.l2CloudBox, border: colors.l2CloudBorder };
    return { bg: colors.l3CloudBox, border: colors.l3CloudBorder };
  }
  if (lane === "edge") {
    if (level === 2) return { bg: colors.l2EdgeBox, border: colors.l2EdgeBorder };
    return { bg: colors.l3EdgeBox, border: colors.l3EdgeBorder };
  }
  if (level === 1) return { bg: colors.l1Box, border: colors.l1Border };
  if (level === 2) return { bg: colors.l2Box, border: colors.l2Border };
  return { bg: colors.l3Box, border: colors.l3Border };
}

function getPhaseColor(level: number) {
  if (level === 1) return colors.level1;
  if (level === 2) return colors.level2;
  return colors.level3;
}

function getFeatureColors(level: number) {
  if (level === 1)
    return { bg: colors.fp1Bg, border: colors.fp1Border, accent: colors.fp1Accent, head: colors.fp1Head };
  if (level === 2)
    return { bg: colors.fp2Bg, border: colors.fp2Border, accent: colors.fp2Accent, head: colors.fp2Head };
  return { bg: colors.fp3Bg, border: colors.fp3Border, accent: colors.fp3Accent, head: colors.fp3Head };
}

function studyBoxToProps(
  box: PhaseModel["boxes"][number],
  level: number,
  onToggle: (id: string, checked: boolean) => void
): BoxProps {
  const c = getBoxColors(level, box.lane);
  return {
    id: box.id,
    title: box.title,
    items: box.subtopics.map((s) => s.text),
    done: box.checked,
    role: "study-box",
    timeline:
      box.timelineStart && box.timelineEnd
        ? { start: box.timelineStart, end: box.timelineEnd }
        : undefined,
    colorBg: c.bg,
    colorBorder: c.border,
    onToggle,
  };
}

export const Phase: React.FC<PhaseProps> = ({ phase, onToggle }) => {
  const phaseColor = getPhaseColor(phase.level);
  const fpColors = getFeatureColors(phase.level);

  const hasLanes = phase.cloudBoxes.length > 0 || phase.edgeBoxes.length > 0;

  const headerStyle: React.CSSProperties = {
    backgroundColor: phaseColor,
    color: colors.white,
    fontSize: fonts.sizeXxl,
    fontWeight: fonts.weightBold,
    textAlign: "center",
    padding: `${spacing.sm} ${spacing.lg}`,
    borderRadius: radii.md,
    height: layout.phaseHeaderHeight,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  const dateStyle: React.CSSProperties = {
    textAlign: "center",
    fontSize: fonts.sizeMd,
    color: colors.textMuted,
    padding: `${spacing.xs} 0`,
  };

  const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
    gap: layout.gridGap,
    padding: `${spacing.lg} 0`,
  };

  const laneContainerStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: layout.laneSplitGap,
    padding: `${spacing.lg} 0`,
    position: "relative",
  };

  const laneLabelStyle: React.CSSProperties = {
    fontSize: fonts.sizeMd,
    fontWeight: fonts.weightBold,
    letterSpacing: "1.5px",
    color: colors.textMuted,
    textAlign: "center",
    paddingBottom: spacing.sm,
    textTransform: "uppercase",
  };

  const laneBgStyle = (side: "cloud" | "edge"): React.CSSProperties => ({
    backgroundColor: side === "cloud" ? colors.cloudLaneBg : colors.edgeLaneBg,
    borderRadius: radii.lg,
    padding: spacing.lg,
  });

  const laneGridStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: layout.gridGap,
  };

  const dividerStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: "50%",
    width: "1px",
    borderLeft: `1px dashed ${colors.laneDivider}`,
    transform: "translateX(-50%)",
    zIndex: 1,
  };

  const bodyStyle: React.CSSProperties = {
    display: "flex",
    gap: spacing.xl,
  };

  const mainStyle: React.CSSProperties = {
    flex: 1,
    minWidth: 0,
  };

  return (
    <section data-phase={phase.name}>
      {/* Header */}
      <div style={headerStyle}>{phase.fullTitle}</div>

      {phase.startDate && phase.endDate && (
        <div style={dateStyle}>
          {phase.startDate} – {phase.endDate}
        </div>
      )}

      <div style={bodyStyle}>
        {/* Main content area */}
        <div style={mainStyle}>
          {/* Regular boxes */}
          {phase.boxes.length > 0 && (
            <div style={gridStyle}>
              {phase.boxes.map((box) => (
                <Box
                  key={box.id}
                  {...studyBoxToProps(box, phase.level, onToggle)}
                />
              ))}
            </div>
          )}

          {/* Lane split — detected from #### subsections in markdown */}
          {hasLanes && (
            <div style={laneContainerStyle}>
              <div style={dividerStyle} />

              {/* Cloud / Enterprise */}
              <div style={laneBgStyle("cloud")}>
                <div style={laneLabelStyle}>Cloud / Enterprise</div>
                <div style={laneGridStyle}>
                  {phase.cloudBoxes.map((box) => (
                    <Box
                      key={box.id}
                      {...studyBoxToProps(box, phase.level, onToggle)}
                    />
                  ))}
                </div>
              </div>

              {/* Embedded / Edge */}
              <div style={laneBgStyle("edge")}>
                <div style={laneLabelStyle}>Embedded / Edge</div>
                <div style={laneGridStyle}>
                  {phase.edgeBoxes.map((box) => (
                    <Box
                      key={box.id}
                      {...studyBoxToProps(box, phase.level, onToggle)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Feature panel (right side) */}
        {phase.features && (
          <FeaturePanel
            panel={phase.features}
            level={phase.level}
            colors={fpColors}
            onToggle={onToggle}
          />
        )}
      </div>
    </section>
  );
};
