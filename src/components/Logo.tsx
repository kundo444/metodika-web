import { LOGO_MARKUP, LOGO_VIEWBOX } from '../brand/logoMarkup';
import { LOGO_COMPACT_MARKUP, LOGO_COMPACT_VIEWBOX } from '../brand/logoCompact';
import { K_PATH, K_VIEWBOX } from '../brand/kMark';
import { MODULAR_PATHS, MODULAR_VIEWBOX } from '../brand/modular';
import { cx } from './cx';

/**
 * Logotipo METODIKA (trazados originales del Brand Book, sin deformar).
 * Variantes cromaticas oficiales:
 *  - primary:        negro + terracota (sobre gris o blanco)
 *  - on-dark:        gris + terracota (sobre negro)
 *  - on-terracotta:  gris (sobre terracota)
 *  - white:          blanco calado (sobre fotografia)
 *  - auto:           toma los colores del contexto (variables --lg-*)
 * `compact` usa la version sin epigrafe ni bajada (el manual la preve para tamaños chicos).
 */
export type LogoVariant = 'primary' | 'on-dark' | 'on-terracotta' | 'white' | 'auto';

export function Logo({
  variant = 'auto',
  compact = false,
  className,
  label = 'METODIKA, Proyecto Arquitectos',
}: {
  variant?: LogoVariant;
  compact?: boolean;
  className?: string;
  label?: string;
}) {
  return (
    <svg
      className={cx('logo', `logo--${variant}`, compact && 'logo--compact', className)}
      viewBox={compact ? LOGO_COMPACT_VIEWBOX : LOGO_VIEWBOX}
      role="img"
      aria-label={label}
      focusable="false"
      dangerouslySetInnerHTML={{ __html: compact ? LOGO_COMPACT_MARKUP : LOGO_MARKUP }}
    />
  );
}

/** Isotipo K (relleno con currentColor). */
export function KMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      className={cx('kmark', className)}
      viewBox={K_VIEWBOX}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <path fill="currentColor" d={K_PATH} />
    </svg>
  );
}

/** Composicion modular derivada de la K (portada del brand book). Usa currentColor. */
export function KModular({ className }: { className?: string }) {
  return (
    <svg className={cx('kmodular', className)} viewBox={MODULAR_VIEWBOX} aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      {MODULAR_PATHS.map((d, i) => (
        <path key={i} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}
