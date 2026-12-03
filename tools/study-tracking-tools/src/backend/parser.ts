import type {
  Roadmap,
  Phase,
  StudyBox,
  SubTopic,
  FeaturePanel,
  FeatureItem,
  FoundationItem,
  Goal,
} from "./models";

const CHECKBOX_CHECKED = /^\[x\]/i;
const CHECKBOX_UNCHECKED = /^\[ \]/;
const PHASE_HEADING = /^## (.+)/;
const TOPIC_HEADING = /^### (\[.\]) Topic: (.+)/;
const FEATURE_HEADING = /^### FEATURES YOU CAN BUILD/;
const SECTION_HEADING = /^#### (.+)/;
const DATE_RANGE = /^(\d{2}\/\d{2}\/\d{4})\s*-\s*(\d{2}\/\d{2}\/\d{4})/;
const TIMELINE_LINE = /^\*\*Timeline:\*\*\s*(.+)/;
const BOLD_LINE = /^\*\*(.+?)\*\*$/;
const BULLET_PREFIX = /^[·•\-]\s*/;
const CAPSTONE_HEADING = /^## Capstone: (.+)/;
const PREREQ_HEADING = /^## Prerequisites/;
const PREREQ_ITEM = /^- \*\*(.+?)\*\*\s*—\s*(.+)/;

function trimLines(md: string): string[] {
  return md.split("\n").map((l) => l.trimEnd());
}

export function parseMarkdown(md: string): Roadmap {
  const lines = trimLines(md);
  const roadmap: Roadmap = {
    title: "AI Study Roadmap",
    foundations: [],
    phases: [],
    goal: { title: "", descriptions: [] },
  };

  let i = 0;
  let currentPhase: Phase | null = null;
  let currentBox: StudyBox | null = null;
  let inFeatures = false;
  let currentFeatureGroup = "";
  let inPrereqs = false;
  let inCapstone = false;
  let collectingSubtopics = false;
  let targetLane: "" | "cloud" | "edge" = "";

  function pushBox() {
    if (!currentBox || !currentPhase) return;
    if (currentBox.lane === "cloud") {
      currentPhase.cloudBoxes.push(currentBox);
    } else if (currentBox.lane === "edge") {
      currentPhase.edgeBoxes.push(currentBox);
    } else {
      currentPhase.boxes.push(currentBox);
    }
    currentBox = null;
    collectingSubtopics = false;
  }

  function pushPhase() {
    pushBox();
    if (currentPhase) {
      roadmap.phases.push(currentPhase);
    }
    currentPhase = null;
    inFeatures = false;
    targetLane = "";
  }

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("# ") && !line.startsWith("## ")) {
      roadmap.title = line.replace(/^# /, "").trim();
      i++;
      continue;
    }

    const prereqMatch = line.match(PREREQ_HEADING);
    if (prereqMatch) {
      pushPhase();
      inPrereqs = true;
      inCapstone = false;
      i++;
      continue;
    }

    if (inPrereqs) {
      const pItem = line.match(PREREQ_ITEM);
      if (pItem) {
        roadmap.foundations.push({ title: pItem[1], subtitle: pItem[2] });
        i++;
        continue;
      }
      if (line.match(PHASE_HEADING)) {
        inPrereqs = false;
      } else {
        i++;
        continue;
      }
    }

    const capstoneMatch = line.match(CAPSTONE_HEADING);
    if (capstoneMatch) {
      pushPhase();
      inCapstone = true;
      roadmap.goal.title = capstoneMatch[1];
      i++;
      continue;
    }

    if (inCapstone) {
      if (line.startsWith("- ")) {
        roadmap.goal.descriptions.push(line.replace(/^- /, ""));
      }
      i++;
      continue;
    }

    const phaseMatch = line.match(PHASE_HEADING);
    if (phaseMatch && !line.match(CAPSTONE_HEADING)) {
      pushPhase();
      const fullTitle = phaseMatch[1];
      const levelMatch = fullTitle.match(/LEVEL (\d+)/);
      const level = levelMatch ? parseInt(levelMatch[1], 10) : 0;
      currentPhase = {
        level,
        name: `LEVEL ${level}`,
        fullTitle,
        startDate: "",
        endDate: "",
        boxes: [],
        cloudBoxes: [],
        edgeBoxes: [],
        features: null,
      };
      inFeatures = false;
      targetLane = "";
      i++;

      if (i < lines.length) {
        const dateMatch = lines[i].match(DATE_RANGE);
        if (dateMatch) {
          currentPhase.startDate = dateMatch[1];
          currentPhase.endDate = dateMatch[2];
          i++;
        }
      }
      continue;
    }

    const sectionMatch = line.match(SECTION_HEADING);
    if (sectionMatch && currentPhase) {
      pushBox();
      const label = sectionMatch[1].trim().toUpperCase();
      if (label.includes("CLOUD")) {
        targetLane = "cloud";
      } else if (label.includes("EDGE") || label.includes("EMBEDDED")) {
        targetLane = "edge";
      }
      i++;
      continue;
    }

    const featureMatch = line.match(FEATURE_HEADING);
    if (featureMatch && currentPhase) {
      pushBox();
      inFeatures = true;
      currentFeatureGroup = "";
      currentPhase.features = {
        level: currentPhase.name,
        heading: "FEATURES YOU CAN BUILD",
        items: [],
      };
      i++;
      continue;
    }

    if (inFeatures && currentPhase?.features) {
      const boldMatch = line.match(BOLD_LINE);
      if (boldMatch) {
        currentFeatureGroup = boldMatch[1];
        i++;
        continue;
      }

      const cbChecked = line.match(CHECKBOX_CHECKED);
      const cbUnchecked = line.match(CHECKBOX_UNCHECKED);
      if (cbChecked || cbUnchecked) {
        const checked = !!cbChecked;
        const text = line.replace(/^\[.\]\s*/, "").trim();
        const item: FeatureItem = {
          id: `fp${currentPhase.level}-${currentPhase.features.items.length + 1}`,
          text,
          checked,
          group: currentFeatureGroup,
        };
        currentPhase.features.items.push(item);
        i++;
        continue;
      }

      if (line.trim() === "") {
        i++;
        continue;
      }

      inFeatures = false;
    }

    const topicMatch = line.match(TOPIC_HEADING);
    if (topicMatch && currentPhase) {
      pushBox();
      const checkMark = topicMatch[1];
      const title = topicMatch[2];
      const checked = /x/i.test(checkMark);
      const boxIndex =
        currentPhase.boxes.length +
        currentPhase.cloudBoxes.length +
        currentPhase.edgeBoxes.length;
      currentBox = {
        id: `l${currentPhase.level}-${boxIndex + 1}`,
        title,
        subtopics: [],
        checked,
        phase: currentPhase.name,
        lane: targetLane,
        timelineStart: "",
        timelineEnd: "",
      };
      collectingSubtopics = false;
      i++;
      continue;
    }

    if (currentBox) {
      if (line === "**Topics breakdown**") {
        collectingSubtopics = true;
        i++;
        continue;
      }

      const tlMatch = line.match(TIMELINE_LINE);
      if (tlMatch) {
        const dateMatch = tlMatch[1].match(DATE_RANGE);
        if (dateMatch) {
          currentBox.timelineStart = dateMatch[1];
          currentBox.timelineEnd = dateMatch[2];
        }
        collectingSubtopics = false;
        i++;
        continue;
      }

      if (collectingSubtopics && line.trim() && !line.startsWith("**") && !line.startsWith("###")) {
        currentBox.subtopics.push({ text: line.trim() });
        i++;
        continue;
      }
    }

    i++;
  }

  pushPhase();
  return roadmap;
}

export function toggleCheckbox(md: string, id: string, checked: boolean): string {
  const lines = md.split("\n");
  const roadmap = parseMarkdown(md);
  let targetText = "";

  for (const phase of roadmap.phases) {
    for (const box of [...phase.boxes, ...phase.cloudBoxes, ...phase.edgeBoxes]) {
      if (box.id === id) {
        targetText = box.title;
        break;
      }
    }
    if (targetText) break;
    if (phase.features) {
      for (const item of phase.features.items) {
        if (item.id === id) {
          targetText = item.text;
          break;
        }
      }
    }
    if (targetText) break;
  }

  if (!targetText) return md;

  const from = checked ? "[ ]" : "[x]";
  const to = checked ? "[x]" : "[ ]";

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(targetText) && lines[i].includes(from)) {
      lines[i] = lines[i].replace(from, to);
      break;
    }
  }

  return lines.join("\n");
}
