import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useEntrenamientos } from '../hooks/useEntrenamientos';
import { useTitulo } from '../hooks/useTitulo';
import TarjetaEntrenamiento from '../components/entrenamientos/TarjetaEntrenamiento';
import { EsqueletoTarjetas } from '../components/ui/Esqueletos';
import EstadoError from '../components/ui/EstadoError';
import EstadoVacio from '../components/ui/EstadoVacio';
import Segmentado from '../components/ui/Segmentado';

const ORDEN_NIVEL = { Principiante: 1, Intermedio: 2, Avanzado: 3 };
const ORDENES = {
  sugeridos: { texto: 'Sugeridos', comparar: () => 0 },
  'duracion-asc': { texto: 'Más cortos', comparar: (a, b) => a.duracionMin - b.duracionMin },
  'duracion-desc': { texto: 'Más largos', comparar: (a, b) => b.duracionMin - a.duracionMin },
  nivel: { texto: 'Menor dificultad', comparar: (a, b) => ORDEN_NIVEL[a.nivel] - ORDEN_NIVEL[b.nivel] },
  titulo: { texto: 'Título (A-Z)', comparar: (a, b) => a.titulo.localeCompare(b.titulo, 'es') },
};

// Normaliza para buscar sin importar tildes ni mayúsculas ("pierna" encuentra "Piernas").
const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export default function Inicio() {
  useTitulo('Entrenamientos');
  const { datos: entrenamientos, error, cargando, reintentar } = useEntrenamientos();

  // Filtros "compartibles" en la URL (?categoria=Cardio&nivel=Principiante):
  // se pueden guardar en favoritos y sobreviven al botón Atrás.
  const [params, setParams] = useSearchParams();
  const categoria = params.get('categoria') ?? 'todas';
  const nivel = params.get('nivel') ?? 'todos';
  // El texto y el orden viven en el estado del componente (useState).
  const [texto, setTexto] = useState('');
  const [orden, setOrden] = useState('sugeridos');

  // React Router 7 aplica cada cambio de URL dentro de startTransition: el
  // componente recibe los parámetros nuevos un instante después. Si el usuario
  // cambia dos filtros seguidos antes de ese render, el segundo cambio partiría
  // de los parámetros VIEJOS y desharía el primero. Por eso se guarda aquí el
  // último valor pedido hasta que el render lo confirme.
  const pendientes = useRef(null);
  useEffect(() => {
    pendientes.current = null;
  }, [params]);

  const cambiarParam = (clave, valor, porDefecto) => {
    const nuevos = new URLSearchParams(pendientes.current ?? params);
    if (valor === porDefecto) nuevos.delete(clave);
    else nuevos.set(clave, valor);
    pendientes.current = nuevos;
    setParams(nuevos, { replace: true });
  };

  // Las categorías salen de los datos: si el backend agrega una, aparece sola.
  const categorias = useMemo(
    () => [...new Set((entrenamientos ?? []).map((e) => e.categoria))].sort((a, b) => a.localeCompare(b, 'es')),
    [entrenamientos]
  );

  // Filtrar y ordenar en el cliente: instantáneo y sin nuevas peticiones.
  const visibles = useMemo(() => {
    if (!entrenamientos) return [];
    const busqueda = normalizar(texto.trim());
    return entrenamientos
      .filter((e) => categoria === 'todas' || e.categoria === categoria)
      .filter((e) => nivel === 'todos' || e.nivel === nivel)
      .filter((e) => !busqueda || normalizar(`${e.titulo} ${e.resumen} ${e.categoria}`).includes(busqueda))
      .slice()
      .sort(ORDENES[orden].comparar);
  }, [entrenamientos, texto, categoria, nivel, orden]);

  const limpiar = () => {
    setTexto('');
    pendientes.current = new URLSearchParams();
    setParams({}, { replace: true });
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl bg-marca-800 px-6 py-10 text-white sm:px-10 sm:py-14">
        <svg
          aria-hidden="true"
          viewBox="0 0 400 200"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-30"
        >
          <path
            d="M0 120 H120 L140 80 L165 160 L190 40 L215 140 L235 110 H400"
            fill="none"
            stroke="#f9874a"
            strokeWidth="6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
        <div className="relative max-w-2xl space-y-4">
          <p className="rotulo text-marca-100">Tu semana de entrenamiento</p>
          <h1 className="text-4xl font-bold leading-tight sm:text-5xl">¿Qué entrenamos hoy?</h1>
          <p className="text-marca-50 sm:text-lg">
            Elige un entrenamiento, revisa sus ejercicios, repeticiones y calorías, y súmalo a tu plan semanal.
          </p>
          <label htmlFor="buscar" className="sr-only">
            Buscar entrenamiento
          </label>
          <input
            id="buscar"
            type="search"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Buscar (ej.: piernas, yoga, intervalos)"
            className="campo max-w-xl border-transparent py-3 text-stone-900"
            autoComplete="off"
          />
        </div>
      </section>

      <section aria-labelledby="titulo-entrenamientos" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="titulo-entrenamientos" className="text-3xl font-bold">
            Entrenamientos
          </h2>
          {entrenamientos && (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-stone-700">
                <label htmlFor="nivel">Nivel</label>
                <select
                  id="nivel"
                  value={nivel}
                  onChange={(e) => cambiarParam('nivel', e.target.value, 'todos')}
                  className="campo w-auto py-1.5"
                >
                  <option value="todos">Todos</option>
                  {Object.keys(ORDEN_NIVEL).map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2 text-sm text-stone-700">
                <label htmlFor="orden">Orden</label>
                <select
                  id="orden"
                  value={orden}
                  onChange={(e) => setOrden(e.target.value)}
                  className="campo w-auto py-1.5"
                >
                  {Object.entries(ORDENES).map(([valor, { texto: t }]) => (
                    <option key={valor} value={valor}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>

        {entrenamientos && (
          <Segmentado
            etiqueta="Filtrar por categoría"
            valor={categoria}
            onCambiar={(v) => cambiarParam('categoria', v, 'todas')}
            opciones={[{ valor: 'todas', texto: 'Todas' }, ...categorias.map((c) => ({ valor: c, texto: c }))]}
          />
        )}

        {cargando && <EsqueletoTarjetas />}
        {error && <EstadoError error={error} onReintentar={reintentar} />}
        {entrenamientos && (
          <>
            <p className="text-sm text-stone-500" aria-live="polite">
              {visibles.length === entrenamientos.length
                ? `${entrenamientos.length} entrenamientos`
                : `${visibles.length} de ${entrenamientos.length} entrenamientos`}
            </p>
            {visibles.length > 0 ? (
              <ul aria-label="Lista de entrenamientos" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visibles.map((e) => (
                  <li key={e.id} className="flex">
                    <TarjetaEntrenamiento entrenamiento={e} />
                  </li>
                ))}
              </ul>
            ) : (
              <EstadoVacio
                titulo="Ningún entrenamiento coincide"
                accion={
                  <button type="button" className="btn-oscuro" onClick={limpiar}>
                    Limpiar filtros
                  </button>
                }
              >
                Prueba con otra palabra o quita alguno de los filtros.
              </EstadoVacio>
            )}
          </>
        )}
      </section>
    </div>
  );
}
