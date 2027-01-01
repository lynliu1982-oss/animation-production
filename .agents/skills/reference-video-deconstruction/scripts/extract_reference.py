#!/usr/bin/env python3
"""Extract candidate cuts, timed frames and a review manifest from a local video."""
import argparse
import json
import math
import re
import shutil
import subprocess
from pathlib import Path


def run(args):
    return subprocess.run(args, check=True, capture_output=True, text=True)


def rate(value):
    try:
        a, _, b = value.partition("/")
        return float(a) / float(b or 1)
    except (ValueError, ZeroDivisionError, AttributeError):
        return 0.0


def probe(video):
    data = json.loads(run(["ffprobe", "-v", "error", "-show_format", "-show_streams",
                           "-of", "json", str(video)]).stdout)
    streams = data.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), None)
    if not v:
        raise ValueError("No video stream")
    duration = float(v.get("duration") or data.get("format", {}).get("duration") or 0)
    fps = rate(v.get("avg_frame_rate")) or rate(v.get("r_frame_rate"))
    if not math.isfinite(duration) or duration <= 0:
        raise ValueError("Video duration is unavailable")
    return {
        "duration": duration, "width": v.get("width"), "height": v.get("height"),
        "avg_fps": fps or None, "nominal_fps": rate(v.get("r_frame_rate")) or None,
        "time_base": v.get("time_base"), "color_space": v.get("color_space"),
        "color_transfer": v.get("color_transfer"),
        "audio_streams": sum(s.get("codec_type") == "audio" for s in streams),
        "note": "Average and nominal rates may differ; timestamps are seconds, not frame numbers."
    }


def candidates(video, threshold, min_gap, duration):
    cmd = ["ffmpeg", "-hide_banner", "-nostdin", "-i", str(video), "-an",
           "-vf", f"scale=320:-2,select='gt(scene,{threshold})',showinfo",
           "-f", "null", "-"]
    log = run(cmd).stderr
    times = sorted(set(float(x) for x in re.findall(r"pts_time:([\d.]+)", log)))
    kept = []
    for t in times:
        if t >= min_gap and t < duration - min_gap and (not kept or t-kept[-1] >= min_gap):
            kept.append(t)
    return kept


def validate_shots(items, duration):
    if not isinstance(items, list) or not items:
        raise ValueError("--shots must contain a nonempty JSON array")
    result = []
    for row in items:
        a, b = float(row["start"]), float(row["end"])
        if not all(math.isfinite(x) for x in (a, b)) or not 0 <= a < b <= duration + .001:
            raise ValueError(f"Invalid shot interval: {a}, {b}")
        if result and a < result[-1][1] - .001:
            raise ValueError("Shot intervals must be ordered and non-overlapping")
        result.append((a, min(b, duration)))
    return result


def sheet(paths, destination):
    from PIL import Image, ImageDraw
    width, height, pad = 280, 180, 24
    columns = min(4, len(paths))
    rows = math.ceil(len(paths)/columns)
    canvas = Image.new("RGB", (columns*width, rows*(height+pad)), "#222")
    draw = ImageDraw.Draw(canvas)
    for i, (path, timestamp) in enumerate(paths):
        with Image.open(path) as image:
            image.thumbnail((width, height))
            x, y = (i % columns)*width, (i // columns)*(height+pad)
            canvas.paste(image.convert("RGB"), (x+(width-image.width)//2, y+(height-image.height)//2))
        draw.text((x+6, y+height+4), f"{timestamp:.3f}s", fill="white")
    canvas.save(destination)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", type=Path, help="Authorized local source video")
    parser.add_argument("--out", required=True, type=Path, help="New or empty output directory")
    parser.add_argument("--shots", type=Path, help="Reviewed JSON array of {start,end} intervals")
    parser.add_argument("--threshold", type=float, default=.35, help="FFmpeg scene-change candidate threshold")
    parser.add_argument("--min-gap", type=float, default=.35, help="Minimum seconds between candidate cuts")
    parser.add_argument("--samples", type=int, default=5, help="Frames per shot when not using --interval")
    parser.add_argument("--interval", type=float, help="Sample every N seconds per shot for complex motion")
    parser.add_argument("--max-frames", type=int, default=500)
    parser.add_argument("--no-sheets", action="store_true", help="Skip contact sheets (otherwise requires Pillow)")
    args = parser.parse_args()
    if not args.video.is_file():
        parser.error("Source video not found")
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        parser.error("ffmpeg and ffprobe are required")
    if not 0 < args.threshold < 1 or args.min_gap <= 0 or args.samples < 1 or args.max_frames < 1 or (args.interval is not None and args.interval <= 0):
        parser.error("Invalid sampling or detection settings")
    if args.out.exists() and (not args.out.is_dir() or any(args.out.iterdir())):
        parser.error("--out must be a new or empty directory; existing results are never overwritten")
    if not args.no_sheets:
        try:
            import PIL  # noqa: F401
        except ImportError:
            parser.error("Install Pillow for contact sheets or use --no-sheets")
    video = args.video.resolve()
    meta = probe(video)
    duration = meta["duration"]
    cuts = candidates(video, args.threshold, args.min_gap, duration)
    if args.shots:
        shots = validate_shots(json.loads(args.shots.read_text(encoding="utf-8")), duration)
        provisional = False
    else:
        boundaries = [0, *cuts, duration]
        shots = list(zip(boundaries, boundaries[1:]))
        provisional = True
    plans = []
    for a, b in shots:
        # Keep end exclusive. Average FPS is only an approximate frame guard for VFR.
        guard = min((b-a)/4, 1 / (meta["avg_fps"] or 30))
        last = max(a, b-guard)
        if args.interval:
            n = max(1, math.ceil((last-a)/args.interval)+1)
            if n > args.max_frames:
                parser.error("Too many frames; increase --interval or --max-frames")
            ts = [min(last, a+i*args.interval) for i in range(n)]
        else:
            ts = [a] if args.samples == 1 else [a+(last-a)*i/(args.samples-1) for i in range(args.samples)]
        plans.append(sorted(set(round(t, 6) for t in ts)))
    if sum(map(len, plans)) > args.max_frames:
        parser.error("Too many frames; use reviewed shots, reduce sampling or increase --max-frames")
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out/"frames").mkdir()
    if not args.no_sheets:
        (args.out/"sheets").mkdir()
    manifest = {"source": str(video), "metadata": meta, "candidate_cuts": cuts,
                "shots_provisional": provisional, "warning": "Cuts and samples require visual review.",
                "shots": []}
    for i, ((a, b), times) in enumerate(zip(shots, plans), 1):
        sid = f"shot-{i:03d}"
        frames, paths = [], []
        for j, t in enumerate(times, 1):
            rel = f"frames/{sid}_{j:03d}_{t:.6f}s.png"
            path = args.out/rel
            run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin", "-ss", f"{t:.6f}",
                 "-i", str(video), "-an", "-frames:v", "1", "-vf", "scale='min(960,iw)':-2",
                 "-y", str(path)])
            if not path.is_file() or not path.stat().st_size:
                raise RuntimeError(f"No frame decoded at {t:.6f}s")
            frames.append({"time": t, "file": rel})
            paths.append((path, t))
        if not args.no_sheets:
            # Limit sheet dimensions for dense shots.
            for k in range(0, len(paths), 16):
                sheet(paths[k:k+16], args.out/"sheets"/f"{sid}_{k//16+1:02d}.png")
        manifest["shots"].append({"id": sid, "start": a, "end": b, "frames": frames,
                                  "review_status": "pending"})
    (args.out/"manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print(f"Wrote {len(shots)} shots, {sum(map(len, plans))} frames to {args.out}")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, OSError, subprocess.CalledProcessError, RuntimeError) as exc:
        raise SystemExit(f"Extraction failed: {exc}")
