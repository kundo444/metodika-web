import { useCallback, useEffect, useRef, useState } from 'react';
import { NAV, SITE } from '../data/site';
import { onScrollFrame, onZoneChange, type ZoneInfo } from '../motion/engine';
import { Link, useRouter } from '../router/Router';
import { Logo } from './Logo';
import { MobileMenu } from './MobileMenu';
import { cx } from './cx';

/** Tema inicial de la cabecera segun la ruta (antes de que el motor mida las zonas). */
function defaultZone(name: string): ZoneInfo {
  if (name === 'projects') return { theme: 'light', section: 'proyectos' };
  if (name === 'notfound') return { theme: 'terracotta', section: '' };
  return { theme: 'image', section: '' };
}

export function Header() {
  const { match, path } = useRouter();
  const [zone, setZone] = useState<ZoneInfo>(() => defaultZone(match.name));
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [deep, setDeep] = useState(false);
  const [open, setOpen] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const isHome = match.name === 'home';

  useEffect(() => onZoneChange(setZone), []);
  useEffect(() => {
    return onScrollFrame((s) => {
      setScrolled(s.y > s.vh * 0.35);
      setDeep(s.y > 120);
      setHidden((h) => {
        if (s.y < 140) return false;
        if (s.dir === 1 && s.dy > 2) return true;
        if (s.dir === -1 && s.dy < -2) return false;
        return h;
      });
    });
  }, []);
  // al cambiar de ruta se cierra el menu y se muestra la cabecera
  useEffect(() => {
    setOpen(false);
    setHidden(false);
    setZone(defaultZone(match.name));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  // Si se agranda la ventana (el menu mobile deja de existir) se cierra y se libera el scroll.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 901px)');
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    burger.current?.focus();
  }, []);

  const activeId = (id: string) => {
    if (id === 'proyectos') return match.name === 'projects' || match.name === 'project' || (isHome && zone.section === 'proyectos');
    return isHome && zone.section === id;
  };

  const logoHidden = isHome && !scrolled && !open;

  return (
    <>
      <header
        className={cx('hdr', open && 'hdr--open')}
        data-theme={open ? 'terracotta' : zone.theme}
        data-hidden={hidden && !open ? 'true' : 'false'}
        data-bg={deep && !open && zone.theme !== 'image' ? 'true' : 'false'}
        data-logo={logoHidden ? 'off' : 'on'}
      >
        <div className="hdr__bar">
          <Link to="/" className="hdr__logo" aria-label={`${SITE.shortName}, inicio`} tabIndex={logoHidden ? -1 : undefined}>
            <Logo compact variant="auto" />
          </Link>

          <nav className="hdr__nav" aria-label="Principal">
            <ul>
              {NAV.map((n) => (
                <li key={n.id}>
                  <Link
                    to={n.to}
                    label={n.id === 'proyectos' ? 'Proyectos' : n.label}
                    className="hdr__link"
                    aria-current={activeId(n.id) ? 'true' : undefined}
                  >
                    <span>{n.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <button
            ref={burger}
            type="button"
            className="hdr__burger"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => (open ? close() : setOpen(true))}
          >
            <span className="hdr__burger-lines" aria-hidden="true">
              <i />
              <i />
            </span>
            <span className="hdr__burger-label" aria-hidden="true">
              {open ? 'Cerrar' : 'Menú'}
            </span>
          </button>
        </div>
      </header>
      <MobileMenu open={open} onClose={close} />
    </>
  );
}
