import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { COLORS, FONTS } from '../theme/tokens';
import { TOTAL_DURATION_FRAMES } from '../data/timeline';

interface StudioFrameHUDProps {
  contextStamp: string;
  sourceTag: string;
  polarity: 'obsidian' | 'newsprint';
  sceneLocalFrame: number;
}

export const StudioFrameHUD: React.FC<StudioFrameHUDProps> = ({ contextStamp, sourceTag, polarity, sceneLocalFrame }) => {
  const globalFrame = useCurrentFrame();
  const isDark = polarity === 'obsidian';
  const ink = isDark ? COLORS.obsidian.ink : COLORS.newsprint.ink;
  const pillBg = isDark ? 'rgba(14, 16, 20, 0.72)' : 'rgba(242, 237, 228, 0.84)';
  const progressPct = Math.min(100, (globalFrame / Math.max(1, TOTAL_DURATION_FRAMES)) * 100);
  const stampOpacity = interpolate(sceneLocalFrame, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 40 }}>
      <div style={{ position: 'absolute', top: 32, left: 48, display: 'flex', alignItems: 'center', gap: 10, padding: '6px 12px', backgroundColor: pillBg, borderRadius: 3, opacity: stampOpacity }}>
        <div style={{ width: 3, height: 18, backgroundColor: COLORS.accent.crimson }} />
        <span style={{ fontFamily: FONTS.mono, fontSize: 15, fontWeight: 600, letterSpacing: '0.08em', color: ink, textTransform: 'uppercase', fontVariantNumeric: 'tabular-nums' }}>
          {contextStamp}
        </span>
      </div>
      <div style={{ position: 'absolute', top: 34, right: 48, fontFamily: FONTS.mono, fontSize: 13, fontWeight: 600, letterSpacing: '0.14em', color: ink, opacity: 0.35, textTransform: 'uppercase' }}>
        ZERO LINE // ARCHIVE
      </div>
      <div style={{ position: 'absolute', bottom: 18, left: 48, fontFamily: FONTS.mono, fontSize: 14, fontWeight: 400, color: ink, opacity: 0.72, backgroundColor: isDark ? 'rgba(14,16,20,0.62)' : 'rgba(242,237,228,0.72)', padding: '3px 9px', borderRadius: 3 }}>
        {sourceTag}
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, backgroundColor: COLORS.obsidian.border }}>
        <div style={{ width: `${progressPct.toFixed(3)}%`, height: '100%', backgroundColor: COLORS.accent.crimson }} />
      </div>
    </div>
  );
};
