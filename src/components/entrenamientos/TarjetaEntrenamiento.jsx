import { Link } from 'react-router-dom';
import { formatearDuracion } from '../../utils/formato';
import Etiqueta from '../ui/Etiqueta';
import Nivel from '../ui/Nivel';

// Tarjeta del listado: título, duración y categoría (lo que entrega la API REST).
// Todo el bloque es un enlace a la ficha; el título es el nombre accesible.
export default function TarjetaEntrenamiento({ entrenamiento }) {
  const { id, titulo, duracionMin, categoria, nivel, resumen } = entrenamiento;
  return (
    <article className="tarjeta group relative flex w-full flex-col gap-3 p-5 transition-shadow focus-within:shadow-md hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <Etiqueta tipo={categoria} />
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-stone-700">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 fill-current text-marca-500">
            <path d="M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm.75 4v3.69l2.53 2.53-1.06 1.06-2.97-2.97V6h1.5Z" />
          </svg>
          <span className="sr-only">Duración:</span>
          {formatearDuracion(duracionMin)}
        </span>
      </div>
      <h3 className="text-xl font-bold">
        <Link
          to={`/entrenamientos/${id}`}
          className="after:absolute after:inset-0 after:rounded-2xl group-hover:text-marca-700"
        >
          {titulo}
        </Link>
      </h3>
      <p className="flex-1 text-sm text-stone-600">{resumen}</p>
      <div className="flex items-center justify-between border-t border-fondo-100 pt-3">
        <Nivel nivel={nivel} />
        <span aria-hidden="true" className="text-sm font-semibold text-marca-600 group-hover:underline">
          Ver detalle →
        </span>
      </div>
    </article>
  );
}
