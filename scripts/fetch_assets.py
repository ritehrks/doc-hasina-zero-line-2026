#!/usr/bin/env python3
"""Download and trim all verified news photos & Dec 28 video clips from assets/manifest.json."""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "assets" / "manifest.json"
UA = "Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)"

def download_file(url: str, dest: Path) -> bool:
    dest.parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(["curl", "-fsSL", "--retry", "3", "-A", UA, url, "-o", str(dest)], capture_output=True)
    return r.returncode == 0 and dest.exists() and dest.stat().st_size > 8000

def main():
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))

    print("=== 1. Fetching Verified Photos ===")
    for item in data.get("photos", []):
        dest = ROOT / item["localPath"]
        if dest.exists() and dest.stat().st_size > 8000:
            print(f"[ok] cached {item['id']}")
            continue
        ok = download_file(item["url"], dest)
        if not ok and item.get("backup_url"):
            ok = download_file(item["backup_url"], dest)
        print(f"[{'ok' if ok else 'FAIL'}] {item['id']} -> {dest}")

    print("\n=== 2. Fetching & Trimming Verified Video Clips (yt-dlp + ffmpeg) ===")
    for clip in data.get("videos", []):
        dest = ROOT / clip["localPath"]
        if dest.exists() and dest.stat().st_size > 20000:
            print(f"[ok] cached {clip['id']}")
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        start, end = clip.get("recommendedTrimSec", [5, 18])
        raw_tmp = dest.with_suffix(".raw.mp4")
        fetched = False
        for candidate in [clip.get("url"), clip.get("backup_url")]:
            if not candidate:
                continue
            cmd = [
                "yt-dlp", "-f", "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best",
                "--merge-output-format", "mp4",
                "--download-sections", f"*{start}-{end}",
                "-o", str(raw_tmp), candidate
            ]
            r = subprocess.run(cmd, capture_output=True, text=True)
            if r.returncode == 0 and raw_tmp.exists():
                fetched = True
                break
        if fetched:
            ff = ["ffmpeg", "-y", "-i", str(raw_tmp), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30"]
            if clip.get("audioMode") == "muted":
                ff += ["-an"]
            else:
                ff += ["-c:a", "aac", "-b:a", "192k"]
            ff.append(str(dest))
            subprocess.run(ff, check=False, capture_output=True)
            raw_tmp.unlink(missing_ok=True)
            print(f"[ok] {clip['id']} -> {dest}")
        else:
            print(f"[warn] Could not fetch video {clip['id']} automatically (install yt-dlp/ffmpeg).")

if __name__ == "__main__":
    main()
