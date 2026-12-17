import { useEffect, useRef, useState } from 'react';
import { ProjectIndex } from '../components/ProjectIndex';
import { ProvisionalTag } from '../components/ProvisionalTag';
import { Reveal, Title } from '../components/Reveal';
import { PROJECTS, PROJECT_CATEGORIES } from '../data/projects';
import { initMotion } from '../motion/engine';
import { Link } from '../router/Router';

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
      <section className="plhead th-white" data-theme-zone="light" data-section="proyectos" aria-labelledby="pl-title">
        <div className="container">
          <Reveal as="p" kind="fade" className="label">
            Portfolio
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

      <section className="pl th-white" data-theme-zone="light" data-section="proyectos" aria-label="Listado de proyectos">
        <div className="container">
          <ProjectIndex key={cat} projects={list} heading="h2" listRef={ref} />
        </div>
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
