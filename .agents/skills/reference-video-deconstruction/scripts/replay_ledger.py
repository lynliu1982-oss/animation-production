#!/usr/bin/env python3
"""Replay auditable parameter/rule changes and export the accepted snapshot."""
import argparse, json, math
from pathlib import Path
from score import evaluate
from check_issues import check

def replay(ledger, root):
    state={}; issues=[]; rounds=ledger.get("rounds",[]); last=None
    if not rounds: issues.append("no rounds")
    for i,r in enumerate(rounds):
        rid=r.get("id")
        if not rid or rid in {q.get("id") for q in rounds[:i]}: issues.append("invalid round id")
        review=r.get("review")
        if not review: issues.append(f"{rid}: missing review");continue
        path=(root/review).resolve()
        if not path.is_relative_to(root.resolve()) or not path.is_file():
            issues.append(f"{rid}: invalid review path");continue
        result=evaluate(json.loads(path.read_text(encoding="utf-8")))
        if r.get("score")!=result["score"]: issues.append(f"{rid}: score differs from review")
        last=result
        for ch in r.get("changes",[]):
            key=ch.get("id");op=ch.get("op")
            if not key or not ch.get("reason") or not ch.get("evidence"):
                issues.append(f"{rid}: change lacks id/reason/evidence");continue
            def valid_record(value):
                return (isinstance(value,dict) and value.get("kind") in ("parameter","rule")
                        and all(k in value for k in ("value","unit","status","scope","evidence","implementation"))
                        and value.get("status") in ("project","observed","inferred","unknown","not_applicable"))
            if op in ("add","update") and not valid_record(ch.get("after")):
                issues.append(f"{rid}: incomplete record {key}");continue
            if op=="add":
                if key in state or not isinstance(ch.get("after"),dict):
                    issues.append(f"{rid}: invalid add {key}");continue
                state[key]=ch["after"]
            elif op in ("update","retire"):
                if key not in state or ch.get("before")!=state[key]:
                    issues.append(f"{rid}: previous value mismatch {key}");continue
                if op=="retire": del state[key]
                elif isinstance(ch.get("after"),dict): state[key]=ch["after"]
                else: issues.append(f"{rid}: missing new value {key}")
            else: issues.append(f"{rid}: unknown operation {op}")
    register=ledger.get("issue_register")
    if not isinstance(register,str) or not register:
        issues.append("missing issue_register")
    else:
        path=(root/register).resolve()
        if not path.is_relative_to(root.resolve()) or not path.is_file():
            issues.append("invalid issue_register path")
        else:
            try:
                issues.extend(check(json.loads(path.read_text(encoding="utf-8")),ledger,True))
            except (ValueError,TypeError,KeyError) as e:
                issues.append("invalid issue_register: "+str(e))
    if not last or last["status"]!="pass" or last["score"] is None or last["score"]<90:
        issues.append("latest round has not passed 90")
    return {"status":"accepted" if not issues else "draft","issues":issues,
            "source_id":ledger.get("source_id"),"selection":ledger.get("selection"),
            "accepted_round":rounds[-1].get("id") if rounds and not issues else None,
            "entries":state}

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("ledger",type=Path);p.add_argument("--out",type=Path,required=True);a=p.parse_args()
    result=replay(json.loads(a.ledger.read_text(encoding="utf-8")),a.ledger.parent)
    if result["status"]!="accepted":
        print(json.dumps(result["issues"],ensure_ascii=False,indent=2));raise SystemExit(1)
    a.out.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Accepted snapshot:",a.out)
