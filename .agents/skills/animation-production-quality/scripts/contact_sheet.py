#!/usr/bin/env python3
"""Create a timestamped contact sheet from one or two local videos."""
import argparse
import io
import subprocess
from PIL import Image, ImageDraw


def frame(path, time, width, height):
    command = [
        "ffmpeg", "-v", "error", "-ss", str(time), "-i", path,
        "-frames:v", "1", "-vf",
        f"scale={width}:{height}:force_original_aspect_ratio=decrease",
        "-f", "image2pipe", "-vcodec", "png", "-",
    ]
    data = subprocess.run(command, check=True, capture_output=True).stdout
    if not data:
        raise ValueError(f"No frame at {time}s in {path}")
    return Image.open(io.BytesIO(data)).convert("RGB")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", help="Local reference video")
    parser.add_argument("--compare", help="Local render to compare at the same times")
    parser.add_argument("--times", required=True, help="Comma-separated seconds, e.g. 4,4.3,4.8")
    parser.add_argument("--out", required=True)
    parser.add_argument("--width", type=int, default=320)
    parser.add_argument("--height", type=int, default=400)
    args = parser.parse_args()
    times = [float(s) for s in args.times.split(",")]
    if not times or any(t < 0 for t in times) or min(args.width, args.height) < 32:
        parser.error("Times must be nonnegative; dimensions must be at least 32")
    videos = [(args.video, "Reference")]
    if args.compare:
        videos.append((args.compare, "Render"))
    sheet = Image.new("RGB", (args.width * len(videos), (args.height + 26) * len(times)), "#181818")
    draw = ImageDraw.Draw(sheet)
    for row, time in enumerate(times):
        for col, (path, label) in enumerate(videos):
            image = frame(path, time, args.width, args.height)
            x, y = col * args.width, row * (args.height + 26)
            sheet.paste(image, (x + (args.width - image.width) // 2, y))
            draw.text((x + 8, y + args.height + 4), f"{label}  {time:.2f}s", fill="white")
    sheet.save(args.out)


if __name__ == "__main__":
    main()
