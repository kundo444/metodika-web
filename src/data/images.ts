import { IMAGE_MANIFEST, type ImageMeta } from './imageManifest';

export const ASSET_BASE: string = typeof __BASE__ !== 'undefined' ? __BASE__ : '/';

export function assetUrl(path: string): string {
  return `${ASSET_BASE}${path.replace(/^\//, '')}`;
}

export function hasImage(id: string): boolean {
  return id in IMAGE_MANIFEST;
}

export function imageMeta(id: string): ImageMeta {
  const m = IMAGE_MANIFEST[id];
  if (!m) throw new Error(`Imagen desconocida: ${id}`);
  return m;
}

export function srcSet(id: string, ext: 'webp' | 'avif'): string {
  return imageMeta(id)
    .widths.map((w) => `${assetUrl(`img/${id}-${w}.${ext}`)} ${w}w`)
    .join(', ');
}

/** URL de una variante concreta (para precarga y fallback). */
export function imageUrl(id: string, width?: number, ext: 'webp' | 'avif' = 'webp'): string {
  const m = imageMeta(id);
  const w = width ?? m.widths[m.widths.length - 1];
  const best = m.widths.find((x) => x >= w) ?? m.widths[m.widths.length - 1];
  return assetUrl(`img/${id}-${best}.${ext}`);
}
