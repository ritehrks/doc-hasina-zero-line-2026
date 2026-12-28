import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SAFE_ZONE, SPRINGS, getBoilOffset, getPalette, getStampShake } from '../theme/tokens';
import { GroundedMediaCanvas } from './GroundedMediaCanvas';
import { PrimitiveProps } from './MediaPrimitives';

function cleanBeat(text: string): string {
  return text.replace(/^\s*\d+(?:\.\d+)?s\s*:\s*/i, '').trim();
}

export const RedStringBoardPrimitive: React.FC<PrimitiveProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = getPalette(scene.polarity);
  const line1 = interpolate(frame, [10, 52], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const line2 = interpolate(frame, [42, 88], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const boil = getBoilOffset(frame, scene.id);
  const secondaryPhoto = scene.assetId === 'photo_hasina_petrapole_arrival' ? 'photo_benapole_gate_bgb' : 'photo_hasina_petrapole_arrival';

  return (
    <div style={{ position: 'absolute', top: SAFE_ZONE.top + 28, left: SAFE_ZONE.side, right: SAFE_ZONE.side, bottom: SAFE_ZONE.bottom }}>
      <svg viewBox="0 0 1776 868" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 15, pointerEvents: 'none' }}>
        <path d="M 460 190 Q 860 90 1240 240" fill="none" stroke={COLORS.accent.crimson} strokeWidth={4} strokeDasharray={920} strokeDashoffset={920 * (1 - line1)} />
        <path d="M 1240 240 Q 980 560 520 640" fill="none" stroke={COLORS.accent.crimson} strokeWidth={4} strokeDasharray={920} strokeDashoffset={920 * (1 - line2)} />
        <circle cx={460} cy={190} r={9} fill={COLORS.accent.crimson} />
        <circle cx={1240} cy={240} r={9} fill={COLORS.accent.amber} />
        <circle cx={520} cy={640} r={9} fill={COLORS.accent.crimson} />
      </svg>

      <div style={{ position: 'absolute', left: 20, top: 30, width: 680, height: 410, backgroundColor: palette.card, padding: 12, border: `1px solid ${palette.border}`, transform: `rotate(-1.6deg) translate(${boil.x}px, ${boil.y}px)`, boxShadow: '0 18px 40px rgba(0,0,0,0.35)' }}>
        <GroundedMediaCanvas photoId={scene.assetId} durationInFrames={scene.durationInFrames} showAnnotations={true} />
      </div>

      <div style={{ position: 'absolute', right: 24, top: 56, width: 600, height: 360, backgroundColor: palette.card, padding: 12, border: `1px solid ${palette.border}`, transform: `rotate(1.8deg) translate(${-boil.x}px, ${boil.y}px)`, boxShadow: '0 18px 40px rgba(0,0,0,0.35)' }}>
        <GroundedMediaCanvas photoId={secondaryPhoto} durationInFrames={scene.durationInFrames} showAnnotations={false} />
      </div>

      <div style={{ position: 'absolute', left: 120, right: 120, bottom: 24, backgroundColor: palette.card, border: `1px solid ${palette.border}`, borderLeft: `5px solid ${COLORS.accent.crimson}`, borderRadius: 6, padding: '18px 26px', zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
        <div style={{ flex: '0 0 38%' }}>
          <div style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.accent.crimson, marginBottom: 4 }}>CASE LINKAGE // {scene.id}</div>
          <div style={{ fontFamily: FONTS.display, fontSize: 32, fontWeight: 800, color: palette.ink, lineHeight: 1.06 }}>{scene.headline}</div>
        </div>
        <div style={{ flex: 1, display: 'flex', gap: 14 }}>
          {scene.subBeats.slice(0, 3).map((b, i) => {
            const p = spring({ frame: Math.max(0, frame - (scene.subBeatFrames[i] ?? i * 38)), fps, config: SPRINGS.snappyPop });
            return (
              <div key={i} style={{ flex: 1, padding: '10px 12px', borderRadius: 4, backgroundColor: scene.polarity === 'obsidian' ? 'rgba(255,255,255,0.05)' : 'rgba(20,22,26,0.05)', fontFamily: FONTS.ui, fontSize: 15, color: palette.ink, opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
                {cleanBeat(b)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const DocumentCardPrimitive: React.FC<PrimitiveProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = getPalette(scene.polarity);
  const enter = spring({ frame, fps, config: SPRINGS.editorialSlide });
  const highlightPct = interpolate(frame, [18, 66], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shake = getStampShake(frame, scene.subBeatFrames[1] ?? 48);

  const isNewspaper = scene.primitive === 'TiltedNewspaperDOF';
  const isChat = scene.primitive === 'ChatEvidenceLog' || scene.primitive === 'SocialPostSpotlight';
  const isDossier = scene.primitive === 'DossierProfileCard' || scene.primitive === 'ManilaCaseFolder';

  return (
    <div style={{ position: 'absolute', top: SAFE_ZONE.top + 28, left: SAFE_ZONE.side, right: SAFE_ZONE.side, bottom: SAFE_ZONE.bottom, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 32 }}>
      <div style={{ flex: '0 0 54%', height: 'fit-content', backgroundColor: isNewspaper ? COLORS.newsprint.card : palette.card, color: isNewspaper ? COLORS.newsprint.ink : palette.ink, border: `1px solid ${isNewspaper ? COLORS.newsprint.border : palette.border}`, borderTop: `5px solid ${isDossier ? COLORS.accent.amber : COLORS.accent.crimson}`, borderRadius: 6, padding: '28px 32px', transform: `perspective(1200px) rotateY(${isNewspaper ? -5 : 0}deg) rotate(${isNewspaper ? -1.2 : 0}deg) translate(${shake.x}px, ${(1 - enter) * 34 + shake.y}px)`, boxShadow: '0 24px 54px rgba(0,0,0,0.34)', display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${isNewspaper ? COLORS.newsprint.border : palette.border}`, paddingBottom: 10 }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 600, color: COLORS.accent.crimson, letterSpacing: '0.1em' }}>
            {isNewspaper ? 'PRESS CLIPPING // VERIFIED' : isChat ? 'LIVE WIRE // DISPATCH LOG' : 'CASE DOSSIER // ' + scene.id}
          </span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 12, color: isNewspaper ? COLORS.newsprint.muted : palette.muted }}>{scene.contextStamp}</span>
        </div>

        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, top: '56%', height: '36%', width: `${highlightPct}%`, backgroundColor: COLORS.accent.amber, opacity: 0.42 }} />
          <div style={{ fontFamily: isNewspaper ? FONTS.editorial : FONTS.display, fontSize: isNewspaper ? 38 : 42, fontWeight: isNewspaper ? 600 : 800, lineHeight: 1.08, position: 'relative' }}>{scene.headline}</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {scene.subBeats.map((beat, idx) => {
            const p = spring({ frame: Math.max(0, frame - (scene.subBeatFrames[idx] ?? idx * 42)), fps, config: SPRINGS.snappyPop });
            return (
              <div key={idx} style={{ padding: '12px 16px', borderRadius: 4, backgroundColor: isNewspaper ? 'rgba(20,22,26,0.05)' : scene.polarity === 'obsidian' ? 'rgba(255,255,255,0.05)' : 'rgba(20,22,26,0.05)', borderLeft: `3px solid ${idx % 2 === 0 ? COLORS.accent.crimson : COLORS.accent.amber}`, fontFamily: FONTS.ui, fontSize: 19, lineHeight: 1.38, opacity: p, transform: `translateX(${(1 - p) * 24}px)` }}>
                {cleanBeat(beat)}
              </div>
            );
          })}
        </div>

        <div style={{ fontFamily: FONTS.mono, fontSize: 12, color: isNewspaper ? COLORS.newsprint.muted : palette.muted }}>{scene.sourceTag}</div>
      </div>

      <div style={{ flex: 1, height: '86%', borderRadius: 6, overflow: 'hidden', border: `2px solid ${palette.border}`, position: 'relative' }}>
        <GroundedMediaCanvas photoId={scene.assetId} durationInFrames={scene.durationInFrames} desaturate={isDossier} showAnnotations={true} />
      </div>
    </div>
  );
};

export const MultiCardComparisonPrimitive: React.FC<PrimitiveProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = getPalette(scene.polarity);
  const isSplit = scene.primitive === 'SplitComparisonBoard';
  const items = scene.subBeats.length >= 2 ? scene.subBeats.slice(0, isSplit ? 2 : 3) : [scene.headline, scene.contextStamp];

  return (
    <div style={{ position: 'absolute', top: SAFE_ZONE.top + 32, left: SAFE_ZONE.side, right: SAFE_ZONE.side, bottom: SAFE_ZONE.bottom, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 24 }}>
      <div>
        <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 600, color: COLORS.accent.crimson, letterSpacing: '0.12em' }}>
          {isSplit ? 'CONFLICTING CLAIMS // SIDE-BY-SIDE' : 'EVIDENCE TRIPTYCH // ' + scene.id}
        </div>
        <div style={{ fontFamily: FONTS.display, fontSize: 44, fontWeight: 800, color: palette.ink, lineHeight: 1.05 }}>{scene.headline}</div>
      </div>

      <div style={{ display: 'flex', gap: 22, height: 560 }}>
        {items.map((item, idx) => {
          const p = spring({ frame: Math.max(0, frame - (scene.subBeatFrames[idx] ?? idx * 32)), fps, config: SPRINGS.snappyPop });
          const photoCycle = idx === 0 ? scene.assetId : idx === 1 ? 'photo_benapole_gate_bgb' : 'photo_mea_south_block';
          return (
            <div key={idx} style={{ flex: 1, backgroundColor: palette.card, border: `1px solid ${palette.border}`, borderTop: `4px solid ${idx === 0 ? COLORS.accent.crimson : idx === 1 ? COLORS.accent.amber : COLORS.accent.steel}`, borderRadius: 6, overflow: 'hidden', display: 'flex', flexDirection: 'column', opacity: p, transform: `translateY(${(1 - p) * 36}px)` }}>
              <div style={{ height: 310, position: 'relative' }}>
                <GroundedMediaCanvas photoId={photoCycle} durationInFrames={scene.durationInFrames} showAnnotations={idx === 0} />
              </div>
              <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div style={{ fontFamily: FONTS.mono, fontSize: 12, color: COLORS.accent.crimson, fontWeight: 600 }}>TRACK 0{idx + 1}</div>
                <div style={{ fontFamily: FONTS.ui, fontSize: 20, fontWeight: 600, lineHeight: 1.35, color: palette.ink }}>{cleanBeat(item)}</div>
                <div style={{ height: 4, width: `${Math.min(100, Math.round(p * 100))}%`, backgroundColor: idx === 0 ? COLORS.accent.crimson : COLORS.accent.amber, borderRadius: 2 }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
