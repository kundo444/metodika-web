import { useEffect, useRef, useState } from 'react';
import { Picture, type ImageReveal } from '../components/Picture';
import { ProvisionalTag } from '../components/ProvisionalTag';
import { Reveal, Title } from '../components/Reveal';
import { cx } from '../components/cx';
import { PROJECTS, PROJECT_CATEGORIES } from '../data/projects';
import { initMotion } from '../motion/engine';
import { Link } from '../router/Router';
import { projectPath } from '../router/routes';

const VARIANTS = ['a', 'b', 'c'] as const;
const REVEALS: ImageReveal[] = ['left', 'right', 'up'];
const RATIOS: Record<(typeof VARIANTS)[number], string> = { a: '16 / 10', b: '4 / 3', c: '16 / 9' };
const SIZES: Record<(typeof VARIANTS)[number], string> = {
  a: '(min-width: 1024px) 64vw, 100vw',
  b: '(min-width: 1024px) 52vw, 100vw',
  c: '(min-width: 1024px) 72vw, 100vw',
};

export function ProjectsPage() {
  const [cat, setCat] = useState('Todos');
  const list = PROJECTS.filter((p) => cat === 'Todos' || p.category === cat);
  const ref = useRef<HTMLOListElement>(null);
  const first = useRef(true);

  // Al filtrar se montan filas nuevas: se vuelve a enganchar el movimiento solo en la lista.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    return ref.current ? initMotion(ref.current) : undefined;
  }, [cat]);

  const cats = ['Todos', ...PROJECT_CATEGORIES];

  return (
    <>
      <section className="plhead th-paper" data-theme-zone="light" data-section="proyectos" data-exit="recede" aria-labelledby="pl-title">
        <div className="container">
          <Reveal as="p" kind="fade" className="label">
            <span className="label__n">—</span> Portfolio
          </Reveal>
          <Title as="h1" lines={['Proyectos']} size="xl" className="plhead__title" />
          <div className="plhead__row">
            <Reveal as="p" kind="up" delay={0.15} className="plhead__lead">
              Arquitectura, interiores y obra. Cada proyecto tiene su propia ficha con imágenes, datos y documentación.
            </Reveal>
            <Reveal kind="up" delay={0.25} className="plhead__tools">
              {PROJECTS.some((q) => q.placeholder) ? <ProvisionalTag>Proyectos de ejemplo</ProvisionalTag> : null}
              <div className="filter" role="group" aria-label="Filtrar por categoría">
                {cats.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="filter__btn"
                    aria-pressed={cat === c}
                    onClick={() => setCat(c)}
                  >
                    <span>{c}</span>
                  </button>
                ))}
              </div>
              <p className="plhead__count" aria-live="polite">
                {String(list.length).padStart(2, '0')} / {String(PROJECTS.length).padStart(2, '0')}
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="pl th-paper" data-theme-zone="light" data-section="proyectos" aria-label="Listado de proyectos">
        <ol className="pl__list" ref={ref} key={cat}>
          {list.map((p, i) => {
            const v = VARIANTS[i % VARIANTS.length];
            return (
              <li key={p.slug} className={cx('prow', `prow--${v}`)}>
                <Link to={projectPath(p.slug)} label={p.title} className="prow__link" data-cursor="Ver proyecto">
                  <Picture
                    id={p.cover.image}
                    portraitUntil={860}
                    alt={p.cover.alt}
                    reveal={REVEALS[i % REVEALS.length]}
                    ratio={RATIOS[v]}
                    parallax={0.05}
                    sizes={SIZES[v]}
                    position={p.cover.position}
                    className="prow__pic"
                  />
                  <div className="prow__meta">
                    <Reveal as="span" kind="fade" className="prow__n" delay={0.2}>
                      {p.number}
                    </Reveal>
                    <h2 className="prow__t">
                      <span className="prow__t-i">{p.title}</span>
                    </h2>
                    <Reveal as="p" kind="up" delay={0.25} className="prow__c">
                      <span>{p.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{p.location ?? 'Ubicación a definir'}</span>
                    </Reveal>
                    {p.summary ? (
                      <Reveal as="p" kind="up" delay={0.32} className="prow__s">
                        {p.summary}
                      </Reveal>
                    ) : null}
                    <span className="prow__go" aria-hidden="true">
                      <span>Ver proyecto</span>
                      <svg viewBox="0 0 24 24" width="22" height="22" focusable="false">
                        <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                      </svg>
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="pcta th-black" data-theme-zone="dark" data-section="contacto" aria-label="Contacto">
        <div className="container pcta__in">
          <Title as="h2" lines={['Hablemos de tu', 'próximo proyecto.']} size="m" className="pcta__title" />
          <Reveal kind="up" delay={0.1}>
            <Link to="/#contacto" label="Contacto" className="btn-line" data-cursor="Contacto">
              <span>Ir a contacto</span>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
                <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
