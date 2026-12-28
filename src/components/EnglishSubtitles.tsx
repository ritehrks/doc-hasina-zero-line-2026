import React from 'react';
import { interpolate } from 'remotion';
import { COLORS, FONTS } from '../theme/tokens';

interface EnglishSubtitlesProps {
  lines: string[];
  sceneLocalFrame: number;
  durationInFrames: number;
}

export const EnglishSubtitles: React.FC<EnglishSubtitlesProps> = ({ lines, sceneLocalFrame, durationInFrames }) => {
  if (!lines || lines.length === 0) return null;
  const opacity = interpolate(sceneLocalFrame, [0, 8, Math.max(10, durationInFrames - 8), durationInFrames], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'absolute', bottom: 44, left: 160, right: 160, display: 'flex', justifyContent: 'center', pointerEvents: 'none', zIndex: 45, opacity }}>
      <div style={{ backgroundColor: 'rgba(14, 16, 20, 0.80)', border: '1px solid rgba(236, 234, 228, 0.12)', borderRadius: 6, padding: '8px 20px', maxWidth: 1240, textAlign: 'center' }}>
        {lines.slice(0, 2).map((line, i) => (
          <div key={i} style={{ fontFamily: FONTS.ui, fontSize: 26, fontWeight: 500, lineHeight: 1.32, color: COLORS.obsidian.ink, letterSpacing: '0.01em' }}>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};
