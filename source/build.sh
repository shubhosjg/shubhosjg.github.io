#!/usr/bin/env bash
# Rebuilds every CV file from the sources in this folder.
#   Public (committed):   ../Shubhojit_Ghosh_CV.pdf, ../Shubhojit_Ghosh_CV.docx
#   With references:      out/*_with_References.* (only if references.local.json exists; never committed)
set -euo pipefail
cd "$(dirname "$0")"
CHROME=$(command -v google-chrome || command -v chromium || command -v chromium-browser)
pdf() { "$CHROME" --headless=new --no-sandbox --disable-gpu --allow-file-access-from-files --no-pdf-header-footer --print-to-pdf="$2" "file://$PWD/$1" 2>/dev/null; }

pdf cv.html ../Shubhojit_Ghosh_CV.pdf
OUT=../Shubhojit_Ghosh_CV.docx node build_docx.js

if [ -f references.local.json ]; then
  mkdir -p out
  python3 - <<'PY'
import json,html
refs=json.load(open('references.local.json'))
s=open('cv.html').read()
blk=''.join(f'<div class="aw"><b>{html.escape(r["name"])}</b>{html.escape(r["role"])}<br><span>{html.escape(r["phone"])}<br>{html.escape(r["email"])}</span></div>\n  ' for r in refs)
a=s.index('<!--REFERENCES-->'); b=s.index('<!--/REFERENCES-->')+len('<!--/REFERENCES-->')
open('cv_refs.tmp.html','w').write(s[:a]+blk+s[b:])
PY
  pdf cv_refs.tmp.html out/Shubhojit_Ghosh_CV_with_References.pdf; rm -f cv_refs.tmp.html
  REFS_JSON=references.local.json OUT=out/Shubhojit_Ghosh_CV_with_References.docx node build_docx.js
fi
for f in ../Shubhojit_Ghosh_CV.pdf out/*.pdf; do [ -f "$f" ] && echo "$f: $(pdfinfo "$f" | awk '/Pages/{print $2}') page(s)"; done
echo "Built."
