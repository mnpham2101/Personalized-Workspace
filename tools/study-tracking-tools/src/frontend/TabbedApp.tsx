import React, { useState, useEffect, useCallback, useRef } from "react";
import { App } from "./App";
import { colors, fonts, spacing, transitions } from "./theme";

interface FileEntry {
  file: string;
  title: string;
}

interface TabbedAppProps {
  files: FileEntry[];
}

interface TabCache {
  markdown: string;
  file: string;
}

const TAB_COLORS = [
  { bg: "#e8f5e9", border: "#43a047", text: "#2e7d32", activeBg: "#f1f8e9" },
  { bg: "#e3f2fd", border: "#1e88e5", text: "#1565c0", activeBg: "#e8f0fe" },
  { bg: "#f3e5f5", border: "#8e24aa", text: "#6a1b9a", activeBg: "#f8eefa" },
  { bg: "#fff3e0", border: "#ef6c00", text: "#e65100", activeBg: "#fff8ed" },
  { bg: "#fce4ec", border: "#d81b60", text: "#ad1457", activeBg: "#fef0f3" },
  { bg: "#e0f2f1", border: "#00897b", text: "#00695c", activeBg: "#e8f6f5" },
];

export const TabbedApp: React.FC<TabbedAppProps> = ({ files }) => {
  const [activeFile, setActiveFile] = useState(files[0]?.file ?? "");
  const [cache, setCache] = useState<Record<string, TabCache>>({});
  const [loading, setLoading] = useState(true);
  const activeFileRef = useRef(activeFile);
  activeFileRef.current = activeFile;

  const fetchMarkdown = useCallback((file: string) => {
    setLoading(true);
    fetch(`api/markdown?file=${encodeURIComponent(file)}`)
      .then((r) => r.json())
      .then((data) => {
        setCache((prev) => ({ ...prev, [file]: { markdown: data.markdown, file } }));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (activeFile && !cache[activeFile]) {
      fetchMarkdown(activeFile);
    } else {
      setLoading(false);
    }
  }, [activeFile, cache, fetchMarkdown]);

  const handleTabClick = useCallback((file: string) => {
    setActiveFile(file);
  }, []);

  const handleMarkdownChange = useCallback(
    (md: string) => {
      const file = activeFileRef.current;
      setCache((prev) => ({ ...prev, [file]: { markdown: md, file } }));
      fetch("api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markdown: md, file }),
      }).catch((err) => console.error("Failed to save:", err));
    },
    []
  );

  if (files.length === 0) {
    return (
      <div style={emptyStyle}>
        <h2>No study plans found</h2>
        <p>Parse an SVG first: <code>npm run generate-md</code> or <code>npm run parse-all</code></p>
      </div>
    );
  }

  const singleTab = files.length === 1;
  const activeIdx = files.findIndex((f) => f.file === activeFile);
  const activeColor = TAB_COLORS[activeIdx % TAB_COLORS.length];

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#e8e4df", fontFamily: fonts.family }}>
      {!singleTab && (
        <TabBar
          files={files}
          activeFile={activeFile}
          activeColor={activeColor}
          onSelect={handleTabClick}
        />
      )}
      <div
        style={{
          position: "relative",
          backgroundColor: colors.bg,
          ...(singleTab
            ? {}
            : {
                borderTop: `3px solid ${activeColor.border}`,
                boxShadow: "0 -1px 0 rgba(0,0,0,0.05), 0 2px 8px rgba(0,0,0,0.08)",
                minHeight: "calc(100vh - 72px)",
              }),
        }}
      >
        {loading ? (
          <div style={loadingStyle}>Loading...</div>
        ) : cache[activeFile] ? (
          <App
            key={activeFile}
            initialMarkdown={cache[activeFile].markdown}
            onMarkdownChange={handleMarkdownChange}
          />
        ) : null}
      </div>
    </div>
  );
};

/* ── Tab bar ─────────────────────────────────────────────────────── */

const TabBar: React.FC<{
  files: FileEntry[];
  activeFile: string;
  activeColor: (typeof TAB_COLORS)[number];
  onSelect: (file: string) => void;
}> = ({ files, activeFile, activeColor, onSelect }) => {
  return (
    <div style={tabBarOuterStyle}>
      <div style={tabBarInnerStyle}>
        {files.map((f, i) => {
          const active = f.file === activeFile;
          const color = TAB_COLORS[i % TAB_COLORS.length];
          return (
            <FolderTab
              key={f.file}
              entry={f}
              color={color}
              active={active}
              index={i}
              totalTabs={files.length}
              onClick={() => onSelect(f.file)}
            />
          );
        })}
      </div>
    </div>
  );
};

/* ── Individual folder tab ───────────────────────────────────────── */

const TAB_HEIGHT = 44;
const TAB_SLANT = 14;

const FolderTab: React.FC<{
  entry: FileEntry;
  color: (typeof TAB_COLORS)[number];
  active: boolean;
  index: number;
  totalTabs: number;
  onClick: () => void;
}> = ({ entry, color, active, index, totalTabs, onClick }) => {
  const [hovered, setHovered] = useState(false);

  const wrapperStyle: React.CSSProperties = {
    position: "relative",
    zIndex: active ? 10 : hovered ? 5 : totalTabs - index,
    marginRight: "-10px",
    flexShrink: 0,
  };

  const svgWidth = 280;
  const svgHeight = TAB_HEIGHT + 4;

  const tabPath = `
    M 0,${svgHeight}
    L ${TAB_SLANT},4
    Q ${TAB_SLANT + 2},0 ${TAB_SLANT + 6},0
    L ${svgWidth - TAB_SLANT - 6},0
    Q ${svgWidth - TAB_SLANT - 2},0 ${svgWidth - TAB_SLANT},4
    L ${svgWidth},${svgHeight}
    Z
  `;

  const fillColor = active ? color.activeBg : hovered ? color.bg : "#f0ece7";
  const strokeColor = active ? color.border : hovered ? color.border + "88" : "#c8c3bc";
  const textColor = active ? color.text : hovered ? color.text : "#6b6560";
  const shadowFilter = active
    ? "drop-shadow(0 -2px 3px rgba(0,0,0,0.12))"
    : hovered
      ? "drop-shadow(0 -1px 2px rgba(0,0,0,0.08))"
      : "none";

  return (
    <div
      style={wrapperStyle}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      title={entry.title}
    >
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        style={{
          display: "block",
          cursor: active ? "default" : "pointer",
          filter: shadowFilter,
          transition: `filter ${transitions.fast}`,
        }}
      >
        {/* Tab shape fill */}
        <path
          d={tabPath}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={active ? 2 : 1}
          strokeLinejoin="round"
          style={{ transition: `all ${transitions.normal}` }}
        />

        {/* Subtle paper grain for active tab */}
        {active && (
          <path
            d={tabPath}
            fill="url(#grain)"
            opacity={0.03}
          />
        )}

        {/* Colored accent line at the top edge of active tab */}
        {active && (
          <line
            x1={TAB_SLANT + 4}
            y1={1.5}
            x2={svgWidth - TAB_SLANT - 4}
            y2={1.5}
            stroke={color.border}
            strokeWidth={3}
            strokeLinecap="round"
          />
        )}

        {/* Tab label */}
        <text
          x={svgWidth / 2}
          y={svgHeight / 2 + 1}
          textAnchor="middle"
          dominantBaseline="central"
          fill={textColor}
          fontSize={active ? 14 : 13}
          fontWeight={active ? 600 : 400}
          fontFamily={fonts.family}
          style={{ transition: `all ${transitions.fast}` }}
        >
          {truncateTitle(entry.title, active ? 26 : 24)}
        </text>

        {/* Noise texture definition */}
        <defs>
          <filter id="grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" />
          </filter>
        </defs>
      </svg>
    </div>
  );
};

function truncateTitle(title: string, max: number): string {
  if (title.length <= max) return title;
  return title.slice(0, max - 1) + "…";
}

/* ── Styles ──────────────────────────────────────────────────────── */

const tabBarOuterStyle: React.CSSProperties = {
  backgroundColor: "#e8e4df",
  paddingTop: "16px",
  paddingLeft: spacing.xl,
  paddingRight: spacing.xl,
  position: "sticky",
  top: 0,
  zIndex: 100,
};

const tabBarInnerStyle: React.CSSProperties = {
  maxWidth: "1800px",
  margin: "0 auto",
  display: "flex",
  alignItems: "flex-end",
  paddingLeft: "8px",
  overflowX: "auto",
  overflowY: "hidden",
};

const loadingStyle: React.CSSProperties = {
  textAlign: "center",
  padding: "80px 24px",
  fontSize: fonts.sizeXl,
  color: colors.textMuted,
  fontFamily: fonts.family,
};

const emptyStyle: React.CSSProperties = {
  textAlign: "center",
  padding: "80px 24px",
  fontFamily: fonts.family,
  color: colors.textSecondary,
};
