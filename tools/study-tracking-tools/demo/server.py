"""
Demo server for the Study Tracking Tools.

Serves the built React app and provides a multi-file API to read/write Markdown
files from shared-markdowns/. The React app renders tabs — one per Markdown file.

Usage:
    python server.py                    # defaults: port 8765, auto-open browser
    python server.py --port 9000        # custom port
    python server.py --no-open          # don't open browser
"""

import argparse
import json
import sys
import webbrowser
from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import parse_qs, urlparse

SCRIPT_DIR = Path(__file__).resolve().parent
TOOL_ROOT = SCRIPT_DIR.parent                            # tools/study-tracking-tools
TOOLS_ROOT = TOOL_ROOT.parent                            # tools/

SHARED_ASSETS = TOOLS_ROOT / "shared-assets"
SHARED_MARKDOWNS = TOOLS_ROOT / "shared-markdowns"
DIST_DIR = SCRIPT_DIR / "dist"

sys.path.insert(0, str(TOOL_ROOT))


def list_markdowns() -> list[dict]:
    """Return all .md files in shared-markdowns/ as {file, title} dicts."""
    SHARED_MARKDOWNS.mkdir(parents=True, exist_ok=True)
    result = []
    for md_path in sorted(SHARED_MARKDOWNS.glob("*.md")):
        title = md_path.stem.replace("-", " ").title()
        first_line = md_path.read_text(encoding="utf-8").split("\n", 1)[0]
        if first_line.startswith("# "):
            title = first_line[2:].strip()
        result.append({"file": md_path.name, "title": title})
    return result


def _resolve_file(params: dict) -> Path:
    """Extract the 'file' query param and resolve to a safe path inside shared-markdowns/."""
    name = params.get("file", [None])[0]
    if not name:
        mds = list_markdowns()
        name = mds[0]["file"] if mds else "untitled.md"
    safe = Path(name).name
    return SHARED_MARKDOWNS / safe


def read_markdown(path: Path) -> str:
    if not path.exists():
        return f"# {path.stem.replace('-', ' ').title()}\n\nEmpty study plan."
    return path.read_text(encoding="utf-8")


def save_markdown(path: Path, content: str):
    SHARED_MARKDOWNS.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


class DemoHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST_DIR), **kwargs)

    def _json_response(self, data, status=200):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

    def do_GET(self):
        parsed = urlparse(self.path)
        params = parse_qs(parsed.query)

        if parsed.path == "/api/list":
            self._json_response({"files": list_markdowns()})
            return

        if parsed.path == "/api/markdown":
            md_path = _resolve_file(params)
            md = read_markdown(md_path)
            self._json_response({"markdown": md, "file": md_path.name})
            return

        if parsed.path == "/api/svg":
            name = params.get("file", [None])[0]
            svg_path = SHARED_ASSETS / Path(name).name if name else None
            if svg_path and svg_path.exists():
                data = svg_path.read_bytes()
                self.send_response(200)
                self.send_header("Content-Type", "image/svg+xml")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(data)
            else:
                self.send_error(404, "SVG not found")
            return

        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        params = parse_qs(parsed.query)

        if parsed.path == "/api/save":
            length = int(self.headers.get("Content-Length", 0))
            body = self.rfile.read(length)
            try:
                data = json.loads(body)
                md = data.get("markdown", "")
                file_param = data.get("file") or (params.get("file", [None])[0])
                md_path = SHARED_MARKDOWNS / Path(file_param).name if file_param else _resolve_file(params)
                save_markdown(md_path, md)
                self._json_response({"ok": True, "file": md_path.name})
            except (json.JSONDecodeError, KeyError) as e:
                self.send_error(400, str(e))
            return

        self.send_error(405)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def log_message(self, format, *args):
        print(f"[demo] {args[0]}")


def main():
    parser = argparse.ArgumentParser(description="Study Tracking Tools Demo Server")
    parser.add_argument("--port", type=int, default=8765, help="Port to serve on")
    parser.add_argument("--no-open", action="store_true", help="Don't open browser")
    args = parser.parse_args()

    mds = list_markdowns()
    if mds:
        print(f"Found {len(mds)} markdown(s): {', '.join(m['file'] for m in mds)}")
    else:
        print("No markdowns found in shared-markdowns/. Parse an SVG first.")

    if not DIST_DIR.exists():
        DIST_DIR.mkdir(parents=True, exist_ok=True)
        print(f"Warning: {DIST_DIR} was empty. Run 'npm run build' first.")
        create_fallback_html()

    server = HTTPServer(("127.0.0.1", args.port), DemoHandler)
    url = f"http://localhost:{args.port}"
    print(f"Serving at {url}")

    if not args.no_open:
        webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down.")
        server.server_close()


def create_fallback_html():
    html = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Study Tracking Tools</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Segoe UI', system-ui, sans-serif; background: #f5f5f5; padding: 24px; }
  .container { max-width: 1800px; margin: 0 auto; }
  h1 { text-align: center; color: #333; margin-bottom: 24px; }
  .info { text-align: center; color: #666; padding: 48px; }
  .info code { background: #e0e0e0; padding: 2px 8px; border-radius: 4px; }
</style>
</head>
<body>
<div class="container">
  <h1>Study Tracking Tools</h1>
  <div class="info">
    <p>The React app is not built yet.</p>
    <p>Run <code>npm run build</code> in the study-tracking-tools directory, then restart this server.</p>
  </div>
</div>
</body>
</html>"""
    (DIST_DIR / "index.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    main()
