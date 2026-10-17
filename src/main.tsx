import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { initSmoothWheel } from './motion/engine';
import { RouterProvider } from './router/Router';
import { ROUTER_MODE } from './router/routes';
import './styles/index.css';

declare global {
  interface Window {
    __mtk?: boolean;
  }
}

const rootEl = document.getElementById('root')!;
const tree = (
  <RouterProvider>
    <App />
  </RouterProvider>
);

// En modo "history" el HTML viene prerenderizado: se hidrata. En modo hash (vista previa) se renderiza.
if (rootEl.hasChildNodes() && ROUTER_MODE === 'history') hydrateRoot(rootEl, tree);
else createRoot(rootEl).render(tree);

// Señal para el script de cabecera: el JS arrancó, el contenido puede usar estados animados.
window.__mtk = true;

initSmoothWheel();
