// El import convierte este archivo en módulo: así `declare module 'react'` amplía los tipos de React
// en lugar de reemplazarlos.
import 'react';

declare global {
  const __ROUTER_MODE__: 'history' | 'hash';
  const __BASE__: string;
  const __SITE_URL__: string;
}

declare module 'react' {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
