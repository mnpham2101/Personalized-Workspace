export const colors = {
  /* Phase header backgrounds */
  level1: "#2e7d32",
  level2: "#1565c0",
  level3: "#6a1b9a",
  goal: "#e65100",

  /* Box backgrounds */
  l1Box: "#e8f5e9",
  l1Border: "#43a047",

  l2Box: "#e3f2fd",
  l2Border: "#1e88e5",

  l2CloudBox: "#e1f5fe",
  l2CloudBorder: "#0288d1",

  l2EdgeBox: "#fff3e0",
  l2EdgeBorder: "#ef6c00",

  l3Box: "#f3e5f5",
  l3Border: "#8e24aa",

  l3CloudBox: "#ede7f6",
  l3CloudBorder: "#5e35b1",

  l3EdgeBox: "#fbe9e7",
  l3EdgeBorder: "#d84315",

  goalBox: "#fff8e1",
  goalBorder: "#f9a825",

  foundationBox: "#fafafa",
  foundationBorder: "#9e9e9e",

  /* Feature panels */
  fp1Bg: "#f1f8e9",
  fp1Border: "#c5e1a5",
  fp1Accent: "#43a047",
  fp1Head: "#2e7d32",

  fp2Bg: "#e8f0fe",
  fp2Border: "#90caf9",
  fp2Accent: "#1e88e5",
  fp2Head: "#1565c0",

  fp3Bg: "#f3e5f5",
  fp3Border: "#ce93d8",
  fp3Accent: "#8e24aa",
  fp3Head: "#6a1b9a",

  /* Lane backgrounds (semi-transparent) */
  cloudLaneBg: "rgba(227, 242, 253, 0.2)",
  edgeLaneBg: "rgba(255, 243, 224, 0.2)",
  laneDivider: "#cccccc",

  /* Checkbox */
  checkboxBg: "#ffffff",
  checkboxBorder: "#aaaaaa",
  checkboxCheckedBg: "#43a047",
  checkboxCheckedBorder: "#388e3c",
  checkmark: "#ffffff",

  /* General */
  textPrimary: "#212121",
  textSecondary: "#444444",
  textMuted: "#666666",
  textLight: "#888888",
  white: "#ffffff",
  bg: "#f5f5f5",
  cardShadow: "rgba(0, 0, 0, 0.08)",
  hoverShadow: "rgba(0, 0, 0, 0.18)",

  /* Timeline */
  timelineLine: "#bdbdbd",
  timelineLabel: "#757575",
  timelineDot: "#9e9e9e",
  timelineDotActive: "#43a047",
};

export const fonts = {
  family: "'Segoe UI', system-ui, -apple-system, sans-serif",
  sizeXs: "11px",
  sizeSm: "12.5px",
  sizeMd: "14px",
  sizeLg: "15px",
  sizeXl: "17px",
  sizeXxl: "19px",
  sizeTitle: "24px",
  weightNormal: 400 as const,
  weightMedium: 500 as const,
  weightSemibold: 600 as const,
  weightBold: 700 as const,
};

export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "12px",
  lg: "16px",
  xl: "24px",
  xxl: "32px",
  xxxl: "48px",
};

export const radii = {
  sm: "4px",
  md: "6px",
  lg: "8px",
  xl: "10px",
};

export const shadows = {
  card: `0 1px 3px ${colors.cardShadow}`,
  hover: `0 4px 10px ${colors.hoverShadow}`,
};

export const transitions = {
  fast: "0.15s ease",
  normal: "0.2s ease",
};

export const layout = {
  maxWidth: "1800px",
  mainContentWidth: "68%",
  featurePanelWidth: "30%",
  timelineWidth: "60px",
  boxMinHeight: "120px",
  phaseHeaderHeight: "36px",
  gridGap: "16px",
  laneSplitGap: "12px",
};
