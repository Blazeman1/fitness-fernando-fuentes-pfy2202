import { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { usePlan } from '../../context/PlanContext';
import { MOCK_ACTIVO, estadoMock } from '../../config';
import Aviso from './Aviso';
import PanelSimulador from './PanelSimulador';

const claseEnlace = ({ isActive }) =>
  `relative inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition-colors sm:px-3.5 ${
    isActive ? 'bg-white text-marca-800' : 'text-marca-50 hover:bg-marca-700'
  }`;

export default function Layout() {
  const { pathname } = useLocation();
  const { items } = usePlan();
  const pendientes = items.filter((i) => !i.completado).length;
  const mainRef = useRef(null);
  const rutaAnterior = useRef(pathname);

  // Al cambiar de página: arriba y foco en el contenido nuevo (accesibilidad).
  useEffect(() => {
    if (rutaAnterior.current !== pathname) {
      window.scrollTo(0, 0);
      mainRef.current?.focus({ preventScroll: true });
    }
    rutaAnterior.current = pathname;
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido"
        className="absolute -left-[999px] top-2 z-50 rounded bg-marca-800 px-4 py-2 text-white focus:left-4"
      >
        Saltar al contenido
      </a>

      <header className="sticky top-0 z-30 bg-marca-800 text-white shadow">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="inline-flex items-center gap-3">
            <svg aria-hidden="true" viewBox="0 0 32 32" className="h-9 w-9 shrink-0">
              <rect width="32" height="32" rx="8" fill="#16144a" />
              <path
                d="M4 17h6l2.5-6 4 12 3-9 2 3H28"
                fill="none"
                stroke="#f9874a"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="leading-tight">
              <strong className="block whitespace-nowrap font-display text-lg sm:text-xl">Pulso</strong>
              <small className="hidden text-marca-100 sm:block">Tu plan de entrenamiento</small>
            </span>
          </Link>
          <nav aria-label="Principal">
            <ul className="flex items-center gap-1">
              <li>
                <NavLink to="/" end className={claseEnlace}>
                  Entrenamientos
                </NavLink>
              </li>
              <li>
                <NavLink to="/mi-plan" className={claseEnlace}>
                  Mi plan
                  {pendientes > 0 && (
                    <>
                      <span
                        aria-hidden="true"
                        className="grid h-5 min-w-5 place-items-center rounded-full bg-acento-500 px-1 text-xs font-bold text-white"
                      >
                        {pendientes}
                      </span>
                      <span className="sr-only">({pendientes} por completar)</span>
                    </>
                  )}
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      {estadoMock.modo === 'memoria' && (
        <p className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-800">
          El Service Worker de la API simulada no está disponible en esta carga (pasa en ventanas privadas y, en
          Firefox, a veces al recargar). La app sigue funcionando con la API simulada en memoria.
        </p>
      )}

      <Aviso />

      <main
        id="contenido"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-6 focus:outline-none sm:pt-8"
      >
        <Outlet />
      </main>

      <footer className="border-t border-fondo-200 px-4 pb-24 pt-6 text-center text-sm text-stone-500 sm:pb-6">
        © {new Date().getFullYear()} Pulso · Proyecto académico PFY2202 · Entrenamientos por API REST y ejercicios y
        calorías por API GraphQL, simuladas con MSW
      </footer>

      {MOCK_ACTIVO && <PanelSimulador />}
    </div>
  );
}
