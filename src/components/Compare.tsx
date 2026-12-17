import { useId, useState, type CSSProperties } from 'react';
import { imageMeta } from '../data/images';
import type { ComparePair } from '../data/projects';
import { Picture } from './Picture';

/**
 * Antes / despues. Con `slider` las dos tomas se superponen y una linea las divide:
 * se arrastra en cualquier punto de la foto (mouse o tactil) o se mueve con las flechas,
 * porque el control es un input range nativo. Sin `slider`, las dos fotos van lado a lado
 * con el mismo alto y completas.
 */
export function Compare({ pair, sizes }: { pair: ComparePair; sizes: string }) {
  const [pos, setPos] = useState(50);
  const id = useId();
  const a = imageMeta(pair.before.image);
  const b = imageMeta(pair.after.image);

  if (!pair.slider) {
    return (
      <div className="cmp-pair" style={{ '--sum': a.w / a.h + b.w / b.h } as CSSProperties}>
        {[
          { s: pair.before, m: a, k: 'Antes' },
          { s: pair.after, m: b, k: 'Después' },
        ].map(({ s, m, k }) => (
          <figure key={k} className="cmp-pair__fig" style={{ flexGrow: m.w / m.h } as CSSProperties}>
            <Picture id={s.image} alt={s.alt} art={false} reveal="up" sizes={sizes} />
            <figcaption className="cmp__tag">{k}</figcaption>
          </figure>
        ))}
      </div>
    );
  }

  return (
    <figure className="cmp-slide" style={{ '--pos': `${pos}%`, '--sum': b.w / b.h } as CSSProperties}>
      <div className="cmp-slide__frame">
        <Picture id={pair.after.image} alt={pair.after.alt} art={false} reveal="none" sizes={sizes} className="cmp-slide__after" />
        <div className="cmp-slide__before">
          <Picture id={pair.before.image} alt={pair.before.alt} art={false} reveal="none" sizes={sizes} />
        </div>
        <span className="cmp-slide__line" aria-hidden="true">
          <span className="cmp-slide__knob">
            <svg viewBox="0 0 24 24" width="18" height="18" focusable="false">
              <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" stroke="currentColor" strokeWidth="1.5" fill="none" />
            </svg>
          </span>
        </span>
        <span className="cmp__tag cmp__tag--before" aria-hidden="true">
          Antes
        </span>
        <span className="cmp__tag cmp__tag--after" aria-hidden="true">
          Después
        </span>
        <label className="sr-only" htmlFor={id}>
          {`Comparar antes y después${pair.label ? `: ${pair.label}` : ''}. El antes queda a la izquierda de la línea: hacia la derecha se ve más del antes.`}
        </label>
        <input
          id={id}
          className="cmp-slide__range"
          type="range"
          min={0}
          max={100}
          step={1}
          value={pos}
          aria-valuetext={`${pos}% antes`}
          onChange={(e) => setPos(Number(e.currentTarget.value))}
        />
      </div>
    </figure>
  );
}
