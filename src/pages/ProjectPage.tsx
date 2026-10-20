import { COVER_SIZES, Picture, type ImageReveal } from '../components/Picture';
import { ProvisionalTag } from '../components/ProvisionalTag';
import { Reveal, SplitLines, Title } from '../components/Reveal';
import { balanceLines } from '../components/titleLines';
import { cx } from '../components/cx';
import { findProject, nextProject, type GalleryBlock, type Project } from '../data/projects';
import { Link } from '../router/Router';
import { projectPath } from '../router/routes';

const CYCLE: ImageReveal[] = ['up', 'left', 'right', 'center', 'down'];

function Block({ b, i }: { b: GalleryBlock; i: number }) {
  const rv = (k: number) => CYCLE[(i + k) % CYCLE.length];
  if (b.type === 'full') {
    return (
      <figure className="g g--full">
        <Picture id={b.image} alt={b.alt} reveal={rv(0)} ratio={b.ratio} parallax={0.05} sizes="100vw" position={b.position} />
        {b.caption ? (
          <figcaption className="container g__cap">
            <Reveal kind="fade">{b.caption}</Reveal>
          </figcaption>
        ) : null}
      </figure>
    );
  }
  if (b.type === 'pair') {
    return (
      <div className={cx('container g g--pair', b.flip && 'is-flip')}>
        <figure className="g__a">
          <Picture id={b.a.image} alt={b.a.alt} reveal={rv(1)} ratio={b.a.ratio} parallax={0.04} sizes="(min-width: 1024px) 56vw, 100vw" />
        </figure>
        <figure className="g__b">
          <Picture id={b.b.image} alt={b.b.alt} reveal={rv(2)} ratio={b.b.ratio} sizes="(min-width: 1024px) 36vw, 100vw" />
          {b.caption ? (
            <figcaption className="g__cap">
              <Reveal kind="up" delay={0.2}>{b.caption}</Reveal>
            </figcaption>
          ) : null}
        </figure>
      </div>
    );
  }
  return (
    <div className={cx('container g g--offset', b.side === 'left' ? 'is-left' : 'is-right')}>
      <figure className="g__img">
        <Picture id={b.image} alt={b.alt} reveal={rv(3)} ratio={b.ratio} parallax={0.05} sizes="(min-width: 1024px) 64vw, 100vw" />
      </figure>
      {b.note ? (
        <Reveal as="p" kind="up" delay={0.15} className="g__note">
          {b.note}
        </Reveal>
      ) : null}
    </div>
  );
}

function Hero({ p }: { p: Project }) {
  const lines = p.titleLines ?? balanceLines(p.title);
  return (
    <section className="phero" data-theme-zone="image" data-section="proyectos" data-exit aria-labelledby="p-title">
      <div className="phero__media">
        <Picture
          id={p.cover.image}
          portraitUntil={860}
          alt={p.cover.alt}
          priority
          reveal="none"
          parallax={0.06}
          sizes={COVER_SIZES}
          position={p.cover.position}
          className="phero__pic"
        />
        <div className="phero__tint" aria-hidden="true" />
      </div>
      <div className="container phero__in">
        <p className="phero__crumb label">
          <Link to="/proyectos" label="Proyectos" className="link-u">
            Proyectos
          </Link>
          <span aria-hidden="true">/</span>
          <span>{p.number}</span>
        </p>
        <h1 id="p-title" className="title title--xl phero__title">
          <SplitLines lines={lines} />
        </h1>
        <p className="phero__cat label">
          <span>{p.category}</span>
          {p.location ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{p.location}</span>
            </>
          ) : null}
        </p>
      </div>
    </section>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const p = findProject(slug);
  if (!p) return null;
  const next = nextProject(slug);
  const facts: [string, string | null][] = [
    ['Categoría', p.category],
    ['Ubicación', p.location],
    ['Año', p.year],
    ['Estado', p.status],
    ...(p.facts ?? []),
  ];
  const hasText = Boolean(p.summary || p.description?.length);
  return (
    <>
      <Hero p={p} />

      <section className="pmeta th-paper" data-theme-zone="light" data-section="proyectos" data-exit="recede" aria-label="Datos del proyecto">
        <div className="container">
          <dl className="pmeta__facts">
            {facts.map(([k, v], i) => (
              <Reveal key={k} className="fact" kind="up" i={i}>
                <span className="fact__rule" data-rv="line" aria-hidden="true" style={{ '--d': `${i * 0.08}s` }} />
                <dt className="label">{k}</dt>
                <dd className={v ? undefined : 'is-tbd'}>{v ?? 'A definir'}</dd>
              </Reveal>
            ))}
          </dl>

          {hasText || p.placeholder ? (
            <div className="pmeta__text">
              <Title as="h2" lines={['Descripción']} size="s" className="pmeta__label" />
              <div className="pmeta__body">
                {p.summary ? (
                  <Reveal as="p" kind="up" className="pmeta__lead">
                    {p.summary}
                  </Reveal>
                ) : null}
                {p.description?.map((t, i) => (
                  <Reveal key={i} as="p" kind="up" delay={0.08 * (i + 1)}>
                    {t}
                  </Reveal>
                ))}
                {p.placeholder ? <ProvisionalTag>Contenido de ejemplo: datos e imágenes provisorios</ProvisionalTag> : null}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="pgal th-paper" data-theme-zone="light" data-section="proyectos" aria-label="Galería">
        {p.gallery.map((b, i) => (
          <Block key={i} b={b} i={i} />
        ))}
      </section>

      {p.compare && p.compare.length ? (
        <section className="pcmp th-gray" data-theme-zone="light" data-section="proyectos" aria-label="Antes y después">
          <div className="container">
            <Title as="h2" lines={['Antes y después']} size="m" className="pcmp__title" />
            <div className="pcmp__list">
              {p.compare.map((c, i) => (
                <div key={c.before.image + c.after.image} className="pcmp__row">
                  {c.label ? (
                    <Reveal as="p" kind="fade" className="label pcmp__label">
                      {c.label}
                    </Reveal>
                  ) : null}
                  <div className="pcmp__pair">
                    <figure className="pcmp__fig">
                      <Picture
                        id={c.before.image}
                        alt={c.before.alt}
                        reveal={i % 2 ? 'right' : 'left'}
                        ratio={c.ratio}
                        position={c.before.position}
                        sizes="(min-width: 1024px) 36vw, 100vw"
                      />
                      <figcaption className="pcmp__cap pcmp__cap--before">Antes</figcaption>
                    </figure>
                    <figure className="pcmp__fig">
                      <Picture
                        id={c.after.image}
                        alt={c.after.alt}
                        reveal="up"
                        ratio={c.ratio}
                        position={c.after.position}
                        sizes="(min-width: 1024px) 36vw, 100vw"
                      />
                      <figcaption className="pcmp__cap pcmp__cap--after">Después</figcaption>
                    </figure>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {p.drawings && p.drawings.length ? (
        <section className="pdraw th-gray" data-theme-zone="light" data-section="proyectos" aria-label="Documentación y planos">
          <div className="container">
            <Title as="h2" lines={['Documentación']} size="m" />
            <div className="pdraw__grid">
              {p.drawings.map((d) => (
                <figure key={d.image} className={d.wide ? 'pdraw__wide' : undefined}>
                  <Picture id={d.image} alt={d.alt} reveal="up" sizes={d.wide ? '(min-width: 1024px) 90vw, 100vw' : '(min-width: 1024px) 44vw, 100vw'} />
                  <figcaption>{d.caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="pnext th-black" data-theme-zone="dark" data-section="proyectos" aria-label="Siguiente proyecto">
        <Link to={projectPath(next.slug)} label={next.title} className="pnext__link" data-cursor="Siguiente">
          <div className="container pnext__in">
            <div className="pnext__txt">
              <Reveal as="p" kind="fade" className="label">
                Siguiente proyecto · {next.number}
              </Reveal>
              <Title as="p" lines={next.titleLines ?? balanceLines(next.title)} size="l" className="pnext__title" />
              <Reveal kind="up" delay={0.2} className="pnext__go">
                <span>Ver proyecto</span>
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
                  <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </Reveal>
            </div>
            <Picture
              id={next.cover.image}
              portraitUntil={860}
              alt=""
              reveal="left"
              ratio="4 / 3"
              parallax={0.05}
              sizes="(min-width: 1024px) 44vw, 100vw"
              position={next.cover.position}
              className="pnext__pic"
            />
          </div>
        </Link>
        <div className="container pnext__back">
          <Link to="/proyectos" label="Proyectos" className="link-u">
            Volver al listado de proyectos
          </Link>
        </div>
      </section>
    </>
  );
}
