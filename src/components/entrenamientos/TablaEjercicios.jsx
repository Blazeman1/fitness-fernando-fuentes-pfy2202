import { describirEjercicio } from '../../utils/plan';
import { formatearSegundos } from '../../utils/formato';

// Ejercicios de un entrenamiento (datos de la API GraphQL). Es una lista
// ordenada y no una tabla: en el teléfono cada ejercicio se lee como tarjeta.
export default function TablaEjercicios({ ejercicios }) {
  return (
    <ol aria-label="Ejercicios" className="space-y-3">
      {ejercicios.map((ejercicio, i) => (
        <li
          key={ejercicio.id}
          data-testid="ejercicio"
          className="tarjeta flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-5"
        >
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-marca-50 font-bold text-marca-700"
          >
            {i + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{ejercicio.nombre}</p>
            <p className="text-sm text-stone-500">
              {ejercicio.grupoMuscular}
              {ejercicio.indicacion && <> · {ejercicio.indicacion}</>}
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-3 text-sm sm:w-80 sm:shrink-0">
            <div>
              <dt className="text-xs text-stone-500">{ejercicio.repeticiones != null ? 'Repeticiones' : 'Tiempo'}</dt>
              <dd className="font-semibold">{describirEjercicio(ejercicio)}</dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Descanso</dt>
              <dd className="font-semibold">
                {ejercicio.descansoSeg ? formatearSegundos(ejercicio.descansoSeg) : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-stone-500">Calorías</dt>
              <dd className="font-semibold text-acento-600">{ejercicio.calorias} kcal</dd>
            </div>
          </dl>
        </li>
      ))}
    </ol>
  );
}
