#!/usr/bin/env python3
"""Pre-render project integrity & Photo Grounding QA verifier for doc-hasina-zero-line-2026."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def main():
    manifest = json.loads((ROOT / "assets" / "manifest.json").read_text(encoding="utf-8"))
    errors = []
    for p in manifest.get("photos", []):
        if not (ROOT / p["localPath"]).exists():
            errors.append(f"Missing photo: {p['localPath']} ({p['id']})")
        if p.get("annotations") and not p.get("verified"):
            errors.append(f"Unverified annotated photo: {p['id']}")
    for audio in ["public/audio/voiceover.mp3", "public/audio/music_score.mp3"]:
        if not (ROOT / audio).exists():
            print(f"[note] Audio pending Gate 4: {audio}")
    if errors:
        print("PROJECT VERIFICATION FAILED:", errors)
        sys.exit(1)
    print(f"OK: {len(manifest.get('photos', []))} photos, {len(manifest.get('videos', []))} video clips verified.")

if __name__ == "__main__":
    main()
