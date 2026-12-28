#!/usr/bin/env python3
"""Gate 3B Photo Grounding QA — Dual-stroke 10x10 (5%-tick) percentage grid generator."""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

def generate_grid(image_path: Path, output_path: Path) -> dict:
    img = ImageOps.exif_transpose(Image.open(image_path)).convert("RGB")
    w, h = img.size
    gutter = 44
    canvas = Image.new("RGB", (w + gutter * 2, h + gutter * 2), (14, 16, 20))
    canvas.paste(img, (gutter, gutter))
    draw = ImageDraw.Draw(canvas)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 14)
    except Exception:
        font = ImageFont.load_default()
    for pct in range(0, 101, 5):
        x = gutter + int(round(w * pct / 100.0))
        y = gutter + int(round(h * pct / 100.0))
        if pct % 10 == 0:
            draw.line([(x, gutter), (x, gutter + h)], fill=(0, 0, 0), width=3)
            draw.line([(x, gutter), (x, gutter + h)], fill=(0, 229, 255), width=1)
            draw.line([(gutter, y), (gutter + w, y)], fill=(0, 0, 0), width=3)
            draw.line([(gutter, y), (gutter + w, y)], fill=(0, 229, 255), width=1)
            label = f"{pct/100:.1f}"
            draw.text((x - 12, 12), label, fill=(244, 185, 66), font=font)
            draw.text((x - 12, gutter + h + 12), label, fill=(244, 185, 66), font=font)
            draw.text((6, y - 7), label, fill=(244, 185, 66), font=font)
            draw.text((gutter + w + 8, y - 7), label, fill=(244, 185, 66), font=font)
        else:
            draw.line([(x, gutter - 6), (x, gutter + 8)], fill=(230, 57, 70), width=2)
            draw.line([(x, gutter + h - 8), (x, gutter + h + 6)], fill=(230, 57, 70), width=2)
            draw.line([(gutter - 6, y), (gutter + 8, y)], fill=(230, 57, 70), width=2)
            draw.line([(gutter + w - 8, y), (gutter + w + 6, y)], fill=(230, 57, 70), width=2)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(output_path, quality=92)
    return {"file": image_path.name, "naturalWidth": w, "naturalHeight": h, "gridPreview": str(output_path)}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input-dir", default="public/media/photos")
    parser.add_argument("--output-dir", default="qa/grids")
    args = parser.parse_args()
    results = [generate_grid(p, Path(args.output_dir) / f"grid_{p.stem}.jpg")
               for p in sorted(Path(args.input_dir).glob("*")) if p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")]
    print(json.dumps(results, indent=2))

if __name__ == "__main__":
    main()
