import { Link } from 'react-router-dom';
import { usePlan } from '../../context/PlanContext';

// Aviso flotante al agregar un entrenamiento al plan. role="status": los lectores de
// pantalla lo anuncian sin interrumpir.
export default function Aviso() {
  const { aviso, cerrarAviso } = usePlan();
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4"
    >
      {aviso && (
        <div
          key={aviso.id}
          className="pointer-events-auto flex items-center gap-4 rounded-xl bg-marca-900 px-4 py-3 text-sm text-white shadow-xl"
        >
          <span>{aviso.texto}</span>
          <Link
            to="/mi-plan"
            onClick={cerrarAviso}
            className="whitespace-nowrap font-semibold text-acento-100 underline underline-offset-2"
          >
            Ver mi plan
          </Link>
          <button
            type="button"
            onClick={cerrarAviso}
            aria-label="Cerrar aviso"
            className="text-lg leading-none text-white/70 hover:text-white"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
