import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS, SAFE_ZONE, SPRINGS, getPalette, getStampShake } from '../theme/tokens';
import { GroundedMediaCanvas } from './GroundedMediaCanvas';
import { PrimitiveProps } from './MediaPrimitives';

function cleanBeat(text: string): string {
  return text.replace(/^\s*\d+(?:\.\d+)?s\s*:\s*/i, '').trim();
}

export const MapMotionPrimitive: React.FC<PrimitiveProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = getPalette(scene.polarity);
  const routeP = interpolate(frame, [8, Math.max(40, scene.durationInFrames - 24)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const p0 = { x: 260, y: 260 };
  const p1 = { x: 880, y: 120 };
  const p2 = { x: 1460, y: 470 };
  const t = routeP;
  const cometX = (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x;
  const cometY = (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y;

  const cities = [
    { name: 'NEW DELHI', sub: '05:30 IST', x: 260, y: 260, color: COLORS.accent.steel },
    { name: 'KOLKATA', sub: '07:30 IST', x: 960, y: 310, color: COLORS.accent.amber },
    { name: 'PETRAPOLE–BENAPOLE', sub: '11:06 IST · ZERO LINE', x: 1210, y: 390, color: COLORS.accent.crimson },
    { name: 'DHAKA', sub: 'ICT / JAMUNA', x: 1460, y: 470, color: COLORS.accent.crimson },
  ];

  return (
    <div style={{ position: 'absolute', top: SAFE_ZONE.top + 28, left: SAFE_ZONE.side, right: SAFE_ZONE.side, bottom: SAFE_ZONE.bottom, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 18 }}>
      <div style={{ flex: 1, backgroundColor: palette.card, border: `1px solid ${palette.border}`, borderRadius: 8, position: 'relative', overflow: 'hidden' }}>
        <svg viewBox="0 0 1776 620" style={{ width: '100%', height: '100%' }}>
          {[140, 240, 340].map((r, i) => (
            <circle key={i} cx={1210} cy={390} r={r + ((frame * 0.9 + i * 40) % 90)} fill="none" stroke={COLORS.accent.crimson} strokeWidth={1.5} opacity={0.22 - i * 0.05} />
          ))}
          <path d="M 1180 40 L 1225 220 L 1210 390 L 1245 580" fill="none" stroke={COLORS.accent.amber} strokeWidth={3} strokeDasharray="10 8" strokeDashoffset={-frame * 0.8} />
          <path d={`M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`} fill="none" stroke={COLORS.accent.crimson} strokeWidth={5} strokeDasharray={1450} strokeDashoffset={1450 * (1 - routeP)} strokeLinecap="round" />
          <circle cx={cometX} cy={cometY} r={11} fill={COLORS.accent.amber} />
          <circle cx={cometX} cy={cometY} r={22} fill={COLORS.accent.crimson} opacity={0.3} />
          {cities.map((c, idx) => {
            const p = spring({ frame: Math.max(0, frame - idx * 14), fps, config: SPRINGS.snappyPop });
            return (
              <g key={c.name} opacity={p}>
                <circle cx={c.x} cy={c.y} r={10} fill={c.color} stroke={palette.bg} strokeWidth={3} />
                <text x={c.x + 18} y={c.y - 6} fill={palette.ink} fontFamily={FONTS.display} fontSize={26} fontWeight={800}>{c.name}</text>
                <text x={c.x + 18} y={c.y + 18} fill={palette.muted} fontFamily={FONTS.mono} fontSize={14}>{c.sub}</text>
              </g>
            );
          })}
        </svg>
        {scene.primitive === 'MapCircularPortal' && (
          <div style={{ position: 'absolute', top: 24, right: 28, width: 240, height: 240, borderRadius: '50%', overflow: 'hidden', border: `4px solid ${COLORS.accent.crimson}`, boxShadow: '0 14px 34px rgba(0,0,0,0.45)' }}>
            <GroundedMediaCanvas photoId={scene.assetId} durationInFrames={scene.durationInFrames} showAnnotations={false} />
          </div>
        )}
      </div>

      <div style={{ height: 'fit-content', backgroundColor: palette.card, border: `1px solid ${palette.border}`, borderLeft: `4px solid ${COLORS.accent.crimson}`, borderRadius: 6, padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
        <div style={{ fontFamily: FONTS.display, fontSize: 32, fontWeight: 800, color: palette.ink }}>{scene.headline}</div>
        <div style={{ display: 'flex', gap: 14 }}>
          {scene.subBeats.slice(0, 3).map((b, i) => (
            <span key={i} style={{ fontFamily: FONTS.mono, fontSize: 13, color: palette.ink, padding: '6px 10px', backgroundColor: scene.polarity === 'obsidian' ? 'rgba(255,255,255,0.06)' : 'rgba(20,22,26,0.06)', borderRadius: 4 }}>
              {cleanBeat(b)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export const KineticEditorialPrimitive: React.FC<PrimitiveProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = getPalette(scene.polarity);
  const shake = getStampShake(frame, scene.subBeatFrames[1] ?? 42);
  const sweepW = interpolate(frame, [10, 46], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const combined = `${scene.headline} ${scene.subBeats.join(' ')}`;
  const numMatch = combined.match(/\b(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?%?)\b/);
  const bigStat = numMatch ? numMatch[1] : scene.id;
  const isDial = scene.primitive === 'RollingYearDial';
  const isCircuit = scene.primitive === 'CircuitNodeGraph' || scene.primitive === 'SilhouetteCutawayScene';
  const dialYear = Math.round(interpolate(frame, [0, 50], [2024, 2026], { extrapolateRight: 'clamp' }));

  return (
    <div style={{ position: 'absolute', top: SAFE_ZONE.top + 28, left: SAFE_ZONE.side, right: SAFE_ZONE.side, bottom: SAFE_ZONE.bottom, display: 'flex', gap: 32, alignItems: 'center' }}>
      <div style={{ flex: '0 0 56%', height: 'fit-content', backgroundColor: palette.card, border: `1px solid ${palette.border}`, borderLeft: `6px solid ${COLORS.accent.crimson}`, borderRadius: 6, padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: 20, transform: `translate(${shake.x}px, ${shake.y}px)` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 600, color: COLORS.accent.crimson, letterSpacing: '0.12em' }}>{scene.primitive.toUpperCase()} // {scene.id}</span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 13, color: COLORS.accent.amber, fontVariantNumeric: 'tabular-nums' }}>{isDial ? `YEAR ${dialYear}` : bigStat}</span>
        </div>

        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', left: 0, bottom: 4, height: 12, width: `${sweepW}%`, backgroundColor: COLORS.accent.amber, opacity: 0.38 }} />
          <div style={{ fontFamily: FONTS.display, fontSize: isDial ? 74 : 52, fontWeight: 800, lineHeight: 1.04, color: palette.ink, position: 'relative', textTransform: 'uppercase' }}>
            {isDial ? `${dialYear} · ${scene.headline}` : scene.headline}
          </div>
        </div>

        {isCircuit && (
          <svg viewBox="0 0 820 84" style={{ width: '100%', height: 76 }}>
            <line x1={30} y1={42} x2={790} y2={42} stroke={palette.border} strokeWidth={3} />
            <line x1={30} y1={42} x2={30 + ((frame * 9) % 760)} y2={42} stroke={COLORS.accent.crimson} strokeWidth={4} />
            {[30, 280, 535, 790].map((cx, i) => (
              <circle key={i} cx={cx} cy={42} r={12 + Math.sin(frame * 0.15 + i) * 2.5} fill={i === 2 ? COLORS.accent.crimson : COLORS.accent.amber} />
            ))}
          </svg>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {scene.subBeats.map((b, idx) => {
            const p = spring({ frame: Math.max(0, frame - (scene.subBeatFrames[idx] ?? idx * 40)), fps, config: SPRINGS.snappyPop });
            return (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: p, transform: `translateX(${(1 - p) * 24}px)` }}>
                <span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 600, padding: '3px 8px', borderRadius: 3, backgroundColor: idx === 0 ? COLORS.accent.crimson : COLORS.accent.amber, color: '#0E1014' }}>0{idx + 1}</span>
                <span style={{ fontFamily: FONTS.ui, fontSize: 20, fontWeight: 500, color: palette.ink }}>{cleanBeat(b)}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ flex: 1, height: '86%', borderRadius: 6, overflow: 'hidden', border: `2px solid ${palette.border}` }}>
        <GroundedMediaCanvas photoId={scene.assetId} durationInFrames={scene.durationInFrames} showAnnotations={true} />
      </div>
    </div>
  );
};
