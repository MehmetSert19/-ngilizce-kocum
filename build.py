#!/usr/bin/env python3
"""Builds two outputs from src/:
  dist/artifact.html  -> page body for the claude.ai artifact (published with data/words.json)
  docs/               -> installable PWA for GitHub Pages (index.html, manifest, service worker, icons, data)
Usage: python3 build.py [PWA_URL]
"""
import json, pathlib, shutil, sys, hashlib

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src"
PWA_URL = sys.argv[1] if len(sys.argv) > 1 else ""

css = (SRC / "style.css").read_text(encoding="utf-8")
js = "\n".join(p.read_text(encoding="utf-8") for p in sorted((SRC / "js").glob("*.js")))
head = """<title>Dilmaç</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap">"""
body = """<div class="shell"><nav class="side" id="side" aria-label="Bölümler"></nav><main id="app"><p>Yükleniyor…</p></main></div>
<nav class="bottom" id="bottom" aria-label="Ana menü"></nav>
<div id="toast" class="toast" role="status" hidden></div>"""

def page(pwa: bool) -> str:
    cfg = f"const PWA_URL={json.dumps(PWA_URL)};" + ("const PWA_BUILD=true;" if pwa else "")
    script = (cfg + "\n" + js).replace("</script", "<\\/script")
    return f"{head}\n<style>\n{css}\n</style>\n{body}\n<script>\n{script}\n</script>\n"

dist = ROOT / "dist"; dist.mkdir(exist_ok=True)
(dist / "artifact.html").write_text(page(False), encoding="utf-8")
(dist / "data").mkdir(exist_ok=True)
shutil.copy(ROOT / "data" / "words.json", dist / "data" / "words.json")

def build_packs():
    """content/ -> data/*.json packs (offline lessons, readings, dictionary)"""
    packs = {}
    g = {}
    for f in sorted((ROOT / "content" / "grammar").glob("*.json")):
        g.update(json.loads(f.read_text(encoding="utf-8")))
    packs["grammar"] = g
    r = []
    for f in sorted((ROOT / "content" / "reading").glob("*.json")):
        r.extend(json.loads(f.read_text(encoding="utf-8")))
    packs["reading"] = r
    l = []
    for f in sorted((ROOT / "content" / "listening").glob("*.json")):
        l.extend(json.loads(f.read_text(encoding="utf-8")))
    packs["listening"] = l
    import re as _re
    slug = lambda w: _re.sub(r"^-|-$", "", _re.sub(r"[^a-z']+", "-", w.lower()))
    v = {}
    for f in sorted((ROOT / "content" / "vocab").glob("*.txt")):
        for ln in f.read_text(encoding="utf-8").splitlines():
            if not ln.strip() or ln.startswith("#"): continue
            p = ln.split("|") + [""] * 11
            w, pos, tr, s, st, ac, kal, dk, fam, s2, s2t = [x.strip() for x in p[:11]]
            e = {"tr": tr, "pos": pos}
            if s: e["s"] = s
            if st: e["str"] = st
            if ac: e["ac"] = ac
            if kal: e["col"] = [k.strip() for k in kal.split(";") if k.strip()]
            if dk: e["tip"] = dk
            if fam: e["fam"] = fam
            if s2: e["ex"] = [[s2, s2t]]
            v[slug(w)] = e
    packs["vocab"] = v
    packs["writing"] = json.loads((ROOT / "content" / "writing" / "tasks.json").read_text(encoding="utf-8"))
    return packs
PACKS = build_packs()
for name, data in PACKS.items():
    (dist / "data" / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

docs = ROOT / "docs"; (docs / "data").mkdir(parents=True, exist_ok=True)
shutil.copy(ROOT / "data" / "words.json", docs / "data" / "words.json")
for name in PACKS: shutil.copy(dist / "data" / f"{name}.json", docs / "data" / f"{name}.json")
for f in (ROOT / "pwa").iterdir():
    if f.is_file(): shutil.copy(f, docs / f.name)
pwa_head = """<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0B3954">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Dilmaç">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>
</head><body>
"""
html = pwa_head + page(True) + "</body></html>\n"
(docs / "index.html").write_text(html, encoding="utf-8")
ver = hashlib.sha1((html + (ROOT / "data" / "words.json").read_text(encoding="utf-8")).encode()).hexdigest()[:10]
ver = hashlib.sha1((ver + json.dumps(PACKS, sort_keys=True)).encode()).hexdigest()[:10]
sw = (docs / "sw.js").read_text(encoding="utf-8").replace("__VERSION__", ver).replace("'data/words.json',", "'data/words.json', " + ", ".join(f"'data/{n}.json'" for n in PACKS) + ",")
(docs / "sw.js").write_text(sw, encoding="utf-8")
(docs / ".nojekyll").write_text("")
print("built", ver, len(html) // 1024, "KB")
