#!/usr/bin/env python3
"""Gate 3B Photo Grounding QA — Draws verified annotations + 16:9 safe frame on ungridded photos."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "assets" / "manifest.json"
OUT_DIR = ROOT / "qa" / "verified"

def draw_dashed_rect(draw, box, color, width=3, dash=14):
    x0, y0, x1, y1 = box
    for x in range(int(x0), int(x1), dash * 2):
        draw.line([(x, y0), (min(x + dash, x1), y0)], fill=color, width=width)
        draw.line([(x, y1), (min(x + dash, x1), y1)], fill=color, width=width)
    for y in range(int(y0), int(y1), dash * 2):
        draw.line([(x0, y), (x0, min(y + dash, y1))], fill=color, width=width)
        draw.line([(x1, y), (x1, min(y + dash, y1))], fill=color, width=width)

def main():
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    except Exception:
        font = ImageFont.load_default()
    for item in data.get("photos", []):
        if not item.get("annotations"):
            continue
        local_path = ROOT / item["localPath"]
        if not local_path.exists():
            continue
        img = ImageOps.exif_transpose(Image.open(local_path)).convert("RGB")
        w, h = img.size
        draw = ImageDraw.Draw(img)
        fp = item.get("focalPoint", {"x": 0.5, "y": 0.5})
        target_aspect = 16.0 / 9.0
        crop_w, crop_h = (h * target_aspect, h) if w / h > target_aspect else (w, w / target_aspect)
        cx = max(crop_w / 2, min(w - crop_w / 2, fp["x"] * w))
        cy = max(crop_h / 2, min(h - crop_h / 2, fp["y"] * h))
        draw_dashed_rect(draw, (cx - crop_w / 2, cy - crop_h / 2, cx + crop_w / 2, cy + crop_h / 2), (0, 229, 255), width=4)
        for ann in item["annotations"]:
            if "normCircle" in ann:
                c = ann["normCircle"]
                ax, ay, r = c["cx"] * w, c["cy"] * h, c["r"] * min(w, h)
                draw.ellipse((ax - r, ay - r, ax + r, ay + r), outline=(230, 57, 70), width=6)
                draw.ellipse((ax - 5, ay - 5, ax + 5, ay + 5), fill=(244, 185, 66))
                if ann.get("label"):
                    draw.text((ax - r, max(8, ay - r - 28)), ann["label"], fill=(244, 185, 66), font=font)
        img.save(OUT_DIR / f"verified_{item['id']}.jpg", quality=92)
    print("Verified annotation overlays saved to qa/verified/")

if __name__ == "__main__":
    main()
