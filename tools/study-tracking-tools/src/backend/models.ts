export interface SubTopic {
  text: string;
}

export interface StudyBox {
  id: string;
  title: string;
  subtopics: SubTopic[];
  checked: boolean;
  phase: string;
  lane: "" | "cloud" | "edge";
  timelineStart: string;
  timelineEnd: string;
}

export interface FeatureItem {
  id: string;
  text: string;
  checked: boolean;
  group: string;
}

export interface FeaturePanel {
  level: string;
  heading: string;
  items: FeatureItem[];
}

export interface Phase {
  level: number;
  name: string;
  fullTitle: string;
  startDate: string;
  endDate: string;
  boxes: StudyBox[];
  cloudBoxes: StudyBox[];
  edgeBoxes: StudyBox[];
  features: FeaturePanel | null;
}

export interface FoundationItem {
  title: string;
  subtitle: string;
}

export interface Goal {
  title: string;
  descriptions: string[];
}

export interface Roadmap {
  title: string;
  foundations: FoundationItem[];
  phases: Phase[];
  goal: Goal;
}
