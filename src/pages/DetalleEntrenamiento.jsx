import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { DETALLE_ENTRENAMIENTO } from '../api/graphql';
import { errorDesdeGraphQL } from '../api/errores';
import { useEntrenamiento } from '../hooks/useEntrenamientos';
import { useTitulo } from '../hooks/useTitulo';
import { formatearDuracion, plural } from '../utils/formato';
import AgregarAlPlan from '../components/entrenamientos/AgregarAlPlan';
import TablaEjercicios from '../components/entrenamientos/TablaEjercicios';
import { EsqueletoFicha, EsqueletoLista } from '../components/ui/Esqueletos';
import EstadoError from '../components/ui/EstadoError';
import Etiqueta from '../components/ui/Etiqueta';
import Nivel from '../components/ui/Nivel';

function Dato({ etiqueta, children }) {
  return (
    <div className="tarjeta p-4">
      <dt className="rotulo">{etiqueta}</dt>
      <dd className="mt-1 text-2xl font-bold">{children}</dd>
    </div>
  );
}

// /entrenamientos/:id → ficha (API REST) + ejercicios y calorías (API GraphQL).
// Las dos peticiones salen EN PARALELO: no hace falta esperar la ficha para
// pedir el detalle.
export default function DetalleEntrenamiento() {
  const { id } = useParams();
  const ficha = useEntrenamiento(id); //                                     GET  /api/entrenamientos/:id
  const detalle = useQuery(DETALLE_ENTRENAMIENTO, { variables: { id } }); // POST /graphql
  const entrenamiento = ficha.datos;
  useTitulo(entrenamiento?.titulo ?? 'Entrenamiento');

  if (ficha.cargando) return <EsqueletoFicha />;
  if (ficha.error) return <EstadoError error={ficha.error} onReintentar={ficha.reintentar} />;

  const datos = detalle.data?.detalleEntrenamiento;
  const errorDetalle = errorDesdeGraphQL(detalle.error);

  return (
    <article className="space-y-8">
      <nav aria-label="Ruta de navegación" className="text-sm text-stone-500">
        <Link to="/" className="enlace">
          Entrenamientos
        </Link>{' '}
        <span aria-hidden="true">/</span> {entrenamiento.titulo}
      </nav>

      <header className="space-y-4 rounded-3xl bg-marca-800 px-6 py-8 text-white sm:px-10">
        <div className="flex flex-wrap items-center gap-3">
          <Etiqueta tipo={entrenamiento.categoria} />
          <span className="rounded-full bg-white/90 px-2.5 py-0.5">
            <Nivel nivel={entrenamiento.nivel} />
          </span>
        </div>
        <h1 className="text-4xl font-bold leading-tight">{entrenamiento.titulo}</h1>
        <p className="max-w-3xl text-marca-50 sm:text-lg">{entrenamiento.descripcion}</p>
        <p className="text-sm text-marca-100">
          Objetivo: <strong className="text-white">{entrenamiento.objetivo}</strong>
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <section aria-labelledby="titulo-ejercicios" className="space-y-4">
          <h2 id="titulo-ejercicios" className="text-2xl font-bold">
            Ejercicios
          </h2>
          {detalle.loading && <EsqueletoLista cantidad={4} etiqueta="Cargando ejercicios" />}
          {errorDetalle && (
            <EstadoError compacto error={errorDetalle} onReintentar={() => detalle.refetch().catch(() => {})} />
          )}
          {datos && <TablaEjercicios ejercicios={datos.ejercicios} />}
        </section>

        <aside className="space-y-4">
          <dl className="grid grid-cols-2 gap-3" aria-label="Resumen del entrenamiento">
            <Dato etiqueta="Duración">{formatearDuracion(entrenamiento.duracionMin)}</Dato>
            <Dato etiqueta="Calorías">{datos ? `${datos.caloriasTotales} kcal` : '—'}</Dato>
            <Dato etiqueta="Ejercicios">{datos ? datos.totalEjercicios : '—'}</Dato>
            <Dato etiqueta="Series">{datos ? datos.totalSeries : '—'}</Dato>
          </dl>
          {datos && (
            <section className="tarjeta p-5" aria-labelledby="titulo-equipamiento">
              <h2 id="titulo-equipamiento" className="text-lg font-bold">
                Equipamiento
              </h2>
              {datos.equipamiento.length ? (
                <ul className="mt-2 list-inside list-disc text-stone-700">
                  {datos.equipamiento.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-stone-600">No necesitas equipamiento.</p>
              )}
              <p className="mt-3 text-xs text-stone-500">
                {plural(datos.totalEjercicios, 'ejercicio')} · calorías estimadas para una persona de 70 kg
              </p>
            </section>
          )}
          <AgregarAlPlan entrenamiento={entrenamiento} />
        </aside>
      </div>
    </article>
  );
}
