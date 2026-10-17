import { Picture } from '../components/Picture';
import { ProvisionalTag } from '../components/ProvisionalTag';
import { Reveal, Title } from '../components/Reveal';
import { HOME } from '../data/content';

export function Studio() {
  const c = HOME.studio;
  return (
    <section id="estudio" className="studio th-gray" data-theme-zone="light" data-section="estudio" data-exit="recede" aria-label={c.label}>
      <div className="container">
        <header className="studio__head">
          <Reveal as="p" kind="fade" className="label">
            <span className="label__n">03</span> {c.label}
          </Reveal>
          <Title as="h2" lines={[c.title]} size="l" className="studio__title" />
        </header>

        <div className="studio__grid">
          <figure className="studio__fig">
            <Picture
              id="estudio-desk"
              alt={c.imageAlt}
              reveal="left"
              parallax={0.07}
              ratio="4 / 5"
              position="46% 50%"
              sizes="(min-width: 1024px) 46vw, 100vw"
            />
            <figcaption className="studio__cap">
              <ProvisionalTag>Imagen de ejemplo</ProvisionalTag>
              <span>{c.imageNote}</span>
            </figcaption>
          </figure>

          <div className="studio__text">
            <Reveal as="p" kind="up" className="studio__lead">
              {c.lead}
            </Reveal>
            <Reveal kind="up" delay={0.1} className="studio__approach">
              <h3 className="label">{c.approachLabel}</h3>
              <p>{c.approach}</p>
            </Reveal>
          </div>
        </div>

        <ol className="principles">
          {c.principles.map((p, i) => (
            <li key={p.n} className="principle">
              <span className="principle__rule" data-rv="line" aria-hidden="true" style={{ '--d': `${i * 0.12}s` }} />
              <Reveal kind="up" delay={i * 0.1}>
                <span className="principle__n">{p.n}</span>
                <h3 className="principle__t">{p.t}</h3>
                <p className="principle__d">{p.d}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
