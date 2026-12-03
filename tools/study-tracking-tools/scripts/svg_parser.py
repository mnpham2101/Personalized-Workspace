"""
SVG Study Roadmap Parser

Parses AI-study-roadmap.svg (and future roadmap SVGs following the same template)
into structured data, then produces a Markdown tracking document.

Public API:
    detect_phases(svg_path)   -> list[Phase]
    detect_boxes(svg_path)    -> list[StudyBox]
    detect_features(svg_path) -> list[FeaturePanel]
    svg_to_markdown(svg_path, output_path=None, dates=None) -> str
"""

from __future__ import annotations

import re
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from pathlib import Path
from typing import Optional

NS = {"svg": "http://www.w3.org/2000/svg"}


# ── Data classes ──────────────────────────────────────────────────────

@dataclass
class SubTopic:
    text: str


@dataclass
class StudyBox:
    id: str
    title: str
    subtopics: list[SubTopic] = field(default_factory=list)
    checked: bool = False
    phase: str = ""
    lane: str = ""  # "", "cloud", "edge"
    css_class: str = ""
    y: float = 0.0


@dataclass
class FeatureItem:
    id: str
    text: str
    checked: bool = False
    group: str = ""


@dataclass
class FeaturePanel:
    level: str
    heading: str
    items: list[FeatureItem] = field(default_factory=list)


@dataclass
class Phase:
    level: int
    name: str
    full_title: str
    color: str
    y: float = 0.0
    start_date: str = ""
    end_date: str = ""


@dataclass
class FoundationBox:
    title: str
    subtitle: str


# ── Internal helpers ──────────────────────────────────────────────────

def _strip_ns(tag: str) -> str:
    return re.sub(r"\{[^}]+\}", "", tag)


def _text_content(elem) -> str:
    parts: list[str] = []
    if elem.text:
        parts.append(elem.text.strip())
    for child in elem:
        tag = _strip_ns(child.tag)
        if tag == "tspan":
            t = (child.text or "").strip()
            if t:
                parts.append(t)
        else:
            parts.append(_text_content(child))
        if child.tail:
            parts.append(child.tail.strip())
    return " ".join(p for p in parts if p)


def _get_texts_by_class(group, cls: str) -> list[str]:
    results = []
    for elem in group.iter():
        tag = _strip_ns(elem.tag)
        if tag == "text":
            css = elem.get("class", "")
            if cls in css.split():
                results.append(_text_content(elem))
    return results


def _get_subtopics(group) -> list[SubTopic]:
    subs = []
    for elem in group.iter():
        tag = _strip_ns(elem.tag)
        if tag == "tspan":
            t = (elem.text or "").strip()
            if t:
                subs.append(SubTopic(text=t))
    return subs


def _get_rect_y(group) -> float:
    for elem in group:
        tag = _strip_ns(elem.tag)
        if tag == "rect":
            y_val = elem.get("y")
            if y_val:
                return float(y_val)
    return 0.0


def _parse_tree(svg_path: str | Path) -> ET.Element:
    tree = ET.parse(str(svg_path))
    root = tree.getroot()
    return root


def _classify_lane(css_class: str) -> str:
    if "l2c" in css_class or "l3c" in css_class:
        return "cloud"
    if "l2e" in css_class or "l3e" in css_class:
        return "edge"
    return ""


def _classify_phase(box_id: str) -> str:
    if box_id.startswith("l1"):
        return "LEVEL 1"
    if box_id.startswith("l2"):
        return "LEVEL 2"
    if box_id.startswith("l3"):
        return "LEVEL 3"
    return ""


# ── Public API ────────────────────────────────────────────────────────

def detect_phases(svg_path: str | Path) -> list[Phase]:
    """Detect level/phase headers from the SVG."""
    root = _parse_tree(svg_path)
    phases: list[Phase] = []

    level_colors = {
        "LEVEL 1": "#2e7d32",
        "LEVEL 2": "#1565c0",
        "LEVEL 3": "#6a1b9a",
    }

    for rect in root.iter():
        tag = _strip_ns(rect.tag)
        if tag != "rect":
            continue
        fill = rect.get("fill", "")
        if fill not in level_colors.values():
            continue

        y = float(rect.get("y", 0))

        for level_name, color in level_colors.items():
            if fill == color:
                sibling_text = None
                for text_elem in root.iter():
                    t_tag = _strip_ns(text_elem.tag)
                    if t_tag == "text" and "sh" in text_elem.get("class", ""):
                        t_y = float(text_elem.get("y", 0))
                        if abs(t_y - y) < 40:
                            sibling_text = _text_content(text_elem)
                            break

                full_title = sibling_text or level_name
                level_num = int(level_name.split()[-1])
                phases.append(Phase(
                    level=level_num,
                    name=level_name,
                    full_title=full_title,
                    color=color,
                    y=y,
                ))
                break

    phases.sort(key=lambda p: p.y)
    return phases


def detect_boxes(svg_path: str | Path) -> list[StudyBox]:
    """Detect study-topic boxes (not feature items)."""
    root = _parse_tree(svg_path)
    boxes: list[StudyBox] = []

    for group in root.iter():
        tag = _strip_ns(group.tag)
        if tag != "g":
            continue

        css_class = group.get("class", "")
        box_id = group.get("id", "")

        if "box" not in css_class:
            continue
        if box_id.startswith("fp"):
            continue
        if "fbox" in css_class:
            continue
        if not box_id:
            continue

        titles = _get_texts_by_class(group, "title")
        title = titles[0] if titles else ""

        subtopics = _get_subtopics(group)
        checked = group.get("data-checked", "false") == "true"
        phase = _classify_phase(box_id)
        lane = _classify_lane(css_class)
        y = _get_rect_y(group)

        boxes.append(StudyBox(
            id=box_id,
            title=title,
            subtopics=subtopics,
            checked=checked,
            phase=phase,
            lane=lane,
            css_class=css_class,
            y=y,
        ))

    boxes.sort(key=lambda b: (b.phase, b.y, b.id))
    return boxes


def detect_features(svg_path: str | Path) -> list[FeaturePanel]:
    """Detect feature-panel items from the right side of the SVG."""
    root = _parse_tree(svg_path)
    panels: list[FeaturePanel] = []
    current_panel: Optional[FeaturePanel] = None
    current_group_name = ""

    fp_head_texts: list[tuple[float, str]] = []
    fp_groups: list[tuple[float, str]] = []
    fp_items: list[tuple[float, str, str, bool, str]] = []

    panel_rects: list[tuple[float, str]] = []
    for rect in root.iter():
        tag = _strip_ns(rect.tag)
        if tag == "rect":
            x = float(rect.get("x", "0"))
            if x >= 1680:
                fill = rect.get("fill", "")
                stroke = rect.get("stroke", "")
                y = float(rect.get("y", "0"))
                if fill and fill != "white" and "none" not in fill:
                    panel_rects.append((y, fill))

    for text_elem in root.iter():
        tag = _strip_ns(text_elem.tag)
        if tag != "text":
            continue
        css = text_elem.get("class", "")
        x = float(text_elem.get("x", "0"))
        y = float(text_elem.get("y", "0"))

        if x < 1680:
            continue

        if "fp-head" in css:
            fp_head_texts.append((y, _text_content(text_elem)))
        elif "fp-group" in css:
            fp_groups.append((y, _text_content(text_elem)))

    for group in root.iter():
        tag = _strip_ns(group.tag)
        if tag != "g":
            continue
        box_id = group.get("id", "")
        css = group.get("class", "")
        if not box_id.startswith("fp"):
            continue

        checked = group.get("data-checked", "false") == "true"
        texts = _get_texts_by_class(group, "fp-item")
        item_text = texts[0] if texts else ""

        level_prefix = box_id.split("-")[0]
        level_num = level_prefix.replace("fp", "")

        y = 0.0
        for child in group:
            if _strip_ns(child.tag) == "rect":
                y = float(child.get("y", "0"))
                break

        fp_items.append((y, box_id, item_text, checked, level_num))

    fp_items.sort(key=lambda x: x[0])
    fp_groups.sort(key=lambda x: x[0])

    level_map: dict[str, FeaturePanel] = {}
    for level_num in ["1", "2", "3"]:
        heading = "FEATURES YOU CAN BUILD"
        panel = FeaturePanel(level=f"LEVEL {level_num}", heading=heading)
        level_map[level_num] = panel
        panels.append(panel)

    for y_item, box_id, text, checked, level_num in fp_items:
        if level_num not in level_map:
            continue
        panel = level_map[level_num]

        group_name = ""
        best_dist = float("inf")
        for y_g, g_name in fp_groups:
            if y_g < y_item:
                dist = y_item - y_g
                if dist < best_dist:
                    best_dist = dist
                    group_name = g_name

        panel.items.append(FeatureItem(
            id=box_id,
            text=text,
            checked=checked,
            group=group_name,
        ))

    return panels


def detect_foundations(svg_path: str | Path) -> list[FoundationBox]:
    """Detect prerequisite foundation boxes (dashed, non-interactive)."""
    root = _parse_tree(svg_path)
    foundations: list[FoundationBox] = []

    for group in root.iter():
        tag = _strip_ns(group.tag)
        if tag != "g":
            continue
        css = group.get("class", "")
        if "fbox" not in css:
            continue

        titles = _get_texts_by_class(group, "ft")
        subs = _get_texts_by_class(group, "fs")

        foundations.append(FoundationBox(
            title=titles[0] if titles else "",
            subtitle=subs[0] if subs else "",
        ))

    return foundations


def detect_goal(svg_path: str | Path) -> dict:
    """Detect the capstone goal box at the bottom."""
    root = _parse_tree(svg_path)
    for group in root.iter():
        tag = _strip_ns(group.tag)
        if tag != "g":
            continue
        css = group.get("class", "")
        if "goal" not in css:
            continue
        texts = []
        for t in group.iter():
            if _strip_ns(t.tag) == "text":
                texts.append(_text_content(t))
        return {
            "title": texts[0] if len(texts) > 0 else "",
            "descriptions": texts[1:],
        }
    return {"title": "", "descriptions": []}


def _default_dates() -> dict[str, tuple[str, str]]:
    """Generate default date ranges for each phase."""
    return {
        "LEVEL 1": ("12/12/2026", "01/30/2027"),
        "LEVEL 2": ("02/01/2027", "04/30/2027"),
        "LEVEL 3": ("05/01/2027", "08/31/2027"),
    }


def _phase_topic_dates(phase_name: str, topic_index: int, topic_count: int,
                       phase_start: str, phase_end: str) -> tuple[str, str]:
    """Distribute date ranges across topics within a phase."""
    start = datetime.strptime(phase_start, "%m/%d/%Y")
    end = datetime.strptime(phase_end, "%m/%d/%Y")
    total_days = (end - start).days
    if topic_count <= 0:
        return phase_start, phase_end
    days_per = total_days // topic_count
    t_start = start + timedelta(days=days_per * topic_index)
    t_end = t_start + timedelta(days=days_per - 1)
    if topic_index == topic_count - 1:
        t_end = end
    return t_start.strftime("%m/%d/%Y"), t_end.strftime("%m/%d/%Y")


def svg_to_markdown(
    svg_path: str | Path,
    output_path: str | Path | None = None,
    dates: dict[str, tuple[str, str]] | None = None,
) -> str:
    """
    Convert an SVG roadmap to a Markdown tracking document.

    Args:
        svg_path: Path to the SVG file.
        output_path: Optional path to write the .md file.
        dates: Optional dict mapping phase name -> (start_date, end_date).
               Defaults to placeholder dates if not supplied.

    Returns:
        The Markdown string.
    """
    svg_path = Path(svg_path)
    if dates is None:
        dates = _default_dates()

    phases = detect_phases(svg_path)
    boxes = detect_boxes(svg_path)
    features = detect_features(svg_path)
    foundations = detect_foundations(svg_path)
    goal = detect_goal(svg_path)

    lines: list[str] = []

    # Title
    lines.append("# AI Study Roadmap\n")

    # Foundations
    if foundations:
        lines.append("## Prerequisites — Strong Foundation Assumed\n")
        for fb in foundations:
            lines.append(f"- **{fb.title}** — {fb.subtitle}")
        lines.append("")

    # Phases
    feature_map: dict[str, FeaturePanel] = {}
    for fp in features:
        feature_map[fp.level] = fp

    for phase in phases:
        phase_key = phase.name
        p_start, p_end = dates.get(phase_key, ("TBD", "TBD"))
        phase.start_date = p_start
        phase.end_date = p_end

        lines.append(f"## {phase.full_title}")
        lines.append(f"{p_start} - {p_end}\n")

        phase_boxes = [b for b in boxes if b.phase == phase_key and b.lane == ""]
        cloud_boxes = [b for b in boxes if b.phase == phase_key and b.lane == "cloud"]
        edge_boxes = [b for b in boxes if b.phase == phase_key and b.lane == "edge"]

        def _write_boxes(box_list: list[StudyBox], section_label: str = ""):
            if section_label:
                lines.append(f"#### {section_label}\n")
            for i, box in enumerate(box_list):
                check = "[x]" if box.checked else "[ ]"
                lines.append(f"### {check} Topic: {box.title}")

                if box.subtopics:
                    lines.append("**Topics breakdown**")
                    for st in box.subtopics:
                        lines.append(f"{st.text}")
                    lines.append("")

                t_start, t_end = _phase_topic_dates(
                    phase_key, i, len(box_list), p_start, p_end
                )
                lines.append(f"**Timeline:** {t_start} - {t_end}\n")

        _write_boxes(phase_boxes)

        if cloud_boxes or edge_boxes:
            if cloud_boxes:
                _write_boxes(cloud_boxes, "CLOUD / ENTERPRISE")
            if edge_boxes:
                _write_boxes(edge_boxes, "EMBEDDED / EDGE")

        # Features
        fp = feature_map.get(phase_key)
        if fp:
            lines.append(f"### {fp.heading}\n")
            current_group = ""
            for item in fp.items:
                if item.group and item.group != current_group:
                    current_group = item.group
                    lines.append(f"**{current_group}**")
                check = "[x]" if item.checked else "[ ]"
                lines.append(f"{check} {item.text}")
            lines.append("")

    # Goal
    if goal["title"]:
        lines.append("---\n")
        lines.append(f"## Capstone: {goal['title']}\n")
        for desc in goal["descriptions"]:
            lines.append(f"- {desc}")
        lines.append("")

    md = "\n".join(lines)

    if output_path:
        output_path = Path(output_path)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(md, encoding="utf-8")

    return md


def parse_all(assets_dir: Path, markdowns_dir: Path):
    """Parse every .svg in assets_dir and write a matching .md in markdowns_dir."""
    markdowns_dir.mkdir(parents=True, exist_ok=True)
    svgs = sorted(assets_dir.glob("*.svg"))
    if not svgs:
        print(f"No SVG files found in {assets_dir}")
        return
    for svg_path in svgs:
        md_name = svg_path.stem + ".md"
        out_path = markdowns_dir / md_name
        try:
            svg_to_markdown(svg_path, out_path)
            print(f"  {svg_path.name} -> {md_name}")
        except Exception as e:
            print(f"  {svg_path.name} FAILED: {e}")


if __name__ == "__main__":
    import sys

    # ── Edit these defaults for your roadmap ──────────────────────────
    SHARED_ASSETS = Path(__file__).resolve().parent.parent.parent / "shared-assets"
    SHARED_MARKDOWNS = Path(__file__).resolve().parent.parent.parent / "shared-markdowns"
    DEFAULT_SVG = SHARED_ASSETS / "AI-study-roadmap.svg"
    DEFAULT_MD = SHARED_MARKDOWNS / "AI-study-roadmap.md"
    # ──────────────────────────────────────────────────────────────────

    if len(sys.argv) > 1 and sys.argv[1] == "--all":
        print(f"Parsing all SVGs in {SHARED_ASSETS} ...")
        parse_all(SHARED_ASSETS, SHARED_MARKDOWNS)
    else:
        svg = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SVG
        out = Path(sys.argv[2]) if len(sys.argv) > 2 else DEFAULT_MD
        svg_to_markdown(svg, out)
        print(f"Markdown written to {out}")
