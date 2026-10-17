import { useEffect, useRef } from 'react';
import { Cursor } from './components/Cursor';
import { Curtain } from './components/Curtain';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { initMotion } from './motion/engine';
import { Home } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { ProjectPage } from './pages/ProjectPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { useRouter } from './router/Router';
import { ROUTER_MODE } from './router/routes';
import { applyMeta, metaFor } from './seo';

/** Engancha el motor de movimiento a cada pagina (y lo limpia al salir). */
function MotionBoot() {
  const { path, phase, match } = useRouter();
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const first = useRef(true);

  useEffect(() => {
    // Metadatos de la pagina (titulo, descripcion, canonical)
    applyMeta(metaFor(match), ROUTER_MODE === 'hash');

    // Con la cortina cubriendo se espera un instante: la pagina "se revela" junto con ella.
    const delay = phaseRef.current === 'out' ? 260 : 0;
    let dispose = () => {};
    const t = window.setTimeout(() => {
      dispose = initMotion(document);
    }, delay);

    // Foco al contenido principal tras navegar (accesibilidad), sin mover el scroll.
    if (!first.current) document.getElementById('main')?.focus({ preventScroll: true });
    first.current = false;

    return () => {
      window.clearTimeout(t);
      dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  return null;
}

function Page() {
  const { match } = useRouter();
  switch (match.name) {
    case 'home':
      return <Home />;
    case 'projects':
      return <ProjectsPage />;
    case 'project':
      return <ProjectPage key={match.params.slug} slug={match.params.slug} />;
    default:
      return <NotFound />;
  }
}

export function App() {
  const { match } = useRouter();
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
      >
        Saltar al contenido
      </a>
      <Header />
      <main id="main" tabIndex={-1} data-page={match.name}>
        <Page />
      </main>
      <Footer />
      <Curtain />
      <Cursor />
      <MotionBoot />
    </>
  );
}
