import { ProvisionalTag } from '../components/ProvisionalTag';
import { Reveal, Title } from '../components/Reveal';
import { HOME } from '../data/content';

export function Services() {
  const c = HOME.services;
  return (
    <section id="servicios" className="services th-black" data-theme-zone="dark" data-section="servicios" data-exit="recede" aria-label={c.label}>
      <div className="container">
        <header className="services__head">
          <Reveal as="p" kind="fade" className="label">
            <span className="label__n">04</span> {c.label}
          </Reveal>
          <Title as="h2" lines={[c.title]} size="l" className="services__title" />
          <Reveal kind="up" delay={0.15} className="services__note">
            <ProvisionalTag>Categorías provisorias</ProvisionalTag>
            <span>{c.note}</span>
          </Reveal>
        </header>

        <ul className="svc-list">
          {c.items.map((s, i) => (
            <li key={s.n} className="svc">
              <span className="svc__rule" data-rv="line" aria-hidden="true" style={{ '--d': `${i * 0.08}s` }} />
              <Reveal kind="up" delay={i * 0.06} className="svc__row">
                <span className="svc__n">{s.n}</span>
                <h3 className="svc__t">
                  <span>{s.t}</span>
                </h3>
                <p className="svc__d">{s.d}</p>
                <svg className="svc__k" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
                  <path d="M5 19 19 5M8 5h11v11" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </Reveal>
            </li>
          ))}
          <li className="svc svc--end" aria-hidden="true">
            <span className="svc__rule" data-rv="line" style={{ '--d': '.3s' }} />
          </li>
        </ul>
      </div>
    </section>
  );
}
