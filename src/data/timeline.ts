import storyboardRaw from '../../docs/02_storyboard.json';

export const FPS = 60 as const;
const CHUNK_DURATIONS_SEC = [120.28, 130.17, 134.09, 154.88] as const;

export type Polarity = 'obsidian' | 'newsprint';
export type AssetKind = 'photo' | 'video' | 'illustration';

export interface TimelineScene {
  id: string;
  segment: 1 | 2 | 3 | 4;
  startFrame: number;
  durationInFrames: number;
  polarity: Polarity;
  primitive: string;
  layoutFill: string;
  cameraMotion: string;
  liveForegroundMotion: string;
  subBeats: string[];
  subBeatFrames: number[];
  transitionType: string;
  musicCueId: string;
  contextStamp: string;
  sourceTag: string;
  englishSub: string[];
  isFeaturedClip: boolean;
  clipQuote: string | null;
  assetId: string;
  assetKind: AssetKind;
  headline: string;
}

export interface SfxCue {
  sceneId: string;
  sfx: string;
  frame: number;
  volume: number;
  playbackRate: number;
}

export interface FeaturedClipWindow {
  sceneId: string;
  startFrame: number;
  endFrame: number;
  clipId: string;
}

interface RawScene {
  id: string;
  approxSec: number;
  hindi_tts: string;
  english_sub: string[];
  is_featured_clip: boolean;
  clip_quote: string | null;
  polarity: Polarity;
  primitive: string;
  layoutFill: string;
  cameraMotion: string;
  liveForegroundMotion: string;
  subBeats: string[];
  transitionType: string;
  musicCueId: string;
  sfxTags: string[];
  contextStamp: string;
  sourceTag: string;
  assetSlot: string;
}

function pickAssetId(scene: RawScene): [string, AssetKind] {
  const sid = scene.id;
  const slot = (scene.assetSlot || '').toLowerCase();
  const prim = scene.primitive || '';
  const isFeat = Boolean(scene.is_featured_clip);

  if (sid === 'S059' || (isFeat && slot.includes('sword'))) return ['clip_hasina_sword_quote', 'video'];
  if (sid === 'S066' || (isFeat && (slot.includes('try again') || slot.includes('tearful') || slot.includes('emotional')))) {
    return ['clip_hasina_tearful_try_again', 'video'];
  }
  if (sid === 'S074' || (isFeat && (slot.includes('aminul') || slot.includes('prosecutor') || slot.includes('ict')))) {
    return ['clip_ict_prosecutor_warning', 'video'];
  }
  if (prim === 'ArchivalVideoFrame' || prim === 'ArchivalTVFrame') {
    if (slot.includes('container') || slot.includes('benapole') || slot.includes('bgb')) return ['clip_benapole_containers_bgb', 'video'];
    if (slot.includes('chopper') || slot.includes('helicopter') || slot.includes('bsf') || slot.includes('kolkata')) return ['clip_hasina_chopper_return', 'video'];
    if (slot.includes('gulistan') || slot.includes('bulldozer') || slot.includes('fire') || slot.includes('hq')) return ['clip_gulistan_bulldozer_dhaka', 'video'];
    if (slot.includes('2024') || slot.includes('uprising') || slot.includes('student') || slot.includes('ganabhaban')) return ['clip_2024_july_uprising', 'video'];
    if (slot.includes('ict') || slot.includes('prosecutor')) return ['clip_ict_prosecutor_warning', 'video'];
    return ['clip_hasina_petrapole_arrival', 'video'];
  }
  if (prim === 'StylizedIllustrationBeat' || slot.includes('c-130') || slot.includes('c130') || slot.includes('hercules')) {
    if (slot.includes('passport') || slot.includes('revoked') || slot.includes('cancel')) return ['ill_passport_void', 'illustration'];
    return ['ill_c130_landing_dusk', 'illustration'];
  }
  if (slot.includes('passport') && (slot.includes('revoked') || slot.includes('cancel') || slot.includes('void'))) {
    return ['ill_passport_void', 'illustration'];
  }
  if (slot.includes('emotional') || slot.includes('tear') || slot.includes('crying') || slot.includes('try again')) return ['photo_hasina_emotional_media', 'photo'];
  if (slot.includes('gulistan') || slot.includes('hq') || slot.includes('fire') || slot.includes('bulldozer') || slot.includes('shahbagh')) return ['photo_gulistan_hq_fire', 'photo'];
  if (slot.includes('aminul') || slot.includes('prosecutor')) return ['photo_ict_prosecutor_aminul', 'photo'];
  if (slot.includes('tarique') || slot.includes('jamuna') || slot.includes('44') || slot.includes('bnp')) return ['photo_tarique_rahman_portrait', 'photo'];
  if (slot.includes('yunus') || slot.includes('interim')) return ['photo_muhammad_yunus_portrait', 'photo'];
  if (slot.includes('ganabhaban') || slot.includes('resign') || slot.includes('palace')) return ['photo_2024_ganabhaban', 'photo'];
  if (slot.includes('2024') || slot.includes('uprising') || slot.includes('quota') || slot.includes('student') || slot.includes('un ohchr')) return ['photo_2024_uprising_dhaka', 'photo'];
  if (slot.includes('ict') || slot.includes('tribunal') || slot.includes('court') || slot.includes('verdict') || slot.includes('sentence')) return ['photo_ict_old_high_court', 'photo'];
  if (slot.includes('election') || slot.includes('209') || slot.includes('ballot') || slot.includes('feb 2026')) return ['photo_feb_2026_election', 'photo'];
  if (slot.includes('mea') || slot.includes('south block') || slot.includes('delhi') || slot.includes('misri') || slot.includes('treaty') || slot.includes('jaiswal') || slot.includes('china') || slot.includes('mao')) return ['photo_mea_south_block', 'photo'];
  if (slot.includes('crowd') || slot.includes('supporter') || slot.includes('joy bangla') || slot.includes('kalna')) return ['photo_petrapole_crowd', 'photo'];
  if (slot.includes('bsf') || slot.includes('helicopter') || slot.includes('bongaon')) return ['photo_petrapole_bsf', 'photo'];
  if (slot.includes('benapole') || slot.includes('container') || slot.includes('bgb') || slot.includes('barricade') || slot.includes('gate')) return ['photo_benapole_gate_bgb', 'photo'];
  return ['photo_hasina_petrapole_arrival', 'photo'];
}

function parseSubBeatFrames(subBeats: string[], durFrames: number): number[] {
  const offsets: number[] = [];
  for (const sb of subBeats) {
    const m = sb.match(/^\s*(\d+(?:\.\d+)?)s\s*:/);
    if (m) {
      const f = Math.round(parseFloat(m[1]) * FPS);
      if (f >= 0 && f < durFrames - 12) offsets.push(f);
    }
  }
  if (offsets.length < 3) {
    const step = Math.max(48, Math.min(84, Math.floor(durFrames / 4)));
    offsets.length = 0;
    offsets.push(0);
    for (let cur = step; cur < durFrames - 18 && offsets.length < 5; cur += step) {
      offsets.push(cur);
    }
  }
  return Array.from(new Set(offsets)).sort((a, b) => a - b);
}

const VALID_SFX = new Set(['whoosh', 'paper_crinkle', 'marker_scrape', 'type_key', 'shutter_click', 'sub_boom', 'riser_hit']);

function buildTimeline() {
  const rawScenes = (storyboardRaw as unknown as { scenes: RawScene[] }).scenes;
  const scenes: TimelineScene[] = [];
  const sfxCues: SfxCue[] = [];
  let currentFrame = 0;

  for (let chunkIdx = 0; chunkIdx < 4; chunkIdx++) {
    const chunk = rawScenes.slice(chunkIdx * 24, (chunkIdx + 1) * 24);
    const chunkFrames = Math.round(CHUNK_DURATIONS_SEC[chunkIdx] * FPS);
    const weights = chunk.map((s) => {
      const words = Math.max(4, (s.hindi_tts || '').trim().split(/\s+/).length);
      const approx = Math.max(3, s.approxSec || 5);
      return 0.65 * words + 0.35 * (approx * 2.7);
    });
    const totalW = weights.reduce((a, b) => a + b, 0);
    const alloc = weights.map((w) => Math.max(150, Math.round(chunkFrames * (w / totalW))));
    const diff = chunkFrames - alloc.reduce((a, b) => a + b, 0);
    alloc[alloc.length - 1] = Math.max(150, alloc[alloc.length - 1] + diff);

    chunk.forEach((s, i) => {
      const durFrames = alloc[i];
      const startFrame = currentFrame;
      currentFrame += durFrames;
      const [assetId, assetKind] = pickAssetId(s);
      const subBeats = s.subBeats || [];
      const subBeatFrames = parseSubBeatFrames(subBeats, durFrames);
      const headline = (subBeats[0] || s.contextStamp || '').replace(/^\s*\d+(?:\.\d+)?s\s*:\s*/, '').trim();

      scenes.push({
        id: s.id,
        segment: (chunkIdx + 1) as 1 | 2 | 3 | 4,
        startFrame,
        durationInFrames: durFrames,
        polarity: s.polarity,
        primitive: s.primitive,
        layoutFill: s.layoutFill || 'fit_content_centered',
        cameraMotion: s.cameraMotion || '',
        liveForegroundMotion: s.liveForegroundMotion || '',
        subBeats,
        subBeatFrames,
        transitionType: s.transitionType || 'whip_pan',
        musicCueId: s.musicCueId || 'cue_01_hook_pulse',
        contextStamp: s.contextStamp || '28 DEC 2026 · ZERO LINE',
        sourceTag: s.sourceTag || 'Source • Press Archive (2026)',
        englishSub: s.english_sub || [],
        isFeaturedClip: Boolean(s.is_featured_clip),
        clipQuote: s.clip_quote ?? null,
        assetId,
        assetKind,
        headline,
      });

      (s.sfxTags || []).forEach((tag, tIdx) => {
        const clean = VALID_SFX.has(tag.trim().toLowerCase()) ? tag.trim().toLowerCase() : 'whoosh';
        const beatOffset = subBeatFrames[Math.min(tIdx, subBeatFrames.length - 1)] ?? 0;
        sfxCues.push({
          sceneId: s.id,
          sfx: clean,
          frame: Math.max(0, startFrame + beatOffset - 1),
          volume: clean === 'sub_boom' || clean === 'riser_hit' ? 0.42 : 0.3,
          playbackRate: Number((0.95 + ((startFrame + tIdx * 17) % 11) * 0.01).toFixed(2)),
        });
      });
    });
  }

  return { scenes, sfxCues, totalFrames: currentFrame };
}

const BUILT = buildTimeline();
export const TIMELINE_SCENES: TimelineScene[] = BUILT.scenes;
export const SFX_CUES: SfxCue[] = BUILT.sfxCues;
export const TOTAL_DURATION_FRAMES: number = BUILT.totalFrames;
export const FEATURED_CLIP_WINDOWS: FeaturedClipWindow[] = TIMELINE_SCENES.filter((s) => s.isFeaturedClip).map((s) => ({
  sceneId: s.id,
  startFrame: s.startFrame,
  endFrame: s.startFrame + s.durationInFrames,
  clipId: s.assetId,
}));
