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
  portraitUntil,
  art = true,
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
  /**
   * Ancho maximo (px) hasta el que se usa la version <id>-p con los mismos `sizes` de la imagen.
   * Sirve para dar una foto propia al escritorio sin alterar lo que ya se ve en celular y tablet vertical.
   * Sin este prop, <id>-p se usa hasta 760 px a ancho completo (direccion de arte de la portada).
   */
  portraitUntil?: number;
  /** false = siempre la foto original completa (sin el recorte vertical <id>-p en pantallas angostas). */
  art?: boolean;
  children?: ReactNode;
}) {
  const m = imageMeta(id);
  // Direccion de arte mobile: si existe un recorte vertical ("<id>-p") se usa en pantallas angostas.
  const portrait = art && hasImage(`${id}-p`);
  const pMedia = `(max-width: ${portraitUntil ?? 760}px)`;
  const pSizes = portraitUntil ? sizes : '100vw';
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
            {portrait ? <source media={pMedia} type="image/avif" srcSet={srcSet(`${id}-p`, 'avif')} sizes={pSizes} /> : null}
            {portrait ? <source media={pMedia} type="image/webp" srcSet={srcSet(`${id}-p`, 'webp')} sizes={pSizes} /> : null}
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
