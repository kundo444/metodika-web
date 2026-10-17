import { KMark } from '../components/Logo';
import { Reveal, SplitWords } from '../components/Reveal';
import { HOME } from '../data/content';

export function Intro() {
  const c = HOME.intro;
  return (
    <section id="presentacion" className="intro th-paper" data-theme-zone="light" data-section="inicio" data-exit="recede" aria-label={c.label}>
      <div className="container intro__grid">
        <Reveal as="p" kind="fade" className="label intro__label">
          <span className="label__n">01</span> {c.label}
        </Reveal>
        <Reveal as="p" kind="words" className="intro__statement">
          <SplitWords text={c.statement} />
        </Reveal>
        <Reveal kind="fade" delay={0.2} className="intro__k" aria-hidden="true">
          <KMark />
        </Reveal>
        <dl className="intro__facts">
          {c.facts.map((f, i) => (
            <Reveal key={f.k} className="fact" kind="up" i={i} delay={0.1}>
              <span className="fact__rule" data-rv="line" aria-hidden="true" style={{ '--d': `${0.1 + i * 0.1}s` }} />
              <dt className="label">{f.k}</dt>
              <dd>{f.v}</dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
