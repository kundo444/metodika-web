import { useEffect, useRef } from 'react';
import { NAV, SITE } from '../data/site';
import { Link } from '../router/Router';
import { KMark } from './Logo';

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!open) {
      html.classList.remove('menu-open');
      return;
    }
    html.classList.add('menu-open');
    const root = ref.current!;
    const focusables = () =>
      Array.from(root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter((el) => el.offsetParent !== null || el === document.activeElement);
    const t = window.setTimeout(() => focusables()[0]?.focus(), 80);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      // trampa de foco: incluye el boton del header (cerrar)
      const burger = document.querySelector<HTMLElement>('.hdr__burger');
      const list = [...(burger ? [burger] : []), ...focusables()];
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
      html.classList.remove('menu-open');
    };
  }, [open, onClose]);

  return (
    <div
      id="menu"
      ref={ref}
      className="menu"
      data-open={open ? 'true' : 'false'}
      role="dialog"
      aria-modal="true"
      aria-label="Menú de navegación"
      inert={!open}
    >
      <div className="menu__lattice k-lattice" aria-hidden="true" />
      <div className="menu__inner">
        <ul className="menu__list">
          {[{ id: 'inicio', label: 'Inicio', to: '/' }, ...NAV].map((n, i) => (
            <li key={n.id} style={{ '--i': i }}>
              <Link to={n.to} className="menu__link" onNavigate={onClose} label={n.label}>
                <span className="menu__num">{String(i).padStart(2, '0')}</span>
                <span className="menu__txt">{n.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="menu__foot" style={{ '--i': 6 }}>
          <a href={`mailto:${SITE.email}`} className="link-u">
            {SITE.email}
          </a>
          <a href={SITE.whatsapp.url} target="_blank" rel="noopener noreferrer" className="link-u">
            WhatsApp <span className="nowrap">{SITE.whatsapp.display}</span>
          </a>
          <a href={SITE.social.instagram.url} target="_blank" rel="noopener noreferrer" className="link-u">
            Instagram {SITE.social.instagram.handle}
          </a>
          <a href={SITE.social.linkedin.url} target="_blank" rel="noopener noreferrer" className="link-u">
            LinkedIn
          </a>
        </div>
        <KMark className="menu__k" />
      </div>
    </div>
  );
}
