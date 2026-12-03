import * as path from "path";

const TOOL_ROOT = path.resolve(__dirname, "..");
const TOOLS_ROOT = path.resolve(TOOL_ROOT, "..");

export const PATHS = {
  TOOL_ROOT,
  TOOLS_ROOT,
  SHARED_ASSETS: path.join(TOOLS_ROOT, "shared-assets"),
  SHARED_MARKDOWNS: path.join(TOOLS_ROOT, "shared-markdowns"),
  SVG_ROADMAP: path.join(TOOLS_ROOT, "shared-assets", "AI-study-roadmap.svg"),
  MARKDOWN_FILE: path.join(TOOLS_ROOT, "shared-markdowns", "AI-study-roadmap.md"),
  SCRIPTS: path.join(TOOL_ROOT, "scripts"),
  BACKEND_SRC: path.join(TOOL_ROOT, "src", "backend"),
  FRONTEND_SRC: path.join(TOOL_ROOT, "src", "frontend"),
  DEMO: path.join(TOOL_ROOT, "demo"),
};

export const API_PORT = 8765;
export const API_BASE = `http://localhost:${API_PORT}`;
