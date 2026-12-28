# doc-hasina-zero-line-2026

**Doc Studio — 2D Hindi Storytelling Documentary (Remotion v4, 16:9, 60fps)**  
**Topic:** Sheikh Hasina & The December 28, 2026 Petrapole–Benapole Zero Line Standoff  
**Style:** Editorial Noir (`#0E1014`) + Archival Newsprint (`#F2EDE4`) with Signal Crimson (`#E63946`) & Archival Amber (`#F4B942`) accents.  
**Narration:** Fluent Hindi (single young male storyteller) with compact bottom English subtitles.

## Pipeline Status
- [x] **Gate 1:** Multi-agent case research & Central Mystery Question (`docs/01_research.md`)
- [x] **Gate 2:** Continuous 9m 03s Hindi storytelling script (1,497 words) & 96-scene high-motion storyboard (`docs/02_storyboard.json`)
- [x] **Gate 3:** 14 verified photos + 8 verified Dec 28/archival video clips + Photo Grounding QA (`assets/manifest.json`, `docs/credits.md`)
- [ ] **Gate 4:** Hindi voiceover, 6-cue Lyria music score, tactile SFX & timeline sync (`public/audio/*`, `src/data/timeline.ts`)
- [ ] **Gate 5:** Modular Remotion v4 build & Live-Motion QA (`src/*`)

## Local Render (Available After Gate 5)
```bash
git clone https://github.com/ritehrks/doc-hasina-zero-line-2026.git && cd doc-hasina-zero-line-2026
python scripts/fetch_assets.py && python scripts/verify_project.py
npm install && npm run render
```
