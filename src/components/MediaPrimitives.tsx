import React from 'react';
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Video } from '@remotion/media';
import { TimelineScene } from '../data/timeline';
import { MANIFEST_ILLUSTRATIONS, MANIFEST_VIDEOS } from '../data/manifestData';
import { COLORS, FONTS, SAFE_ZONE, SPRINGS, getBoilOffset, getPalette, getStampShake } from '../theme/tokens';
import { GroundedMediaCanvas } from './GroundedMediaCanvas';

function cleanBeat(text: string): string {
  return text.replace(/^\s*\d+(?:\.\d+)?s\s*:\s*/i, '').trim();
}

export interface PrimitiveProps {
  scene: TimelineScene;
  sceneIndex: number;
}

export const ArchivalVideoPrimitive: React.FC<PrimitiveProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = getPalette(scene.polarity);
  const videoMeta = MANIFEST_VIDEOS[scene.assetId];
  const isTV = scene.primitive === 'ArchivalTVFrame';

  const relVideo = videoMeta ? videoMeta.localPath.replace(/^public\//, '') : '';
  const trimBefore = Math.round((videoMeta?.trimStartSec ?? 0) * fps);
  const beat1P = spring({ frame: Math.max(0, frame - (scene.subBeatFrames[1] ?? 48)), fps, config: SPRINGS.snappyPop });
  const beat2P = spring({ frame: Math.max(0, frame - (scene.subBeatFrames[2] ?? 108)), fps, config: SPRINGS.heavyStamp });
  const shake = getStampShake(frame, scene.subBeatFrames[2] ?? 108);

  const tcSec = Math.floor(frame / fps);
  const tcFrames = frame % fps;
  const tc = `00:${String(tcSec).padStart(2, '0')}:${String(tcFrames).padStart(2, '0')}`;

  return (
    <div style={{ position: 'absolute', top: SAFE_ZONE.top + 28, left: SAFE_ZONE.side, right: SAFE_ZONE.side, bottom: SAFE_ZONE.bottom, display: 'flex', gap: 28, alignItems: 'center' }}>
      <div style={{ flex: isTV ? '0 0 66%' : '0 0 70%', height: '100%', position: 'relative', borderRadius: 6, overflow: 'hidden', border: `2px solid ${scene.isFeaturedClip ? COLORS.accent.crimson : palette.border}`, backgroundColor: COLORS.obsidian.bg }}>
        {relVideo ? (
          <Video src={staticFile(relVideo)} trimBefore={trimBefore} muted={!scene.isFeaturedClip} volume={scene.isFeaturedClip ? 0.92 : 0} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <GroundedMediaCanvas photoId="photo_hasina_petrapole_arrival" durationInFrames={scene.durationInFrames} />
        )}
        <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px', backgroundColor: 'rgba(14, 16, 20, 0.84)', borderRadius: 4, border: `1px solid ${COLORS.accent.crimson}` }}>
          <div style={{ width: 9, height: 9, borderRadius: '50%', backgroundColor: COLORS.accent.crimson, opacity: frame % 36 < 22 ? 1 : 0.25 }} />
          <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 600, color: COLORS.obsidian.ink }}>
            {scene.isFeaturedClip ? 'FEATURED AUDIO CLIP' : 'VERIFIED ARCHIVE'} · {tc}
          </span>
        </div>
        {scene.clipQuote && (
          <div style={{ position: 'absolute', left: 20, right: 20, bottom: 20, padding: '14px 20px', backgroundColor: 'rgba(14, 16, 20, 0.88)', borderLeft: `4px solid ${COLORS.accent.amber}`, transform: `translateY(${(1 - beat1P) * 28}px)`, opacity: beat1P }}>
            <div style={{ fontFamily: FONTS.editorial, fontSize: 24, fontWeight: 600, color: COLORS.obsidian.ink }}>“{scene.clipQuote}”</div>
          </div>
        )}
      </div>

      <div style={{ flex: 1, height: 'fit-content', maxHeight: '100%', backgroundColor: palette.card, border: `1px solid ${palette.border}`, borderTop: `4px solid ${COLORS.accent.crimson}`, borderRadius: 6, padding: 24, display: 'flex', flexDirection: 'column', gap: 16, transform: `translate(${shake.x}px, ${shake.y}px)` }}>
        <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 600, color: COLORS.accent.crimson, letterSpacing: '0.1em' }}>{scene.id} // LIVE EVIDENCE FEED</div>
        <div style={{ fontFamily: FONTS.display, fontSize: 34, fontWeight: 800, lineHeight: 1.08, color: palette.ink, textTransform: 'uppercase' }}>{scene.headline}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {scene.subBeats.slice(0, 3).map((b, i) => {
            const p = spring({ frame: Math.max(0, frame - (scene.subBeatFrames[i] ?? i * 42)), fps, config: SPRINGS.snappyPop });
            return (
              <div key={i} style={{ padding: '10px 12px', backgroundColor: scene.polarity === 'obsidian' ? 'rgba(255,255,255,0.04)' : 'rgba(20,22,26,0.05)', borderLeft: `3px solid ${i === 2 ? COLORS.accent.amber : COLORS.accent.crimson}`, fontFamily: FONTS.ui, fontSize: 17, lineHeight: 1.35, color: palette.ink, opacity: p, transform: `translateX(${(1 - p) * 20}px)` }}>
                {cleanBeat(b)}
              </div>
            );
          })}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 28, paddingTop: 6 }}>
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} style={{ flex: 1, height: 6 + Math.abs(Math.sin(frame * 0.16 + i * 0.55)) * 20, backgroundColor: i % 5 === 0 ? COLORS.accent.crimson : palette.border, borderRadius: 2 }} />
          ))}
        </div>
        <div style={{ fontFamily: FONTS.mono, fontSize: 12, color: palette.muted, borderTop: `1px solid ${palette.border}`, paddingTop: 10, opacity: beat2P }}>
          VERIFIED FOOTAGE · {scene.sourceTag}
        </div>
      </div>
    </div>
  );
};

export const ArchivalPhotoPrimitive: React.FC<PrimitiveProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = getPalette(scene.polarity);
  const isFreeze = scene.primitive === 'FreezeFrameSpotlight';
  const boil = getBoilOffset(frame, scene.id);
  const cardEnter = spring({ frame, fps, config: SPRINGS.editorialSlide });
  const highlightW = interpolate(frame, [20, 56], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{ position: 'absolute', top: SAFE_ZONE.top + 28, left: SAFE_ZONE.side, right: SAFE_ZONE.side, bottom: SAFE_ZONE.bottom, display: 'flex', gap: 28, alignItems: 'center' }}>
      <div style={{ flex: isFreeze ? '0 0 68%' : '0 0 64%', height: '100%', border: `2px solid ${isFreeze ? COLORS.accent.crimson : palette.border}`, borderRadius: 6, overflow: 'hidden', position: 'relative', transform: `translate(${boil.x * 0.4}px, ${boil.y * 0.4}px)` }}>
        <GroundedMediaCanvas photoId={scene.assetId} durationInFrames={scene.durationInFrames} startScale={isFreeze ? 1.04 : 1.02} endScale={isFreeze ? 1.22 : 1.15} showAnnotations={true} annotationDelayFrames={18} />
        {isFreeze && (
          <div style={{ position: 'absolute', top: 16, right: 16, padding: '6px 12px', backgroundColor: COLORS.accent.crimson, color: '#FAF7F2', fontFamily: FONTS.mono, fontSize: 13, fontWeight: 600, letterSpacing: '0.1em', borderRadius: 3 }}>
            FREEZE-FRAME ANALYSIS
          </div>
        )}
      </div>

      <div style={{ flex: 1, height: 'fit-content', backgroundColor: palette.card, border: `1px solid ${palette.border}`, borderRadius: 6, padding: 26, display: 'flex', flexDirection: 'column', gap: 16, transform: `translateY(${(1 - cardEnter) * 32}px)`, opacity: cardEnter }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 600, color: COLORS.accent.crimson }}>EXHIBIT // {scene.id}</span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: palette.muted }}>GROUNDED 10×10 QA</span>
        </div>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, bottom: 2, height: 10, width: `${highlightW}%`, backgroundColor: COLORS.accent.amber, opacity: 0.35 }} />
          <div style={{ fontFamily: FONTS.display, fontSize: 36, fontWeight: 800, lineHeight: 1.06, color: palette.ink, position: 'relative' }}>{scene.headline}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {scene.subBeats.map((beat, idx) => {
            const p = spring({ frame: Math.max(0, frame - (scene.subBeatFrames[idx] ?? idx * 45)), fps, config: SPRINGS.snappyPop });
            return (
              <div key={idx} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', opacity: p, transform: `translateX(${(1 - p) * 18}px)` }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: idx === 0 ? COLORS.accent.crimson : COLORS.accent.amber, marginTop: 7, flexShrink: 0 }} />
                <span style={{ fontFamily: FONTS.ui, fontSize: 18, lineHeight: 1.38, color: palette.ink }}>{cleanBeat(beat)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const StylizedIllustrationPrimitive: React.FC<PrimitiveProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ill = MANIFEST_ILLUSTRATIONS[scene.assetId] ?? Object.values(MANIFEST_ILLUSTRATIONS)[0];
  const relPath = ill.localPath.replace(/^public\//, '');
  const progress = interpolate(frame, [0, Math.max(1, scene.durationInFrames)], [0, 1], { extrapolateRight: 'clamp' });
  const scale = 1.03 + progress * 0.12;
  const panX = (progress - 0.5) * -55;

  return (
    <div style={{ position: 'absolute', top: SAFE_ZONE.top + 28, left: SAFE_ZONE.side, right: SAFE_ZONE.side, bottom: SAFE_ZONE.bottom, borderRadius: 8, overflow: 'hidden', border: `2px solid ${COLORS.accent.crimson}` }}>
      <Img src={staticFile(relPath)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${scale.toFixed(4)}) translateX(${panX.toFixed(1)}px)` }} />
      <div style={{ position: 'absolute', left: 28, bottom: 28, maxWidth: 780, backgroundColor: 'rgba(14, 16, 20, 0.88)', borderLeft: `4px solid ${COLORS.accent.amber}`, padding: '18px 24px', borderRadius: 4, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ fontFamily: FONTS.mono, fontSize: 13, color: COLORS.accent.amber, letterSpacing: '0.12em' }}>EDITORIAL RECONSTRUCTION // {scene.contextStamp}</div>
        <div style={{ fontFamily: FONTS.display, fontSize: 38, fontWeight: 800, color: COLORS.obsidian.ink, lineHeight: 1.05 }}>{scene.headline}</div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
          {scene.subBeats.slice(1).map((b, i) => {
            const p = spring({ frame: Math.max(0, frame - (scene.subBeatFrames[i + 1] ?? (i + 1) * 45)), fps, config: SPRINGS.snappyPop });
            return (
              <span key={i} style={{ fontFamily: FONTS.ui, fontSize: 16, color: COLORS.obsidian.ink, backgroundColor: 'rgba(230,57,70,0.22)', border: `1px solid ${COLORS.accent.crimson}`, padding: '4px 10px', borderRadius: 3, opacity: p }}>
                {cleanBeat(b)}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const FilmstripRollPrimitive: React.FC<PrimitiveProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const palette = getPalette(scene.polarity);
  const rollY = -((frame * 2.4) % 240);

  return (
    <div style={{ position: 'absolute', top: SAFE_ZONE.top + 28, left: SAFE_ZONE.side, right: SAFE_ZONE.side, bottom: SAFE_ZONE.bottom, display: 'flex', gap: 28, alignItems: 'center' }}>
      <div style={{ width: 92, height: '100%', backgroundColor: '#14161A', borderRadius: 4, overflow: 'hidden', position: 'relative', border: `1px solid ${COLORS.obsidian.border}` }}>
        <div style={{ transform: `translateY(${rollY}px)` }}>
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} style={{ height: 36, margin: '12px 18px', borderRadius: 4, backgroundColor: COLORS.newsprint.bg, opacity: 0.85 }} />
          ))}
        </div>
      </div>
      <div style={{ flex: 1, height: '100%', position: 'relative', borderRadius: 6, overflow: 'hidden', border: `2px solid ${palette.border}` }}>
        <GroundedMediaCanvas photoId={scene.assetId} durationInFrames={scene.durationInFrames} startScale={1.03} endScale={1.16} />
        <div style={{ position: 'absolute', right: 24, bottom: 24, maxWidth: 660, backgroundColor: 'rgba(14,16,20,0.88)', padding: '18px 22px', borderRadius: 4, borderRight: `4px solid ${COLORS.accent.crimson}` }}>
          <div style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.accent.amber, marginBottom: 6 }}>16MM ARCHIVE REEL · {scene.id}</div>
          <div style={{ fontFamily: FONTS.display, fontSize: 34, fontWeight: 800, color: COLORS.obsidian.ink }}>{scene.headline}</div>
        </div>
      </div>
    </div>
  );
};
