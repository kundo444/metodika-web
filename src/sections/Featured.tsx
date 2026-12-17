import { ProjectIndex } from '../components/ProjectIndex';
import { ProvisionalTag } from '../components/ProvisionalTag';
import { Reveal, Title } from '../components/Reveal';
import { HOME } from '../data/content';
import { PROJECTS } from '../data/projects';
import { Link } from '../router/Router';

/** Cantidad de proyectos en el home: dos filas del indice. El resto esta en /proyectos. */
const ON_HOME = 4;

/** Momento 02 · Proyectos: una seleccion en el indice editorial, con acceso al listado completo. */
export function Featured() {
  const c = HOME.featured;
  return (
    <section id="proyectos" className="featured th-white" data-theme-zone="light" data-section="proyectos" aria-label={c.label}>
      <div className="container featured__head">
        <Reveal as="p" kind="fade" className="label">
          <span className="label__n">02</span> {c.label}
        </Reveal>
        <Title as="h2" lines={[c.title]} size="l" className="featured__title" />
        {PROJECTS.some((p) => p.placeholder) ? <ProvisionalTag>Proyectos de ejemplo</ProvisionalTag> : null}
      </div>

      <div className="container">
        <ProjectIndex projects={PROJECTS.slice(0, ON_HOME)} />
      </div>

      <div className="container featured__foot">
        <span className="featured__rule" data-rv="line" aria-hidden="true" />
        <Link to="/proyectos" label="Proyectos" className="btn-line" data-cursor="Proyectos">
          <span>{`Ver los ${PROJECTS.length} proyectos`}</span>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
