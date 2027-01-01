#!/usr/bin/env python3
"""Validate evidence-backed review scores; does not infer visual similarity."""
import argparse, json, math
from pathlib import Path

THRESHOLD = 90
WEIGHTS = {"visual_color":20, "lighting":15, "materials":15, "camera_composition":15,
           "motion_timing":20, "effects":10, "text_audio":5}

def evaluate(d):
    failures, total, weight = [], 0.0, 0
    selection=d.get("selection", {})
    try:
        original=float(selection["original_duration"])
        start=float(selection["source_start"]);end=float(selection["source_end"])
        target=min(30.0,original)
        if original<=0 or start<0 or end>original+.05 or abs((end-start)-target)>.05:
            failures.append("selection duration/range invalid")
        if not selection.get("reason"): failures.append("selection reason missing")
        if original<=30 and start>.05: failures.append("short source must use full duration")
    except (KeyError,TypeError,ValueError):
        failures.append("selection metadata missing")
    a = d.get("alignment", {})
    if not a.get("verified") or not a.get("evidence"): failures.append("alignment not verified")
    for gate in ("procedural_demo", "playback", "evidence_complete"):
        if d.get("gates", {}).get(gate) is not True: failures.append("gate: "+gate)
    for key, w in WEIGHTS.items():
        m = d.get("metrics", {}).get(key, {})
        if m.get("not_applicable") is True:
            if key not in ("effects", "text_audio", "lighting", "materials") or not m.get("reason") or not m.get("evidence"):
                failures.append("unjustified N/A: "+key)
            continue
        v = m.get("score")
        if isinstance(v, bool) or not isinstance(v, (int,float)) or not math.isfinite(v) or not 0 <= v <= 100:
            failures.append("missing/invalid score: "+key); continue
        if not m.get("evidence") or not m.get("reason"): failures.append("missing evidence/reason: "+key)
        total += v*w; weight += w
    score = round(total/weight, 2) if weight else None
    if score is None: failures.append("no scored metrics")
    return {"score":score, "status":"unverified" if failures else "pass" if score>=THRESHOLD else "fail",
            "threshold":THRESHOLD, "issues":failures, "note":"Evidence-based review score, not an automatic pixel match."}

if __name__ == "__main__":
    p=argparse.ArgumentParser();p.add_argument("review",type=Path);args=p.parse_args()
    result=evaluate(json.loads(args.review.read_text(encoding="utf-8")))
    print(json.dumps(result,ensure_ascii=False,indent=2))
    raise SystemExit(0 if result["status"]=="pass" else 1)
