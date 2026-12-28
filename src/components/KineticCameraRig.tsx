import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, SPRINGS } from '../theme/tokens';

interface KineticCameraRigProps {
  durationInFrames: number;
  subBeatFrames: number[];
  transitionType: string;
  polarity: 'obsidian' | 'newsprint';
  sceneIndex: number;
  children: React.ReactNode;
}

export const KineticCameraRig: React.FC<KineticCameraRigProps> = ({
  durationInFrames,
  subBeatFrames,
  transitionType,
  polarity,
  sceneIndex,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dir = sceneIndex % 2 === 0 ? 1 : -1;
  const baseScale = 1.0 + progress * 0.085;
  const panX = (progress - 0.5) * 44 * dir;
  const panY = Math.sin(progress * Math.PI) * 10 * -dir;

  let punchBoost = 0;
  for (const bf of subBeatFrames) {
    const dt = frame - bf;
    if (dt >= 0 && dt < 28) {
      const s = spring({ frame: dt, fps, config: SPRINGS.microPunch });
      punchBoost += Math.sin(s * Math.PI) * 0.028;
    }
  }

  const enterP = spring({ frame, fps, config: SPRINGS.editorialSlide });
  let tx = 0;
  let ty = 0;
  let tScale = 1;
  if (transitionType === 'whip_pan') tx = (1 - enterP) * 160 * dir;
  else if (transitionType === 'filmstrip_roll') ty = (1 - enterP) * 130;
  else if (transitionType === 'z_portal') tScale = 0.92 + enterP * 0.08;

  const flashOpacity = transitionType === 'flashbulb_cut' && frame < 5 ? interpolate(frame, [0, 4], [0.78, 0], { extrapolateRight: 'clamp' }) : 0;
  const ribbonProgress = transitionType === 'crimson_ribbon_wipe' && frame < 16 ? interpolate(frame, [0, 15], [1, 0], { extrapolateRight: 'clamp' }) : 0;
  const palette = polarity === 'obsidian' ? COLORS.obsidian : COLORS.newsprint;

  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: palette.bg, overflow: 'hidden' }}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: polarity === 'obsidian' ? 0.16 : 0.28, pointerEvents: 'none' }}>
        <defs>
          <pattern id={`grid-${sceneIndex}`} width="64" height="64" patternUnits="userSpaceOnUse" patternTransform={`translate(${(frame * 0.55 * dir) % 64}, ${(frame * 0.25) % 64})`}>
            <path d="M 64 0 L 0 0 0 64" fill="none" stroke={palette.border} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="1920" height="1080" fill={`url(#grid-${sceneIndex})`} />
        <line x1={0} y1={(frame * 4.2) % 1080} x2={1920} y2={(frame * 4.2) % 1080} stroke={COLORS.accent.crimson} strokeWidth={1.5} opacity={0.22} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, transform: `translate3d(${(panX + tx).toFixed(2)}px, ${(panY + ty).toFixed(2)}px, 0) scale(${((baseScale + punchBoost) * tScale).toFixed(4)})`, transformOrigin: '50% 50%', willChange: 'transform' }}>
        {children}
      </div>
      {flashOpacity > 0 && <div style={{ position: 'absolute', inset: 0, backgroundColor: '#FAF7F2', opacity: flashOpacity, pointerEvents: 'none', zIndex: 50 }} />}
      {ribbonProgress > 0 && <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${(1 - ribbonProgress) * 100}%`, width: `${ribbonProgress * 100}%`, backgroundColor: COLORS.accent.crimson, pointerEvents: 'none', zIndex: 50 }} />}
    </div>
  );
};
