import { KModular } from '../components/Logo';
import { Reveal, Title } from '../components/Reveal';
import { HOME } from '../data/content';
import { SITE } from '../data/site';

/** Momento 03 · Cierre de marca: terracota, K modular y la invitación a escribir. */
export function Contact() {
  const c = HOME.contact;
  return (
    <section id="contacto" className="contact th-terra" data-theme-zone="terracotta" data-section="contacto" aria-label={c.label}>
      <KModular className="contact__mod" />
      <div className="container contact__in">
        <Reveal as="p" kind="fade" className="label">
          <span className="label__n">05</span> {c.label}
        </Reveal>

        <Title as="h2" lines={c.lines} size="l" className="contact__title" />

        <Reveal as="p" kind="up" delay={0.1} className="contact__lead">
          {c.lead}
        </Reveal>

        <Reveal kind="up" delay={0.15} className="contact__mailwrap">
          <a className="contact__mail" href={`mailto:${SITE.email}`} data-cursor="Escribir">
            <span className="contact__mail-t">{SITE.email}</span>
            <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true" focusable="false">
              <path d="M5 19 19 5M8 5h11v11" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </a>
          <span className="contact__rule" data-rv="line" aria-hidden="true" />
        </Reveal>

        <Reveal kind="up" delay={0.2} className="contact__mailwrap contact__mailwrap--wa">
          <a className="contact__mail" href={SITE.whatsapp.url} target="_blank" rel="noopener noreferrer" data-cursor="WhatsApp">
            <span className="contact__mail-t">
              <span className="contact__mail-k">WhatsApp</span> <span className="nowrap">{SITE.whatsapp.display}</span>
              <span className="sr-only"> (se abre en una pestaña nueva)</span>
            </span>
            <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true" focusable="false">
              <path d="M5 19 19 5M8 5h11v11" fill="none" stroke="currentColor" strokeWidth="1.3" />
            </svg>
          </a>
          <span className="contact__rule" data-rv="line" aria-hidden="true" />
        </Reveal>

        <div className="contact__cols">
          <Reveal kind="up" delay={0.05} className="contact__col">
            <h3 className="label">{c.addressLabel}</h3>
            <p>
              <a className="link-u" href={SITE.address.mapsUrl} target="_blank" rel="noopener noreferrer">
                {SITE.address.street}
                <br />
                {SITE.address.city}, {SITE.address.country}
                <span className="sr-only"> (se abre en Google Maps)</span>
              </a>
            </p>
          </Reveal>
          <Reveal kind="up" delay={0.12} className="contact__col">
            <h3 className="label">{c.socialLabel}</h3>
            <ul>
              <li>
                <a className="link-u" href={SITE.social.instagram.url} target="_blank" rel="noopener noreferrer">
                  Instagram {SITE.social.instagram.handle}
                  <span className="sr-only"> (se abre en una pestaña nueva)</span>
                </a>
              </li>
              <li>
                <a className="link-u" href={SITE.social.linkedin.url} target="_blank" rel="noopener noreferrer">
                  LinkedIn
                  <span className="sr-only"> (se abre en una pestaña nueva)</span>
                </a>
              </li>
            </ul>
          </Reveal>
          <Reveal kind="up" delay={0.19} className="contact__col">
            <h3 className="label">Coordenadas</h3>
            <p>{SITE.geo}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
