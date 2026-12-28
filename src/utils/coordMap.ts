export interface FocalZoomResult {
  scale: number;
  translateX: number;
  translateY: number;
}

export function computeClampedFocalZoom(
  progress: number,
  focalX: number,
  focalY: number,
  startScale = 1.02,
  endScale = 1.18
): FocalZoomResult {
  const t = Math.max(0, Math.min(1, progress));
  const scale = startScale + (endScale - startScale) * t;
  const maxShiftPct = ((scale - 1) / (2 * scale)) * 100;
  const desiredX = (0.5 - focalX) * 100 * t;
  const desiredY = (0.5 - focalY) * 100 * t;
  const translateX = Math.max(-maxShiftPct, Math.min(maxShiftPct, desiredX));
  const translateY = Math.max(-maxShiftPct, Math.min(maxShiftPct, desiredY));
  return { scale, translateX, translateY };
}

export function normToPx(norm: number, naturalDim: number): number {
  return Math.max(0, Math.min(naturalDim, norm * naturalDim));
}
