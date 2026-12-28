# The Zero Line Paradox — Sheikh Hasina & The Dec 28, 2026 Border Standoff

A **9-minute (`539.4s`) 16:9 60fps 2D Hindi investigative documentary** built in **Remotion v4** with compact bottom English subtitles, Editorial Noir (`#0E1014`) + Archival Newsprint (`#F2EDE4`) visual identity, 3-layer live motion on every scene, Gate 3B drift-proof SVG photo grounding, single-voice Hindi narration (`Puck`, `hi-IN`), and a 6-cue crossfaded Lyria instrumental score.

## Local Render Setup (Laptop / Desktop)

```bash
git clone https://github.com/ritehrks/doc-hasina-zero-line-2026.git
cd doc-hasina-zero-line-2026

# 1. Generate deterministic SFX bank (7 WAVs) & pre-baked textures (10 PNGs)
python3 scripts/generate_sfx_and_textures.py

# 2. Fetch the 8 verified YouTube video clips (yt-dlp + ffmpeg) & 14 verified photos
python3 scripts/fetch_assets.py
python3 scripts/verify_project.py

# 3. Place the generated voiceover.mp3, music_score.mp3 & 2 illustrations into public/
#    (Provided in the companion binary media bundle since GitHub MCP push_files is text-only)

# 4. Install Remotion v4 dependencies & render 1080p 60fps MP4
npm install && npm run typecheck
npm run dev      # Interactive Remotion Studio preview
npm run render   # Full 1920x1080 60fps MP4 -> out/doc-hasina-zero-line-2026.mp4
```

## Project Architecture
- `docs/01_research.md` — Balanced, source-attributed investigative dossier (Dec 28, 2026).
- `docs/02_storyboard.json` — 96 continuous scenes (`S001`–`S096`), zero chapter cards, zero pauses.
- `docs/credits.md` & `docs/thumbnail_brief.md` — Full media source log + YouTube thumbnail spec.
- `assets/manifest.json` — 14 Gate 3B verified photos (`verified: true`), 8 real video clips (primary + backup URLs), 2 editorial illustrations.
- `scripts/build_timeline.py` & `scripts/generate_sfx_and_textures.py` — Deterministic 60fps timeline, SFX bank, and zero-lag texture generators.
- `src/` — Modular Remotion v4 project (`tokens.ts`, `GroundedMediaCanvas.tsx`, `StudioFrameHUD.tsx`, `TactileCompositor.tsx`, `KineticCameraRig.tsx`, 25 primitives, `Seg01.tsx`–`Seg04.tsx`, `Documentary.tsx`).
