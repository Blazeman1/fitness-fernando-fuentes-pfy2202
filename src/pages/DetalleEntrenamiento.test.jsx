// Ficha de un entrenamiento: datos REST + ejercicios, repeticiones y calorías
// por GraphQL, y el formulario para sumarlo al plan.
import { act, render, screen, within } from '@testing-library/react';
import { graphql, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { MockedProvider } from '@apollo/client/testing/react';
import { DETALLE_ENTRENAMIENTO } from '../api/graphql';
import { leerPlanGuardado, renderizarApp } from '../../jest/utilidades';
import { servidor } from '../../jest/servidor';
import { cambiarEscenario } from '../mocks/simulador';
import { PlanProvider } from '../context/PlanContext';
import DetalleEntrenamiento from './DetalleEntrenamiento';

const ejercicios = () => screen.getAllByTestId('ejercicio');

async function abrir(id = 'fuerza-tren-superior') {
  const app = renderizarApp(`/entrenamientos/${id}`);
  await screen.findByRole('heading', { level: 1 });
  return app;
}

describe('DetalleEntrenamiento (MSW: REST + GraphQL)', () => {
  it('muestra la ficha REST y, por GraphQL, ejercicios con repeticiones, descanso y calorías', async () => {
    renderizarApp('/entrenamientos/fuerza-tren-superior');
    expect(screen.getByRole('status', { name: 'Cargando entrenamiento' })).toBeInTheDocument();

    expect(await screen.findByRole('heading', { level: 1, name: 'Fuerza: tren superior' })).toBeInTheDocument();
    expect(screen.getByText(/Rutina de fuerza para el tren superior/)).toBeInTheDocument();
    expect(screen.getByText('Fuerza y masa muscular')).toBeInTheDocument();
    expect(document.title).toBe('Fuerza: tren superior · Pulso');

    // El detalle GraphQL llega aparte (puede verse su propio esqueleto).
    await screen.findAllByTestId('ejercicio');
    expect(ejercicios()).toHaveLength(5);
    const press = ejercicios()[0];
    expect(press).toHaveTextContent('Press de banca con mancuernas');
    expect(press).toHaveTextContent('Pecho · Baja controlado hasta la altura del pecho.');
    expect(within(press).getByText('4 × 10 rep.')).toBeInTheDocument();
    expect(within(press).getByText('1 min 30 s')).toBeInTheDocument();
    expect(within(press).getByText('45 kcal')).toBeInTheDocument();

    const resumen = screen.getByRole('list', { name: 'Ejercicios' }).closest('div').parentElement;
    expect(within(resumen).getByText('170 kcal')).toBeInTheDocument();
    expect(within(resumen).getByText('45 min')).toBeInTheDocument();
    expect(within(resumen).getByText('17')).toBeInTheDocument(); // Series
    expect(screen.getByRole('heading', { name: 'Equipamiento' }).parentElement).toHaveTextContent(
      'MancuernasBanco plano'
    );
  });

  it('los ejercicios por tiempo muestran "series × tiempo" y sin descanso un guion', async () => {
    await abrir('carrera-intervalos');
    await screen.findAllByTestId('ejercicio');
    const [calentamiento, tramo] = ejercicios();
    expect(within(tramo).getByText('Tiempo')).toBeInTheDocument();
    expect(within(tramo).getByText('6 × 1 min')).toBeInTheDocument();
    expect(within(calentamiento).getByText('—')).toBeInTheDocument();
  });

  it('agrega el entrenamiento al plan en el día elegido y no deja repetirlo ese día', async () => {
    const { user } = await abrir('core-15');
    const formulario = screen.getByRole('form', { name: 'Agregar a mi plan' });
    await user.selectOptions(within(formulario).getByLabelText('Día de la semana'), 'Jueves');
    await user.click(within(formulario).getByRole('button', { name: 'Agregar al plan' }));

    expect(await screen.findByText('«Core en 15 minutos» agregado a tu plan del jueves.')).toBeInTheDocument();
    expect(within(formulario).getByRole('button', { name: 'Ya está el jueves' })).toBeDisabled();
    expect(within(formulario).getByText(/En tu plan: Jueves\./)).toBeInTheDocument();
    expect(leerPlanGuardado()).toEqual([expect.objectContaining({ entrenamientoId: 'core-15', dia: 'Jueves' })]);

    // El aviso lleva al plan y se puede cerrar.
    await user.click(screen.getByRole('button', { name: 'Cerrar aviso' }));
    expect(screen.queryByText(/agregado a tu plan/)).not.toBeInTheDocument();

    // Otro día sí se puede.
    await user.selectOptions(within(formulario).getByLabelText('Día de la semana'), 'Sábado');
    await user.click(within(formulario).getByRole('button', { name: 'Agregar al plan' }));
    expect(within(formulario).getByText(/En tu plan: Jueves, Sábado\./)).toBeInTheDocument();
    // El enlace del aviso lleva al plan (y cierra el aviso).
    const aviso = screen.getByText('«Core en 15 minutos» agregado a tu plan del sábado.').parentElement;
    await user.click(within(aviso).getByRole('link', { name: 'Ver mi plan' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Mi plan' })).toBeInTheDocument();
    expect(screen.queryByText(/agregado a tu plan/)).not.toBeInTheDocument();
  });

  it('un entrenamiento que no existe muestra el 404 de la API sin ofrecer Reintentar', async () => {
    renderizarApp('/entrenamientos/maraton-lunar');
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('No encontramos lo que buscas');
    expect(alerta).toHaveTextContent('No existe el entrenamiento "maraton-lunar".');
    expect(within(alerta).queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
    expect(within(alerta).getByRole('link', { name: 'Ver todos los entrenamientos' })).toHaveAttribute('href', '/');
  });

  it('si falla la ficha REST, Reintentar la vuelve a pedir', async () => {
    cambiarEscenario('error500');
    const { user } = renderizarApp('/entrenamientos/core-15');
    const alerta = await screen.findByRole('alert');
    // El panel del simulador está montado y se actualiza: el cambio va dentro de act.
    act(() => cambiarEscenario('normal'));
    await user.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Core en 15 minutos' })).toBeInTheDocument();
  });

  it('si solo cae GraphQL, la ficha se ve igual y los ejercicios ofrecen Reintentar', async () => {
    servidor.use(graphql.query('DetalleEntrenamiento', () => HttpResponse.text('Caído', { status: 502 })));
    const { user } = await abrir('core-15');

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('El servidor tuvo un problema');
    expect(alerta).toHaveTextContent('código 502');
    expect(screen.getByRole('heading', { level: 1, name: 'Core en 15 minutos' })).toBeInTheDocument();
    expect(screen.getByText('Calorías').nextSibling).toHaveTextContent('—');

    servidor.resetHandlers(); // El servidor GraphQL vuelve
    await user.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findAllByTestId('ejercicio')).toHaveLength(4);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

// Con MockedProvider la respuesta GraphQL se define en la prueba, sin pasar
// por la red: sirve para casos que el backend simulado no produce (un
// entrenamiento sin equipamiento) o para aislar un error concreto.
describe('DetalleEntrenamiento (MockedProvider para GraphQL)', () => {
  const montar = (mocks) =>
    render(
      <MockedProvider mocks={mocks}>
        <PlanProvider>
          <MemoryRouter initialEntries={['/entrenamientos/core-15']}>
            <Routes>
              <Route path="/entrenamientos/:id" element={<DetalleEntrenamiento />} />
            </Routes>
          </MemoryRouter>
        </PlanProvider>
      </MockedProvider>
    );
  const consulta = { query: DETALLE_ENTRENAMIENTO, variables: { id: 'core-15' } };

  it('muestra "No necesitas equipamiento" y un ejercicio sin descanso', async () => {
    montar([
      {
        request: consulta,
        result: {
          data: {
            detalleEntrenamiento: {
              __typename: 'DetalleEntrenamiento',
              id: 'core-15',
              equipamiento: [],
              totalEjercicios: 1,
              totalSeries: 3,
              caloriasTotales: 12,
              ejercicios: [
                {
                  __typename: 'Ejercicio',
                  id: 'x-1',
                  nombre: 'Plancha',
                  grupoMuscular: 'Core',
                  series: 3,
                  repeticiones: null,
                  duracionSeg: 30,
                  descansoSeg: 0,
                  calorias: 12,
                  indicacion: null,
                },
              ],
            },
          },
        },
      },
    ]);
    expect(await screen.findByText('No necesitas equipamiento.')).toBeInTheDocument();
    expect(screen.getByText('1 ejercicio · calorías estimadas para una persona de 70 kg')).toBeInTheDocument();
    const [plancha] = ejercicios();
    expect(plancha).toHaveTextContent('3 × 30 s');
    expect(within(plancha).getByText('Core')).toBeInTheDocument(); // Sin indicación: solo el grupo muscular
    expect(within(plancha).getByText('—')).toBeInTheDocument();
  });

  it('un error de red de GraphQL se explica como falta de conexión', async () => {
    montar([{ request: consulta, error: new Error('Failed to fetch') }]);
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('Sin conexión con el servidor');
    // Ficha REST (MSW) sí llegó.
    expect(screen.getByRole('heading', { level: 1, name: 'Core en 15 minutos' })).toBeInTheDocument();
  });
});
