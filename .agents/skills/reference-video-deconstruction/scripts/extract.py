#!/usr/bin/env python3
"""Extract evidence frames from a local authorized video. No audio is exported."""
import argparse, json, math, re, shutil, subprocess
from pathlib import Path

def cmd(args):
    return subprocess.run(args, check=True, capture_output=True, text=True)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("video",type=Path);p.add_argument("--out",required=True,type=Path)
    p.add_argument("--step",type=float,default=1);p.add_argument("--source-url",default="")
    p.add_argument("--license",default="unknown");p.add_argument("--threshold",type=float,default=.35)
    a=p.parse_args()
    if not a.video.is_file() or a.step<=0 or not 0<a.threshold<1: p.error("Invalid input or settings")
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"): p.error("ffmpeg and ffprobe required")
    if a.out.exists() and any(a.out.iterdir()): p.error("Output must be empty")
    info=json.loads(cmd(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(a.video)]).stdout)
    v=next(s for s in info["streams"] if s.get("codec_type")=="video")
    duration=float(v.get("duration") or info["format"]["duration"])
    if not math.isfinite(duration) or duration<=0 or duration/a.step>2000: p.error("Invalid duration or too many frames")
    def rate(s):
        try:
            x,y=s.split("/");return float(x)/float(y)
        except (ValueError,ZeroDivisionError,AttributeError): return None
    a.out.mkdir(parents=True,exist_ok=True);(a.out/"frames").mkdir(exist_ok=True)
    log=cmd(["ffmpeg","-hide_banner","-nostdin","-i",str(a.video),"-an","-vf",
             f"scale=320:-2,select='gt(scene,{a.threshold})',showinfo","-f","null","-"]).stderr
    cuts=sorted(set(float(t) for t in re.findall(r"pts_time:([\d.]+)",log) if 0<float(t)<duration))
    frames=[]
    for i in range(math.ceil(duration/a.step)):
        t=i*a.step
        name=f"frames/{i:04d}_{t:.3f}s.png"
        cmd(["ffmpeg","-v","error","-nostdin","-ss",f"{t:.6f}","-i",str(a.video),"-an",
             "-frames:v","1","-vf","scale='min(960,iw)':-2","-y",str(a.out/name)])
        if (a.out/name).stat().st_size==0: raise RuntimeError("Empty frame")
        frames.append({"time":round(t,6),"file":name})
    result={"source_url":a.source_url,"license":a.license,"duration":duration,
            "width":v.get("width"),"height":v.get("height"),"avg_fps":rate(v.get("avg_frame_rate")),
            "time_base":v.get("time_base"),"color_space":v.get("color_space"),
            "audio_streams":sum(s.get("codec_type")=="audio" for s in info["streams"]),
            "candidate_cuts":cuts,"frames":frames,
            "note":"Candidates are not confirmed cuts; frame times are requested sampling times."}
    (a.out/"source.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(f"Extracted {len(frames)} frames; {len(cuts)} candidate cuts")

if __name__=="__main__":
    main()
