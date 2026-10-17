import { Logo } from '../components/Logo';
import { COVER_SIZES, Picture } from '../components/Picture';
import { SplitLines } from '../components/Reveal';
import { HOME } from '../data/content';
import { SITE } from '../data/site';
import { scrollToId } from '../motion/engine';

/**
 * Momento 01 · Presentación. Secuencia de carga 100 % CSS (no depende de JS ni bloquea la interacción):
 * logo → imagen (máscara) → titular → intro → navegación y señal de scroll.
 */
export function Hero() {
  return (
    <section id="inicio" className="hero" data-theme-zone="image" data-section="inicio" data-exit aria-labelledby="hero-title">
      <div className="hero__media">
        <Picture
          id="wood-hero"
          alt={HOME.hero.alt}
          priority
          reveal="none"
          parallax={0.06}
          sizes={COVER_SIZES}
          position="50% 46%"
          className="hero__pic"
        />
        <div className="hero__tint" aria-hidden="true" />
      </div>

      <div className="container hero__in">
        <div className="hero__logo">
          <Logo variant="white" />
        </div>

        <div className="hero__body">
          <p className="hero__eyebrow label">
            <span>{HOME.hero.eyebrow}</span>
            <span aria-hidden="true">·</span>
            <span>{SITE.address.city}</span>
          </p>
          <h1 id="hero-title" className="title title--xl hero__title">
            <SplitLines lines={HOME.hero.lines} />
          </h1>
        </div>

        <div className="hero__aside">
          <p className="hero__intro">{HOME.hero.intro}</p>
          <button type="button" className="hero__cue" onClick={() => scrollToId('presentacion')}>
            <span className="hero__cue-line" aria-hidden="true" />
            <span>{HOME.hero.cue}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
