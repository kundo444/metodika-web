import { useCallback, useMemo, useState, type CSSProperties } from 'react';
import { Compare } from '../components/Compare';
import { Gallery, GalleryShot } from '../components/Gallery';
import { Lightbox } from '../components/Lightbox';
import { Picture } from '../components/Picture';
import { ProvisionalTag } from '../components/ProvisionalTag';
import { Reveal, SplitLines, Title } from '../components/Reveal';
import { balanceLines } from '../components/titleLines';
import { cx } from '../components/cx';
import { heroSizes, imageMeta } from '../data/images';
import { findProject, nextProject, prevProject, projectShots, type Project } from '../data/projects';
import { Link } from '../router/Router';
import { projectPath } from '../router/routes';

const pad = (n: number) => String(n).padStart(2, '0');

/** Enlace al proyecto vecino: portada chica completa, numero y nombre. */
function Neighbour({ p, dir }: { p: Project; dir: 'prev' | 'next' }) {
  const m = imageMeta(p.cover.image);
  return (
    <Link
      to={projectPath(p.slug)}
      label={p.title}
      className={cx('pnav__item', `is-${dir}`)}
      data-cursor={dir === 'prev' ? 'Anterior' : 'Siguiente'}
    >
      <span className="label pnav__dir">{dir === 'prev' ? 'Proyecto anterior' : 'Proyecto siguiente'}</span>
      {/* mismo alto para las dos miniaturas, ancho segun su proporcion: completas y alineadas */}
      <Picture
        id={p.cover.image}
        alt=""
        art={false}
        reveal="up"
        sizes="(min-width: 861px) 240px, 40vw"
        className="pnav__pic"
        style={{ width: `calc(${(m.w / m.h).toFixed(3)} * var(--th))` }}
      />
      <span className="pnav__n" aria-hidden="true">
        {p.number}
      </span>
      <span className="pnav__t">{p.title}</span>
    </Link>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const p = findProject(slug);
  const shots = useMemo(() => (p ? projectShots(p) : []), [p]);
  const [open, setOpen] = useState<number | null>(null);
  const num = useCallback((image: string) => shots.findIndex((s) => s.image === image) + 1, [shots]);
  const openAt = useCallback((image: string) => setOpen(Math.max(0, num(image) - 1)), [num]);
  if (!p) return null;

  const lines = p.titleLines ?? balanceLines(p.title);
  const cover = imageMeta(p.cover.image);
  const land = cover.w >= cover.h;
  // solo los datos confirmados: lo que falta no se muestra
  const facts = (
    [
      ['Categoría', p.category],
      ['Ubicación', p.location],
      ['Año', p.year],
      ['Estado', p.status],
    ] as [string, string | null][]
  ).filter((f): f is [string, string] => Boolean(f[1]));
  const hasText = Boolean(p.summary || p.description?.length);
  const extra = p.facts ?? [];
  const galleryCount = shots.length - 1 - (p.drawings?.length ?? 0);

  return (
    <>
      <section
        className={cx('phx th-white', land ? 'is-land' : 'is-port')}
        data-theme-zone="light"
        data-section="proyectos"
        aria-labelledby="p-title"
      >
        <div className="container phx__grid">
          <div className="phx__head">
            <p className="phx__crumb label">
              <Link to="/proyectos" label="Proyectos" className="link-u">
                Proyectos
              </Link>
              <span aria-hidden="true">/</span>
              <span>{p.number}</span>
            </p>
            <h1 id="p-title" className="title title--xl phx__title" data-rv="lines" style={{ '--n': lines.length } as CSSProperties}>
              <SplitLines lines={lines} />
            </h1>
          </div>
          <dl className="phx__facts">
            {facts.map(([k, v], i) => (
              <Reveal key={k} className="phx__fact" kind="up" i={i} delay={0.1}>
                <dt className="label">{k}</dt>
                <dd>{v}</dd>
              </Reveal>
            ))}
          </dl>
          <div className="phx__media" style={{ '--sum': cover.w / cover.h } as CSSProperties}>
            <GalleryShot s={p.cover} n={1} onOpen={openAt} priority sizes={heroSizes(p.cover.image)} />
          </div>
        </div>
      </section>

      {hasText || extra.length || p.placeholder ? (
        <section className="pinfo th-white" data-theme-zone="light" data-section="proyectos" aria-labelledby="p-info">
          <div className="container pinfo__grid">
            <h2 id="p-info" className="label pinfo__label">
              Sobre el proyecto
            </h2>
            {p.summary ? (
              <Reveal as="p" kind="up" className="pinfo__lead">
                {p.summary}
              </Reveal>
            ) : null}
            <div className="pinfo__body">
              {p.description?.map((t, i) => (
                <Reveal key={i} as="p" kind="up" delay={0.06 * (i + 1)}>
                  {t}
                </Reveal>
              ))}
              {extra.length ? (
                <dl className="pinfo__facts">
                  {extra.map(([k, v]) => (
                    <div key={k}>
                      <dt className="label">{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              {p.placeholder ? <ProvisionalTag>Contenido de ejemplo: datos e imágenes provisorios</ProvisionalTag> : null}
            </div>
          </div>
        </section>
      ) : null}

      <section className="pgx th-white" data-theme-zone="light" data-section="proyectos" aria-labelledby="p-gal">
        <div className="container pgx__head">
          <h2 id="p-gal" className="label">
            Galería
          </h2>
          <p className="label pgx__count">{`${pad(galleryCount)} imágenes`}</p>
        </div>
        <Gallery blocks={p.gallery} onOpen={openAt} num={num} />
      </section>

      {p.compare && p.compare.length ? (
        <section className="pcx th-paper" data-theme-zone="light" data-section="proyectos" aria-label="Antes y después">
          <div className="container">
            <Title as="h2" lines={['Antes y después']} size="m" className="pcx__title" />
            <div className="pcx__list">
              {p.compare.map((c) => (
                <div key={c.before.image + c.after.image} className={cx('pcx__row', c.slider && 'is-slider')}>
                  <div className="pcx__side">
                    {c.label ? (
                      <Reveal as="h3" kind="fade" className="pcx__label">
                        {c.label}
                      </Reveal>
                    ) : null}
                    {c.slider ? (
                      <Reveal as="p" kind="fade" delay={0.1} className="pcx__hint">
                        Deslizá la línea para comparar.
                      </Reveal>
                    ) : null}
                  </div>
                  <Compare pair={c} sizes={c.slider ? '(min-width: 861px) 60vw, 100vw' : '(min-width: 861px) 34vw, 50vw'} />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {p.drawings && p.drawings.length ? (
        <section className="pdoc th-paper" data-theme-zone="light" data-section="proyectos" aria-label="Documentación y planos">
          <div className="container">
            <Title as="h2" lines={['Documentación']} size="m" className="pdoc__title" />
            <div className="pdoc__grid">
              {p.drawings.map((d) => (
                <div key={d.image} className={cx('pdoc__item', d.wide && 'is-wide')}>
                  <div className="gx__strip" style={{ '--sum': imageMeta(d.image).w / imageMeta(d.image).h } as CSSProperties}>
                    <GalleryShot
                      s={d}
                      n={num(d.image)}
                      onOpen={openAt}
                      sizes={d.wide ? '(min-width: 861px) 90vw, 100vw' : '(min-width: 861px) 44vw, 100vw'}
                    />
                  </div>
                  <p className="pdoc__cap">{d.caption}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="pnav th-white" data-theme-zone="light" data-section="proyectos" aria-label="Otros proyectos">
        <div className="container pnav__grid">
          <Neighbour p={prevProject(p.slug)} dir="prev" />
          <Link to="/proyectos" label="Proyectos" className="pnav__back btn-line" data-cursor="Proyectos">
            <span>Todos los proyectos</span>
          </Link>
          <Neighbour p={nextProject(p.slug)} dir="next" />
        </div>
      </section>

      {open !== null ? (
        <Lightbox shots={shots} index={open} title={p.title} onIndex={setOpen} onClose={() => setOpen(null)} />
      ) : null}
    </>
  );
}
