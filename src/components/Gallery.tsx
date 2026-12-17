import type { CSSProperties } from 'react';
import { imageMeta } from '../data/images';
import type { GalleryBlock, Shot } from '../data/projects';
import { Picture } from './Picture';
import { Reveal } from './Reveal';
import { cx } from './cx';

const pad = (n: number) => String(n).padStart(2, '0');
const ratio = (id: string) => {
  const m = imageMeta(id);
  return m.w / m.h;
};
/** Fraccion del ancho de pagina que ocupa cada tipo de fila en escritorio. */
const SPAN = { full: 1, wide: 0.75, narrow: 0.5 } as const;

type Open = (image: string) => void;
type Num = (image: string) => number;

/** Una foto de la galeria: abre el visor en esa misma imagen. El numero es su lugar en el visor. */
export function GalleryShot({
  s,
  n,
  sizes,
  onOpen,
  grow,
  priority = false,
  className,
}: {
  s: Shot;
  n: number;
  sizes: string;
  onOpen: Open;
  grow?: boolean;
  /** Imagen principal de la pagina: carga inmediata y sin revelado. */
  priority?: boolean;
  className?: string;
}) {
  return (
    <figure className={cx('gx__shot', ratio(s.image) > 1 ? 'is-land' : 'is-port', className)} style={grow ? ({ flexGrow: ratio(s.image) } as CSSProperties) : undefined}>
      <button type="button" className="gx__open" onClick={() => onOpen(s.image)} data-cursor="Ampliar">
        <Picture id={s.image} alt={s.alt} art={false} reveal={priority ? 'none' : 'up'} priority={priority} sizes={sizes} />
        <span className="sr-only">{`Ampliar imagen ${pad(n)}`}</span>
      </button>
      <figcaption className="gx__n" aria-hidden="true">
        {pad(n)}
      </figcaption>
    </figure>
  );
}

function Block({ b, onOpen, num }: { b: GalleryBlock; onOpen: Open; num: Num }) {
  if (b.type === 'wide') {
    const ar = ratio(b.image);
    return (
      <div className={cx('gx gx--big', b.bleed ? 'is-bleed' : 'container')}>
        <div className="gx__strip" style={{ '--sum': ar } as CSSProperties}>
          <GalleryShot s={b} n={num(b.image)} onOpen={onOpen} sizes={b.bleed ? '100vw' : '(min-width: 861px) 88vw, 100vw'} />
        </div>
        {b.caption ? (
          <Reveal as="p" kind="fade" className="gx__note">
            {b.caption}
          </Reveal>
        ) : null}
      </div>
    );
  }

  if (b.type === 'row') {
    const sum = b.items.reduce((t, s) => t + ratio(s.image), 0);
    // en celular: dos verticales siguen lado a lado; tres fotos o alguna apaisada se apilan
    const stack = b.items.length > 2 || b.items.some((s) => ratio(s.image) > 1);
    return (
      <div className={cx('container gx gx--row', `gx--span-${b.span}`, `is-${b.align ?? 'left'}`, stack && 'is-stack')}>
        <div className="gx__strip" style={{ '--sum': sum } as CSSProperties}>
          {b.items.map((s) => {
            const vw = Math.round(((ratio(s.image) / sum) * SPAN[b.span]) * 100);
            return (
              <GalleryShot
                key={s.image}
                s={s}
                n={num(s.image)}
                onOpen={onOpen}
                grow
                sizes={`(min-width: 861px) ${Math.max(vw, 20)}vw, ${stack ? 90 : 48}vw`}
              />
            );
          })}
        </div>
        {b.caption ? (
          <Reveal as="p" kind="fade" className="gx__note">
            {b.caption}
          </Reveal>
        ) : null}
      </div>
    );
  }

  const ar = ratio(b.image);
  return (
    <div className={cx('container gx gx--solo', `is-${b.side}`, ar > 1 ? 'is-land' : 'is-port')}>
      <div className="gx__strip" style={{ '--sum': ar } as CSSProperties}>
        <GalleryShot s={b} n={num(b.image)} onOpen={onOpen} sizes={ar > 1 ? '(min-width: 861px) 58vw, 100vw' : '(min-width: 861px) 40vw, 80vw'} />
      </div>
      {b.note ? (
        <Reveal as="p" kind="up" delay={0.15} className="gx__note">
          {b.note}
        </Reveal>
      ) : null}
    </div>
  );
}

/**
 * Galeria editorial: fotos completas en su proporcion. El ritmo sale de alternar
 * fotos grandes, filas de alto parejo y fotos solas desplazadas, segun el orden de los datos.
 */
export function Gallery({ blocks, onOpen, num }: { blocks: GalleryBlock[]; onOpen: Open; num: Num }) {
  return (
    <>
      {blocks.map((b, i) => (
        <Block key={i} b={b} onOpen={onOpen} num={num} />
      ))}
    </>
  );
}
