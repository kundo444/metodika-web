import { useRouter } from '../router/Router';
import { KMark } from './Logo';

/** Cortina de transicion entre paginas (terracota + K). Solo clip-path y opacity. */
export function Curtain() {
  const { phase, label } = useRouter();
  return (
    <div className="curtain" data-phase={phase} aria-hidden="true">
      <div className="curtain__pane" />
      <div className="curtain__content">
        <KMark className="curtain__k" />
        {label ? <p className="curtain__label">{label}</p> : null}
      </div>
    </div>
  );
}
