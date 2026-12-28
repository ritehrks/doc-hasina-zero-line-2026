import manifestRaw from '../../assets/manifest.json';

export interface NormCircle {
  cx: number;
  cy: number;
  r: number;
  label?: string;
}
export interface NormBox {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}
export interface NormArrow {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  label?: string;
}
export interface PhotoAnnotation {
  type?: string;
  label?: string;
  normCircle?: NormCircle;
  normBox?: NormBox;
  normArrow?: NormArrow;
  color?: string;
}
export interface ManifestPhoto {
  id: string;
  localPath: string;
  sourceTag: string;
  naturalWidth: number;
  naturalHeight: number;
  verified: boolean;
  focalPoint?: { x: number; y: number };
  fitMode?: string;
  annotations?: PhotoAnnotation[];
}
export interface ManifestVideo {
  id: string;
  localPath: string;
  sourceTag: string;
  audioMode: string;
  trimStartSec?: number;
  trimDurationSec?: number;
  fallbackPhotoId?: string;
}
export interface ManifestIllustration {
  id: string;
  localPath: string;
  sourceTag: string;
}

const m = manifestRaw as unknown as {
  photos: ManifestPhoto[];
  videos: ManifestVideo[];
  illustrations: ManifestIllustration[];
};

export const MANIFEST_PHOTOS: Record<string, ManifestPhoto> = Object.fromEntries(
  (m.photos || []).map((p) => [p.id, p])
);
export const MANIFEST_VIDEOS: Record<string, ManifestVideo> = Object.fromEntries(
  (m.videos || []).map((v) => [v.id, v])
);
export const MANIFEST_ILLUSTRATIONS: Record<string, ManifestIllustration> = Object.fromEntries(
  (m.illustrations || []).map((i) => [i.id, i])
);
