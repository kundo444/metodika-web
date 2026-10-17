import { renderToString } from 'react-dom/server';
import { App } from './App';
import { RouterProvider } from './router/Router';

export function render(url: string): string {
  return renderToString(
    <RouterProvider url={url}>
      <App />
    </RouterProvider>,
  );
}
