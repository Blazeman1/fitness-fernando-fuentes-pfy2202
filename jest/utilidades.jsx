// Utilidades compartidas por las pruebas de React Testing Library.
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ApolloProvider } from '@apollo/client/react';
import { crearClienteGraphQL } from '../src/api/graphql';
import { CLAVE_PLAN, PlanProvider } from '../src/context/PlanContext';
import { RutasApp } from '../src/App';

/**
 * Monta la aplicación completa en una ruta, como la ve el usuario:
 * Apollo (contra MSW) + contexto del plan + MemoryRouter + todas las rutas.
 * Devuelve las consultas de RTL y `user` (userEvent) para interactuar.
 */
export function renderizarApp(ruta = '/') {
  const user = userEvent.setup();
  const resultado = render(
    <ApolloProvider client={crearClienteGraphQL()}>
      <PlanProvider>
        <MemoryRouter initialEntries={[ruta]}>
          <RutasApp />
        </MemoryRouter>
      </PlanProvider>
    </ApolloProvider>
  );
  return { user, ...resultado };
}

/** Monta un componente suelto que usa Link/NavLink (necesitan un router). */
export function renderizarConRouter(ui, { ruta = '/' } = {}) {
  const user = userEvent.setup();
  return { user, ...render(<MemoryRouter initialEntries={[ruta]}>{ui}</MemoryRouter>) };
}

/** Crea una sesión del plan con la forma que guarda PlanContext. */
export const sesion = ({ entrenamientoId, dia = 'Lunes', completado = false, ...resto }) => ({
  uid: `${entrenamientoId}@${dia}`,
  entrenamientoId,
  titulo: entrenamientoId,
  duracionMin: 30,
  categoria: 'Cardio',
  dia,
  completado,
  ...resto,
});

/** Deja un plan guardado en localStorage, como si el usuario ya lo hubiera armado. */
export function guardarPlan(sesiones) {
  localStorage.setItem(CLAVE_PLAN, JSON.stringify(sesiones));
}

/** Lee el plan guardado en localStorage. */
export const leerPlanGuardado = () => JSON.parse(localStorage.getItem(CLAVE_PLAN));

// Sesiones de ejemplo que coinciden con los datos del backend simulado.
export const coreLunes = sesion({
  entrenamientoId: 'core-15',
  titulo: 'Core en 15 minutos',
  duracionMin: 15,
  categoria: 'Core',
  dia: 'Lunes',
});
export const hiitMiercoles = sesion({
  entrenamientoId: 'hiit-express',
  titulo: 'HIIT exprés de 20 minutos',
  duracionMin: 20,
  categoria: 'HIIT',
  dia: 'Miércoles',
});
