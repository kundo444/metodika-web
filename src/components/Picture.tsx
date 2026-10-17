import type { CSSProperties, ReactNode } from 'react';
import { assetUrl, hasImage, imageMeta, srcSet } from '../data/images';
import { cx } from './cx';

export type ImageReveal = 'up' | 'down' | 'left' | 'right' | 'center' | 'none';

/**
 * Imagen responsive (AVIF/WebP + srcset), con relacion de aspecto reservada
 * (sin layout shift), revelado por mascara y parallax opcional.
 */
export function Picture({
  id,
  alt,
  sizes = '(min-width: 1024px) 60vw, 100vw',
  priority = false,
  reveal = 'up',
  parallax = 0,
  ratio,
  position,
  className,
  style,
  cursor,
  children,
}: {
  id: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  reveal?: ImageReveal;
  /** Factor de parallax (p. ej. 0.08). Activa una imagen sobredimensionada. */
  parallax?: number;
  /** Relacion de aspecto del contenedor ("16 / 9"). Por defecto, la de la imagen. */
  ratio?: string;
  position?: string;
  className?: string;
  style?: CSSProperties;
  cursor?: string;
  children?: ReactNode;
}) {
  const m = imageMeta(id);
  // Direccion de arte mobile: si existe un recorte vertical ("<id>-p") se usa en pantallas angostas.
  const portrait = hasImage(`${id}-p`);
  const mid = m.widths.find((w) => w >= 1080) ?? m.widths[m.widths.length - 1];
  const st: CSSProperties = {
    '--ar': ratio ?? `${m.w} / ${m.h}`,
    '--img-bg': m.color,
    ...(parallax ? { '--px': parallax } : null),
    ...style,
  };
  return (
    <div
      className={cx('media', parallax ? 'media--px' : '', className)}
      data-rv={reveal === 'none' ? undefined : `img-${reveal}`}
      data-cursor={cursor}
      style={st}
    >
      <div className="media__clip">
        <div className="media__shift" data-parallax={parallax || undefined}>
          <picture>
            {portrait ? <source media="(max-width: 760px)" type="image/avif" srcSet={srcSet(`${id}-p`, 'avif')} sizes="100vw" /> : null}
            {portrait ? <source media="(max-width: 760px)" type="image/webp" srcSet={srcSet(`${id}-p`, 'webp')} sizes="100vw" /> : null}
            <source type="image/avif" srcSet={srcSet(id, 'avif')} sizes={sizes} />
            <source type="image/webp" srcSet={srcSet(id, 'webp')} sizes={sizes} />
            <img
              src={assetUrl(`img/${id}-${mid}.webp`)}
              width={m.w}
              height={m.h}
              alt={alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding={priority ? 'sync' : 'async'}
              fetchPriority={priority ? 'high' : 'auto'}
              style={position ? { objectPosition: position } : undefined}
            />
          </picture>
        </div>
      </div>
      {children}
    </div>
  );
}

/** `sizes` para imagenes a pantalla completa con object-fit: cover (en pantallas altas hace falta mas ancho). */
export const COVER_SIZES = 'max(100vw, 178vh)';
