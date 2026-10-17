import { COVER_SIZES, Picture } from '../components/Picture';
import { ProvisionalTag } from '../components/ProvisionalTag';
import { Reveal, SplitLines, Title } from '../components/Reveal';
import { balanceLines } from '../components/titleLines';
import { cx } from '../components/cx';
import { HOME } from '../data/content';
import { PROJECTS, type Project } from '../data/projects';
import { Link } from '../router/Router';
import { projectPath } from '../router/routes';

/**
 * Momento 02 · Descubrimiento de proyectos.
 * Cada capítulo es una secuencia con pin (sticky nativo, el scroll nunca se intercepta):
 * la imagen se abre a pantalla completa → aparece el nombre → se revela la ubicación →
 * entra la imagen secundaria → pasa al siguiente proyecto.
 */
function Chapter({ p, index }: { p: Project; index: number }) {
  const lines = p.titleLines ?? balanceLines(p.title);
  // titulares largos: se reduce el cuerpo para que ninguna linea invada la imagen
  const fit = Math.min(1, (p.layout === 'frame' ? 8.4 : 12) / Math.max(...lines.map((l) => l.length)));
  const total = String(PROJECTS.length).padStart(2, '0');
  const bleed = p.layout === 'bleed';
  return (
    <article
      className={cx('ch', `ch--${p.layout}`)}
      data-story
      data-theme-zone={bleed ? 'image' : 'light'}
      data-section="proyectos"
      aria-labelledby={`ch-${p.slug}`}
      style={{ '--n': lines.length }}
    >
      <div className="ch__stage">
        <div className="ch__img">
          <Picture
            id={p.cover.image}
            portraitUntil={860}
            alt={p.cover.alt}
            reveal="none"
            parallax={bleed ? 0.05 : 0}
            sizes={bleed ? COVER_SIZES : '(min-width: 1024px) 56vw, 100vw'}
            position={p.cover.position}
            ratio={bleed ? undefined : undefined}
            priority={false}
            className="ch__cover"
          />
          <div className="ch__tint" aria-hidden="true" />
        </div>

        <div className="ch__detail" aria-hidden={false}>
          <Picture
            id={p.detail.image}
            alt={p.detail.alt}
            ratio={p.detail.ratio}
            position={p.detail.position}
            reveal="none"
            sizes={bleed ? '(min-width: 1024px) 28vw, 56vw' : '100vw'}
            className="ch__dpic"
          />
        </div>

        <div className="container ch__in">
          <p className="ch__num">
            <span>{p.number}</span>
            <i aria-hidden="true" />
            <span>{total}</span>
          </p>

          <h3 id={`ch-${p.slug}`} className="title title--l title--story ch__title" style={{ '--fit': fit }}>
            <SplitLines lines={lines} />
          </h3>

          <ul className="ch__meta">
            <li>
              <span className="label">Categoría</span>
              <span>{p.category}</span>
            </li>
            <li>
              <span className="label">Ubicación</span>
              <span>{p.location ?? 'A definir'}</span>
            </li>
          </ul>

          <Link
            to={projectPath(p.slug)}
            label={p.title}
            className="ch__link"
            data-cursor="Ver proyecto"
            aria-describedby={`ch-${p.slug}`}
          >
            <span>Ver proyecto</span>
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
              <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span className="sr-only"> {p.title}</span>
          </Link>
          {p.placeholder ? <ProvisionalTag className="ch__prov" /> : null}
        </div>
      </div>
      <span className="sr-only">{`Proyecto ${index + 1} de ${PROJECTS.length}`}</span>
    </article>
  );
}

export function Featured() {
  const c = HOME.featured;
  return (
    <section id="proyectos" className="featured th-black" data-theme-zone="dark" data-section="proyectos" data-exit="recede" aria-label={c.label}>
      <div className="container featured__head">
        <Reveal as="p" kind="fade" className="label">
          <span className="label__n">02</span> {c.label}
        </Reveal>
        <Title as="h2" lines={[c.title]} size="l" className="featured__title" />
        <Reveal kind="up" delay={0.2} className="featured__lead">
          <p>Una selección de obras y proyectos. Cada capítulo se recorre como una sala de exhibición.</p>
          {PROJECTS.some((p) => p.placeholder) ? <ProvisionalTag>Proyectos de ejemplo</ProvisionalTag> : null}
        </Reveal>
      </div>

      {PROJECTS.map((p, i) => (
        <Chapter key={p.slug} p={p} index={i} />
      ))}

      <div className="container featured__foot">
        <span className="featured__rule" data-rv="line" aria-hidden="true" />
        <Link to="/proyectos" label="Proyectos" className="btn-line" data-cursor="Explorar">
          <span>{c.all}</span>
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
            <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
