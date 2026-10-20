import { useEffect, useState } from 'react';
import { HOME } from '../data/content';
import { NAV, SITE } from '../data/site';
import { Link } from '../router/Router';
import { scrollToTop } from '../motion/engine';
import { Logo } from './Logo';

const BUILD_YEAR = new Date().getFullYear();

export function Footer() {
  // El año se recalcula en el cliente para no quedar desactualizado en HTML prerenderizado.
  const [year, setYear] = useState(BUILD_YEAR);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return (
    <footer className="ftr th-black" data-theme-zone="dark" data-section="footer">
      <div className="container ftr__grid">
        <div className="ftr__brand" data-rv="up">
          <Link to="/" aria-label={`${SITE.shortName}, inicio`} className="ftr__logo">
            <Logo variant="on-dark" />
          </Link>
          <p className="ftr__tag">{HOME.hero.eyebrow} en {SITE.address.city}, {SITE.address.country}.</p>
        </div>

        <nav className="ftr__col" aria-label="Pie de página" data-rv="up" style={{ '--d': '.08s' }}>
          <h2 className="label">Navegación</h2>
          <ul>
            <li>
              <Link to="/" className="link-u">Inicio</Link>
            </li>
            {NAV.map((n) => (
              <li key={n.id}>
                <Link to={n.to} className="link-u">{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ftr__col" data-rv="up" style={{ '--d': '.16s' }}>
          <h2 className="label">Redes</h2>
          <ul>
            <li>
              <a className="link-u" href={SITE.social.instagram.url} target="_blank" rel="noopener noreferrer">
                Instagram<span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </li>
            <li>
              <a className="link-u" href={SITE.social.linkedin.url} target="_blank" rel="noopener noreferrer">
                LinkedIn<span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="ftr__col" data-rv="up" style={{ '--d': '.24s' }}>
          <h2 className="label">Contacto</h2>
          <ul>
            <li>
              <a className="link-u" href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </li>
            <li>
              <a className="link-u" href={SITE.whatsapp.url} target="_blank" rel="noopener noreferrer">
                WhatsApp <span className="nowrap">{SITE.whatsapp.display}</span>
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </li>
            <li>
              <a className="link-u" href={SITE.address.mapsUrl} target="_blank" rel="noopener noreferrer">
                {SITE.address.street}, {SITE.address.city}
                <span className="sr-only"> (se abre en Google Maps)</span>
              </a>
            </li>
            <li>{SITE.address.country}</li>
          </ul>
        </div>
      </div>

      <div className="container ftr__base">
        <span className="ftr__rule" data-rv="line" aria-hidden="true" />
        <p>
          © <span suppressHydrationWarning>{year}</span> {SITE.name}. {HOME.footer.rights}
        </p>
        <button type="button" className="ftr__top" onClick={() => scrollToTop()}>
          <span>{HOME.footer.top}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
            <path d="M12 20V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      </div>
    </footer>
  );
}
