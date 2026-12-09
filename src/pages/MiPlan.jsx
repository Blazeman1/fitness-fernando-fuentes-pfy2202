import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { RESUMEN_PLAN } from '../api/graphql';
import { errorDesdeGraphQL } from '../api/errores';
import { usePlan } from '../context/PlanContext';
import { useTitulo } from '../hooks/useTitulo';
import { formatearDuracion, formatearNumero, plural } from '../utils/formato';
import { agruparPorDia, resumirPlan } from '../utils/plan';
import EstadoVacio from '../components/ui/EstadoVacio';
import Etiqueta from '../components/ui/Etiqueta';

function Indicador({ etiqueta, valor, detalle }) {
  return (
    <div className="tarjeta p-4">
      <dt className="rotulo">{etiqueta}</dt>
      <dd className="mt-1">
        <span className="text-2xl font-bold">{valor}</span>
        {detalle && <span className="block text-xs text-stone-500">{detalle}</span>}
      </dd>
    </div>
  );
}

// /mi-plan → el plan semanal guardado en el navegador (Context + localStorage)
// con las calorías de cada entrenamiento pedidas en UNA consulta GraphQL.
export default function MiPlan() {
  useTitulo('Mi plan');
  const { items, alternarCompletado, quitar, reiniciarSemana, vaciar } = usePlan();

  const ids = useMemo(() => [...new Set(items.map((i) => i.entrenamientoId))].sort(), [items]);
  const { data, loading, error, refetch } = useQuery(RESUMEN_PLAN, {
    variables: { ids },
    skip: ids.length === 0, // Sin sesiones no hay nada que consultar
  });

  const calorias = useMemo(
    () => (data ? Object.fromEntries(data.detallesEntrenamientos.map((d) => [d.id, d.caloriasTotales])) : null),
    [data]
  );
  const resumen = resumirPlan(items, calorias);
  const errorCalorias = errorDesdeGraphQL(error);
  const textoCalorias = (valor) => {
    if (valor != null) return `${formatearNumero(valor)} kcal`;
    return loading ? 'Calculando…' : '—';
  };

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Mi plan</h1>
        <EstadoVacio
          titulo="Tu plan está vacío"
          accion={
            <Link to="/" className="btn-primario">
              Explorar entrenamientos
            </Link>
          }
        >
          Abre un entrenamiento y agrégalo a un día de la semana para empezar a seguir tu plan.
        </EstadoVacio>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Mi plan</h1>
          <p className="text-stone-600">Marca cada sesión cuando la completes.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="btn-secundario"
            onClick={reiniciarSemana}
            disabled={resumen.completadas === 0}
          >
            Reiniciar semana
          </button>
          <button type="button" className="btn-texto text-acento-700" onClick={vaciar}>
            Vaciar plan
          </button>
        </div>
      </div>

      <section aria-labelledby="titulo-progreso" className="space-y-4">
        <h2 id="titulo-progreso" className="sr-only">
          Progreso de la semana
        </h2>
        <div className="tarjeta space-y-2 p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-semibold" id="texto-progreso">
              Sesiones completadas: {resumen.completadas} de {resumen.sesiones}
            </p>
            <p className="whitespace-nowrap text-2xl font-bold text-marca-700">{resumen.progreso} %</p>
          </div>
          <div
            role="progressbar"
            aria-labelledby="texto-progreso"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={resumen.progreso}
            className="h-3 overflow-hidden rounded-full bg-fondo-200"
          >
            <div
              className="h-full rounded-full bg-acento-500 transition-[width]"
              style={{ width: `${resumen.progreso}%` }}
            />
          </div>
        </div>
        <dl className="grid gap-3 sm:grid-cols-3" aria-label="Totales de la semana">
          <Indicador etiqueta="Sesiones" valor={resumen.sesiones} detalle={plural(resumen.completadas, 'completada')} />
          <Indicador
            etiqueta="Tiempo"
            valor={formatearDuracion(resumen.minutos)}
            detalle={`${formatearDuracion(resumen.minutosCompletados)} completados`}
          />
          <Indicador
            etiqueta="Calorías"
            valor={textoCalorias(resumen.calorias)}
            detalle={
              resumen.caloriasCompletadas != null && `${formatearNumero(resumen.caloriasCompletadas)} kcal quemadas`
            }
          />
        </dl>
        {errorCalorias && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-acento-50 p-4">
            <p className="text-sm text-acento-700">No pudimos calcular las calorías: {errorCalorias.message}</p>
            <button type="button" className="btn-oscuro" onClick={() => refetch().catch(() => {})}>
              Reintentar
            </button>
          </div>
        )}
      </section>

      <section aria-labelledby="titulo-semana" className="space-y-6">
        <h2 id="titulo-semana" className="text-2xl font-bold">
          Semana
        </h2>
        {agruparPorDia(items).map(({ dia, items: sesiones }) => (
          <section key={dia} aria-labelledby={`dia-${dia}`} className="space-y-3">
            <h3 id={`dia-${dia}`} className="text-lg font-bold text-marca-800">
              {dia}
            </h3>
            <ul className="space-y-2">
              {sesiones.map((sesion) => (
                <li
                  key={sesion.uid}
                  data-testid="sesion"
                  className={`tarjeta flex flex-wrap items-center gap-3 p-4 ${sesion.completado ? 'bg-fondo-50' : ''}`}
                >
                  <input
                    id={`completado-${sesion.uid}`}
                    type="checkbox"
                    checked={sesion.completado}
                    onChange={() => alternarCompletado(sesion.uid)}
                    className="h-5 w-5 accent-marca-600"
                  />
                  <label htmlFor={`completado-${sesion.uid}`} className="min-w-0 flex-1 basis-48 cursor-pointer">
                    <span className={`block font-semibold ${sesion.completado ? 'text-stone-500 line-through' : ''}`}>
                      {sesion.titulo}
                    </span>
                    <span className="text-sm text-stone-500">
                      {formatearDuracion(sesion.duracionMin)}
                      {calorias?.[sesion.entrenamientoId] != null && ` · ${calorias[sesion.entrenamientoId]} kcal`}
                      {sesion.completado && ' · Completado'}
                    </span>
                  </label>
                  <Etiqueta tipo={sesion.categoria} />
                  <Link to={`/entrenamientos/${sesion.entrenamientoId}`} className="btn-texto">
                    Ver<span className="sr-only"> {sesion.titulo}</span>
                  </Link>
                  <button
                    type="button"
                    className="btn-texto text-acento-700"
                    onClick={() => quitar(sesion.uid)}
                    aria-label={`Quitar ${sesion.titulo} del ${dia.toLowerCase()}`}
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>
    </div>
  );
}
