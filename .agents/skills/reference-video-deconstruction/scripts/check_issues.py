#!/usr/bin/env python3
"""Check issue/plan/verification continuity; this does not inspect video."""
import argparse,json,sys
from pathlib import Path
CATEGORIES={"content","camera","motion","lighting","materials","effects","text_audio"}
RESULTS={"pass","partial","fail","unverified"}
def check(d,ledger=None,accept=False):
 errors=[]
 def err(s):errors.append(s)
 def nonempty(x):return isinstance(x,str) and bool(x.strip())
 if not nonempty(d.get("source_id")):err("missing source_id")
 if ledger is not None and d.get("source_id")!=ledger.get("source_id"):err("source_id differs from ledger")
 sel=d.get("selection",{})
 try:
  start,end=float(sel["start"]),float(sel["end"])
  if end<=start:raise ValueError()
 except (KeyError,TypeError,ValueError):
  return ["invalid selection"]
 if ledger is not None:
  ls=ledger.get("selection",{})
  if ls.get("source_start")!=start or ls.get("source_end")!=end:err("selection differs from ledger")
 rounds=d.get("rounds",[])
 if not rounds: return ["no rounds"]
 prev={};ids=set()
 ledger_rounds={r.get("id"):r for r in (ledger or {}).get("rounds",[])}
 for n,r in enumerate(rounds):
  rid=r.get("id")
  if not nonempty(rid) or rid in ids:err(f"invalid round {rid}")
  ids.add(rid)
  if ledger is not None and rid not in ledger_rounds:err(f"{rid}: missing ledger round")
  cov=r.get("coverage",{});segs=cov.get("segments",[])
  if not segs or not nonempty(cov.get("evidence")):err(f"{rid}: coverage evidence missing")
  cursor=start;segids=set()
  for seg in sorted(segs,key=lambda s:s.get("start",float("inf"))):
   sid=seg.get("id");segids.add(sid)
   try:
    a,b=float(seg["start"]),float(seg["end"])
    if a>cursor+.05 or b<=a or a<start-.05 or b>end+.05:err(f"{rid}/{sid}: coverage range")
    cursor=max(cursor,b)
   except (KeyError,ValueError,TypeError):err(f"{rid}/{sid}: invalid times")
   checks=seg.get("checks",{})
   for cat in CATEGORIES:
    v=checks.get(cat,{})
    if v.get("status") not in {"reviewed","not_applicable","unverified"} or not nonempty(v.get("evidence")):
     err(f"{rid}/{sid}: missing check {cat}")
    if accept and n==len(rounds)-1 and v.get("status")=="unverified":err(f"{rid}/{sid}: unverified {cat}")
  if cursor<end-.05:err(f"{rid}: coverage ends early")
  if accept and n==len(rounds)-1 and (cov.get("complete") is not True):err(f"{rid}: coverage not complete")
  cur={}
  changes={c.get("id") for c in ledger_rounds.get(rid,{}).get("changes",[])}
  for issue in r.get("issues",[]):
   iid=issue.get("id")
   if not nonempty(iid) or iid in cur:err(f"{rid}: invalid issue {iid}")
   cur[iid]=issue
   if issue.get("segment_id") not in segids:err(f"{rid}/{iid}: unknown segment")
   for key in ("evidence","expected","actual","category"):
    if not nonempty(issue.get(key)):err(f"{rid}/{iid}: missing {key}")
   if issue.get("priority") not in {"P0","P1","P2"}:err(f"{rid}/{iid}: priority")
   if issue.get("status") not in RESULTS:err(f"{rid}/{iid}: status")
   try:
    a,b=map(float,issue["source_time"])
    if a<start-.05 or b>end+.05 or b<a:raise ValueError()
   except (KeyError,TypeError,ValueError):err(f"{rid}/{iid}: source_time")
   if issue.get("status")!="pass":
    plan=issue.get("plan",{})
    if not nonempty(plan.get("action")) or not plan.get("changes"):err(f"{rid}/{iid}: missing actionable plan")
    for ch in plan.get("changes",[]):
     if not nonempty(ch.get("parameter_id")) or ch.get("operation") not in {"add","update","retire"} or not nonempty(ch.get("reason")) or not ("before" in ch and "after" in ch):
      err(f"{rid}/{iid}: incomplete planned change")
   if accept and n==len(rounds)-1 and issue.get("status")!="pass":
    exception=issue.get("accepted_exception",{})
    if issue.get("priority") in {"P0","P1"} or not nonempty(exception.get("approval_evidence")):
     err(f"{rid}/{iid}: unresolved issue or unapproved exception")
   if iid in prev:
    v=issue.get("verification") or {}
    if v.get("result") not in RESULTS or not nonempty(v.get("evidence")):err(f"{rid}/{iid}: missing verification")
    if v.get("result")!=issue.get("status"):err(f"{rid}/{iid}: status/verification mismatch")
    planned={c.get("parameter_id") for c in prev[iid].get("plan",{}).get("changes",[])} if prev[iid].get("status")!="pass" else set()
    attempts={a.get("parameter_id"):a for a in v.get("attempts",[])}
    for pid in planned:
     a=attempts.get(pid,{})
     if a.get("outcome") not in {"applied","blocked"} or not nonempty(a.get("evidence")):err(f"{rid}/{iid}: unaccounted {pid}")
     if a.get("outcome")=="applied" and ledger is not None and pid not in changes:err(f"{rid}/{iid}: no ledger change {pid}")
  for iid in prev:
   if iid not in cur:err(f"{rid}: dropped issue {iid}")
  prev=cur
 if ledger is not None and [r.get("id") for r in rounds]!=[r.get("id") for r in ledger.get("rounds",[])]:
  err("register and ledger round order differ")
 return errors
def main():
 p=argparse.ArgumentParser();p.add_argument("register",type=Path);p.add_argument("--ledger",type=Path);p.add_argument("--require-acceptance",action="store_true");a=p.parse_args()
 d=json.loads(a.register.read_text());l=json.loads(a.ledger.read_text()) if a.ledger else None
 errors=check(d,l,a.require_acceptance)
 print(json.dumps({"status":"invalid" if errors else "valid","issues":errors},ensure_ascii=False,indent=2))
 return bool(errors)
if __name__=="__main__":sys.exit(main())
