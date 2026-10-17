import { Fragment, createElement, type CSSProperties, type ElementType, type ReactNode } from 'react';
import { cx } from './cx';

/**
 * Revelado al entrar en pantalla. El estado oculto SOLO existe si hay JS
 * (html.js) y no se pidio reducir movimiento; sin eso todo es visible.
 */
export type RevealKind = 'up' | 'fade' | 'line' | 'lineY' | 'scale' | 'lines' | 'words' | 'mask';

export function Reveal({
  as = 'div',
  kind = 'up',
  delay = 0,
  i,
  className,
  style,
  children,
  ...rest
}: {
  as?: ElementType;
  kind?: RevealKind;
  delay?: number;
  /** indice para escalonar hijos (suma i * 70ms) */
  i?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  [k: string]: unknown;
}) {
  const st: CSSProperties = { '--d': `${delay + (i ?? 0) * 0.07}s`, ...style };
  return createElement(as, { className: cx('rv', className), 'data-rv': kind, style: st, ...rest }, children);
}

/** Lineas enmascaradas que suben (titulares). `lines` se escribe en caso natural. */
export function SplitLines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((l, i) => (
        <Fragment key={i}>
          <span className="sl">
            <span className="sl__i" style={{ '--i': i }}>
              {l}
            </span>
          </span>
          {i < lines.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  );
}

/** Palabras enmascaradas con escalonado (parrafos largos, sin depender del salto de linea). */
export function SplitWords({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="sw">
            <span className="sw__i" style={{ '--i': i }}>
              {w}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  );
}

/** Titular con lineas enmascaradas. `story` = el movimiento lo gobierna --p del contenedor. */
export function Title({
  as = 'h2',
  lines,
  size = 'l',
  className,
  story = false,
  delay = 0,
}: {
  as?: ElementType;
  lines: readonly string[];
  size?: 'xl' | 'l' | 'm' | 's';
  className?: string;
  story?: boolean;
  delay?: number;
}) {
  const props: Record<string, unknown> = {
    className: cx('title', `title--${size}`, story && 'title--story', className),
    style: { '--d': `${delay}s` },
  };
  if (!story) props['data-rv'] = 'lines';
  return createElement(as, props, <SplitLines lines={lines} />);
}
