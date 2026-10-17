import { SITE } from '../data/site';
import { cx } from './cx';

/** Aviso discreto de contenido de ejemplo. Se apaga con SITE.showProvisionalNotices = false. */
export function ProvisionalTag({ children = 'Contenido de ejemplo', className }: { children?: string; className?: string }) {
  if (!SITE.showProvisionalNotices) return null;
  return <span className={cx('prov', className)}>{children}</span>;
}
