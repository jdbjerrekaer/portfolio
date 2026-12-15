#!/usr/bin/env bash
# Rebuilds public/demos/yadl/plugin.html from the YADL plugin source.
# Builds in a throwaway copy, so the plugin repo (and its missing node_modules) is untouched.
# Usage: scripts/build-yadl-demo.sh [path-to-yadl-repo]
set -euo pipefail
SRC="${1:-$HOME/projects/Yet-Another-Design-Linter}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/demos/yadl/plugin.html"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

rsync -a --exclude dist --exclude node_modules "$SRC/" "$WORK/"
(cd "$WORK" && npm ci --no-audit --no-fund --silent && npx vite build --logLevel warn)

# Demo-only patch: an embedded demo must not grab focus on load, or the browser scrolls the
# host page down to it. Programmatic focus is ignored until the visitor clicks or types inside.
python3 - "$WORK/dist/index.html" "$OUT" <<'PY'
import sys
src, out = sys.argv[1:]
html = open(src).read()
guard = """<script>
/* portfolio edit: embedded in a case study, the demo must not grab focus on load. */
(function () {
  if (window.self === window.top) return;
  var focus = HTMLElement.prototype.focus, armed = false;
  HTMLElement.prototype.focus = function () { if (armed) return focus.apply(this, arguments); };
  function arm() { armed = true; }
  addEventListener('pointerdown', arm, true);
  addEventListener('keydown', arm, true);
})();
</script>
"""
assert "<head>" in html, "no <head> in build output"
open(out, "w").write(html.replace("<head>", "<head>\n" + guard, 1))
PY
echo "wrote $OUT ($(wc -c < "$OUT") bytes) from $(git -C "$SRC" log -1 --format='%h %s')"
