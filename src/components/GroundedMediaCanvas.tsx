import React from 'react';
import { interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { MANIFEST_PHOTOS, ManifestPhoto } from '../data/manifestData';
import { COLORS, FONTS, SPRINGS, getBoilOffset } from '../theme/tokens';
import { computeClampedFocalZoom, normToPx } from '../utils/coordMap';

interface GroundedMediaCanvasProps {
  photoId: string;
  durationInFrames: number;
  startScale?: number;
  endScale?: number;
  showAnnotations?: boolean;
  annotationDelayFrames?: number;
  desaturate?: boolean;
  borderRadius?: number;
}

export const GroundedMediaCanvas: React.FC<GroundedMediaCanvasProps> = ({
  photoId,
  durationInFrames,
  startScale = 1.02,
  endScale = 1.16,
  showAnnotations = true,
  annotationDelayFrames = 24,
  desaturate = false,
  borderRadius = 6,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const photo: ManifestPhoto | undefined = MANIFEST_PHOTOS[photoId];
  if (!photo) {
    throw new Error(`GroundedMediaCanvas: Unknown photoId "${photoId}"`);
  }
  const hasAnnotations = Boolean(photo.annotations && photo.annotations.length > 0);
  if (hasAnnotations && photo.verified !== true) {
    throw new Error(`GroundedMediaCanvas fail-closed: photo "${photoId}" is not Gate 3B verified.`);
  }

  const w = photo.naturalWidth || 1600;
  const h = photo.naturalHeight || 900;
  const focalX = photo.focalPoint?.x ?? 0.5;
  const focalY = photo.focalPoint?.y ?? 0.5;

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const zoom = computeClampedFocalZoom(progress, focalX, focalY, startScale, endScale);
  const boil = getBoilOffset(frame, photoId);
  const relPath = photo.localPath.replace(/^public\//, '');

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'hidden', borderRadius, position: 'relative', backgroundColor: COLORS.obsidian.bg }}>
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `scale(${zoom.scale.toFixed(4)}) translate(${zoom.translateX.toFixed(2)}%, ${zoom.translateY.toFixed(2)}%)`,
          transformOrigin: '50% 50%',
          willChange: 'transform',
        }}
      >
        <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" style={{ width: '100%', height: '100%', display: 'block' }}>
          <image
            href={staticFile(relPath)}
            x={0}
            y={0}
            width={w}
            height={h}
            preserveAspectRatio="xMidYMid slice"
            style={desaturate ? { filter: 'grayscale(92%) contrast(1.12)' } : undefined}
          />
          {showAnnotations &&
            (photo.annotations || []).map((ann, idx) => {
              const startF = annotationDelayFrames + idx * 18;
              const drawP = spring({ frame: Math.max(0, frame - startF), fps, config: SPRINGS.snappyPop });
              const strokeColor = ann.color || COLORS.accent.crimson;
              const strokeW = Math.max(4, Math.round(w * 0.0045));
              if (ann.normCircle) {
                const cx = normToPx(ann.normCircle.cx, w) + boil.x;
                const cy = normToPx(ann.normCircle.cy, h) + boil.y;
                const r = ann.normCircle.r * Math.min(w, h);
                const circ = 2 * Math.PI * r;
                const label = ann.label || ann.normCircle.label;
                return (
                  <g key={`c-${idx}`} opacity={frame >= startF ? 1 : 0}>
                    <circle cx={cx} cy={cy} r={r} fill="none" stroke={strokeColor} strokeWidth={strokeW} strokeDasharray={circ} strokeDashoffset={circ * (1 - drawP)} strokeLinecap="round" />
                    <circle cx={cx} cy={cy} r={r * (1.06 + Math.sin(frame * 0.14) * 0.025)} fill="none" stroke={COLORS.accent.amber} strokeWidth={Math.max(2, strokeW * 0.45)} opacity={drawP * 0.65} />
                    {label && (
                      <g transform={`translate(${Math.min(w - 260, Math.max(20, cx - 90))}, ${Math.max(36, cy - r - 20)})`} opacity={drawP}>
                        <rect x={0} y={-28} width={Math.max(180, label.length * 13 + 24)} height={34} rx={4} fill="rgba(14,16,20,0.88)" stroke={strokeColor} strokeWidth={2} />
                        <text x={12} y={-6} fill={COLORS.obsidian.ink} fontFamily={FONTS.mono} fontSize={Math.max(16, Math.round(w * 0.014))} fontWeight={600}>
                          {label.toUpperCase()}
                        </text>
                      </g>
                    )}
                  </g>
                );
              }
              if (ann.normBox) {
                const bx = normToPx(ann.normBox.x, w);
                const by = normToPx(ann.normBox.y, h);
                return (
                  <g key={`b-${idx}`} opacity={drawP}>
                    <rect x={bx} y={by} width={ann.normBox.w * w * drawP} height={ann.normBox.h * h} fill="rgba(244,185,66,0.22)" stroke={COLORS.accent.amber} strokeWidth={strokeW} />
                  </g>
                );
              }
              return null;
            })}
        </svg>
      </div>
    </div>
  );
};
