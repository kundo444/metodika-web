import type { CSSProperties, Ref } from 'react';
import { imageMeta } from '../data/images';
import { PROJECTS, type Project } from '../data/projects';
import { Link } from '../router/Router';
import { projectPath } from '../router/routes';
import { Picture } from './Picture';
import { ProvisionalTag } from './ProvisionalTag';
import { Reveal } from './Reveal';
import { cx } from './cx';

/**
 * Indice editorial de proyectos. Van de a pares: una portada grande y una chica, desplazada
 * hacia abajo, que cambian de lado en cada fila. El ancho de cada portada depende de su
 * orientacion (una vertical ocupa menos columnas), asi ninguna se recorta.
 * Mismo componente en el home (seleccion) y en /proyectos (todos, con filtro).
 */
export function ProjectIndex({
  projects,
  heading = 'h3',
  listRef,
}: {
  projects: Project[];
  heading?: 'h2' | 'h3';
  listRef?: Ref<HTMLOListElement>;
}) {
  const total = String(PROJECTS.length).padStart(2, '0');
  const H = heading;
  return (
    <ol className="pidx" ref={listRef}>
      {projects.map((p, i) => {
        const m = imageMeta(p.cover.image);
        const land = m.w >= m.h;
        const row = Math.floor(i / 2);
        const lead = i % 2 === 0;
        const alone = lead && i === projects.length - 1;
        // columnas de 12: la grande 7 (apaisada) o 5 (vertical); la chica 4 o 3
        const span = alone ? (land ? 8 : 5) : lead ? (land ? 7 : 5) : land ? 4 : 3;
        const flip = row % 2 === 1;
        const start = alone ? (flip ? 1 : 13 - span) : lead === !flip ? 1 : 13 - span;
        return (
          <li
            key={p.slug}
            className={cx('pidx__item', lead ? 'is-lead' : 'is-side', alone && 'is-alone', land ? 'is-land' : 'is-port', start > 1 && 'is-right')}
            style={{ '--c': `${start} / span ${span}`, '--r': row + 1 } as CSSProperties}
          >
            <Link to={projectPath(p.slug)} label={p.title} className="pidx__link" data-cursor="Ver proyecto">
              <Picture
                id={p.cover.image}
                alt={p.cover.alt}
                art={false}
                reveal="up"
                sizes={`(min-width: 861px) ${Math.round((span / 12) * 100)}vw, 92vw`}
                className="pidx__pic"
              />
              <div className="pidx__meta">
                <p className="pidx__n" aria-hidden="true">
                  <span>{p.number}</span>
                  <i />
                  <span>{total}</span>
                </p>
                <H className="pidx__t">
                  <span className="pidx__t-i">{p.title}</span>
                </H>
                <p className="pidx__c">
                  <span>{p.category}</span>
                  {p.location ? (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span>{p.location}</span>
                    </>
                  ) : null}
                </p>
              </div>
            </Link>
            {p.placeholder ? <ProvisionalTag className="pidx__prov" /> : null}
          </li>
        );
      })}
      {projects.length === 0 ? (
        <li className="pidx__empty">
          <Reveal as="p" kind="fade">
            No hay proyectos en esta categoría.
          </Reveal>
        </li>
      ) : null}
    </ol>
  );
}
