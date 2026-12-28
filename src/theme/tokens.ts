import { loadFont as loadBarlow } from '@remotion/google-fonts/BarlowCondensed';
import { loadFont as loadNewsreader } from '@remotion/google-fonts/Newsreader';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadJetBrains } from '@remotion/google-fonts/JetBrainsMono';
import { noise2D } from '@remotion/noise';

const barlow = loadBarlow('normal', { weights: ['700', '800'], subsets: ['latin'] });
const newsreader = loadNewsreader('normal', { weights: ['500', '600'], subsets: ['latin'] });
const inter = loadInter('normal', { weights: ['400', '500', '600'], subsets: ['latin'] });
const jetbrains = loadJetBrains('normal', { weights: ['400', '600'], subsets: ['latin'] });

export const FONTS = {
  display: barlow.fontFamily,
  editorial: newsreader.fontFamily,
  ui: inter.fontFamily,
  mono: jetbrains.fontFamily,
} as const;

export const COLORS = {
  obsidian: {
    bg: '#0E1014',
    card: '#161A22',
    border: '#272D3A',
    ink: '#ECEAE4',
    muted: '#8B94A5',
  },
  newsprint: {
    bg: '#F2EDE4',
    card: '#FAF7F2',
    border: '#D6CEC0',
    ink: '#14161A',
    muted: '#5C626E',
  },
  accent: {
    crimson: '#E63946',
    amber: '#F4B942',
    sage: '#3D9970',
    steel: '#4A90D9',
    terracotta: '#B85D43',
  },
} as const;

export const SAFE_ZONE = {
  side: 72,
  top: 56,
  bottom: 124,
  width: 1920,
  height: 1080,
} as const;

export const SPRINGS = {
  snappyPop: { damping: 18, stiffness: 280, mass: 0.8 },
  editorialSlide: { damping: 26, stiffness: 180, mass: 1.0, overshootClamping: true },
  heavyStamp: { damping: 34, stiffness: 480, mass: 1.35 },
  cameraGlide: { damping: 28, stiffness: 110, mass: 1.15 },
  highlightSweep: { damping: 25, stiffness: 240, mass: 0.9 },
  microPunch: { damping: 17, stiffness: 360, mass: 0.65 },
} as const;

export function getStampShake(frame: number, impactFrame: number): { x: number; y: number } {
  const dt = frame - impactFrame;
  if (dt < 0 || dt > 16) return { x: 0, y: 0 };
  const decay = Math.exp(-dt * 0.25);
  return {
    x: Math.sin(dt * 2.9) * 1.5 * decay,
    y: Math.cos(dt * 3.7) * 1.5 * decay,
  };
}

export function getBoilOffset(frame: number, seed: string): { x: number; y: number; rot: number } {
  const boilFrame = Math.floor(frame / 5);
  return {
    x: noise2D(`${seed}-x`, boilFrame * 0.37, 0.1) * 1.8,
    y: noise2D(`${seed}-y`, 0.2, boilFrame * 0.41) * 1.8,
    rot: noise2D(`${seed}-r`, boilFrame * 0.29, 0.7) * 0.45,
  };
}

export function getPalette(polarity: 'obsidian' | 'newsprint') {
  return polarity === 'obsidian' ? COLORS.obsidian : COLORS.newsprint;
}
