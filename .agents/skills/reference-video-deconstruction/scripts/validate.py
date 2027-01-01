#!/usr/bin/env python3
"""Check template structure, not the truth or visual quality of a reconstruction."""
import argparse, json, re
from pathlib import Path

FIELDS=("id","station","stationTitleEn","stationTitleZh","order","titleEn","titleZh","taglineEn","taglineZh",
        "palette","bgm","bestForEn","bestForZh","demoTitleEn","demoTitleZh","duration","supports","tech","fps")

def check(root):
    errors=[]
    for p in ("STYLE.md","style.json","demo/index.html"):
        if not (root/p).is_file(): errors.append("missing "+p)
    if errors: return errors
    try: j=json.loads((root/"style.json").read_text(encoding="utf-8"))
    except (ValueError,OSError) as e: return [str(e)]
    for k in FIELDS:
        if k not in j: errors.append("missing metadata: "+k)
    if j.get("id")!=root.name: errors.append("id must match folder name")
    for k in ("palette","bestForEn","bestForZh","supports","tech"):
        if not isinstance(j.get(k),list): errors.append(k+" must be an array")
    for c in j.get("palette",[]):
        if not isinstance(c,str) or not re.fullmatch(r"#[0-9a-fA-F]{6}",c): errors.append("invalid hex: "+str(c))
    if not j.get("palette"): errors.append("palette is empty")
    for k in ("duration","fps"):
        if not isinstance(j.get(k),(int,float)) or isinstance(j.get(k),bool) or j[k]<=0:
            errors.append(k+" must be positive")
    if not j.get("tech") or not j.get("supports"): errors.append("tech/supports empty")
    if "<html" not in (root/"demo/index.html").read_text(encoding="utf-8").lower():
        errors.append("demo is not an HTML document")
    return errors

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("style",type=Path);a=p.parse_args()
    e=check(a.style)
    print(json.dumps({"structure":"pass" if not e else "fail","errors":e,
                      "note":"Playback and similarity require separate review."},ensure_ascii=False,indent=2))
    raise SystemExit(bool(e))
