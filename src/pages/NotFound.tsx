import { KMark } from '../components/Logo';
import { Reveal, Title } from '../components/Reveal';
import { Link } from '../router/Router';

export function NotFound() {
  return (
    <section className="nf th-terra" data-theme-zone="terracotta" data-section="" aria-labelledby="nf-title">
      <KMark className="nf__k" />
      <div className="container nf__in">
        <Reveal as="p" kind="fade" className="label">
          Error 404
        </Reveal>
        <Title as="h1" lines={['Esta página', 'no existe.']} size="l" className="nf__title" />
        <Reveal as="p" kind="up" delay={0.1} className="nf__lead">
          El enlace puede estar roto o la página haber cambiado de lugar.
        </Reveal>
        <Reveal kind="up" delay={0.18} className="nf__links">
          <Link to="/" label="Inicio" className="btn-line">
            <span>Volver al inicio</span>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
              <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>
          <Link to="/proyectos" label="Proyectos" className="btn-line">
            <span>Ver proyectos</span>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
              <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
