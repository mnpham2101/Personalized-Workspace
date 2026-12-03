export type BoxRole = "study-box" | "project-box" | "foundation-box" | "goal-box";

export interface BoxProps {
  id: string;
  title: string;
  subtitle?: string;
  items?: string[];
  done: boolean;
  role: BoxRole;
  timeline?: { start: string; end: string };
  group?: string;
  colorBg: string;
  colorBorder: string;
  onToggle?: (id: string, checked: boolean) => void;
}

export interface TimelineMarker {
  label: string;
  phase: string;
  position: "start" | "end";
  color: string;
}

export interface LaneSplit {
  cloudBoxes: BoxProps[];
  edgeBoxes: BoxProps[];
}
