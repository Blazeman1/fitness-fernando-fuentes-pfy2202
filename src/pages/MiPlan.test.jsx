// "Mi plan": sesiones por día, progreso de la semana y calorías (GraphQL ResumenPlan).
import { screen, within } from '@testing-library/react';
import { graphql, HttpResponse } from 'msw';
import { coreLunes, guardarPlan, hiitMiercoles, leerPlanGuardado, renderizarApp } from '../../jest/utilidades';
import { servidor } from '../../jest/servidor';

const sesiones = () => screen.getAllByTestId('sesion');
const indicador = (nombre) => screen.getByText(nombre, { selector: 'dt' }).nextSibling;

async function abrirPlan(plan = [coreLunes, hiitMiercoles]) {
  guardarPlan(plan);
  const app = renderizarApp('/mi-plan');
  await screen.findByText('250 kcal');
  return app;
}

// Cuenta las consultas GraphQL ResumenPlan que llegan al servidor simulado.
let consultas = [];
const registrar = ({ request }) => {
  if (request.url.endsWith('/graphql')) consultas.push(request);
};
beforeEach(() => {
  consultas = [];
  servidor.events.on('request:start', registrar);
});
afterEach(() => servidor.events.removeListener('request:start', registrar));

describe('MiPlan', () => {
  it('vacío, invita a explorar y no consulta GraphQL', async () => {
    const { user } = renderizarApp('/mi-plan');
    expect(screen.getByText('Tu plan está vacío')).toBeInTheDocument();
    expect(consultas).toHaveLength(0);
    await user.click(screen.getByRole('link', { name: 'Explorar entrenamientos' }));
    expect(await screen.findByText('12 entrenamientos')).toBeInTheDocument();
  });

  it('agrupa las sesiones por día y suma tiempo y calorías (una sola consulta GraphQL)', async () => {
    guardarPlan([hiitMiercoles, coreLunes]); // Guardadas en otro orden
    renderizarApp('/mi-plan');
    expect(indicador('Calorías')).toHaveTextContent('Calculando…');
    expect(await screen.findByText('250 kcal')).toBeInTheDocument();

    const dias = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(dias).toEqual(['Lunes', 'Miércoles']);
    const lunes = screen.getByRole('region', { name: 'Lunes' });
    expect(within(lunes).getByTestId('sesion')).toHaveTextContent('Core en 15 minutos15 min · 50 kcal');

    expect(indicador('Sesiones')).toHaveTextContent('20 completadas');
    expect(indicador('Tiempo')).toHaveTextContent('35 min0 min completados');
    expect(screen.getByRole('progressbar', { name: 'Sesiones completadas: 0 de 2' })).toHaveAttribute(
      'aria-valuenow',
      '0'
    );
    expect(consultas).toHaveLength(1);
    expect(document.title).toBe('Mi plan · Pulso');
  });

  it('marcar una sesión como completada actualiza el progreso, las calorías quemadas y el menú', async () => {
    const { user } = await abrirPlan();
    expect(screen.getByRole('link', { name: 'Mi plan (2 por completar)' })).toBeInTheDocument();

    await user.click(screen.getByRole('checkbox', { name: /HIIT exprés de 20 minutos/ }));
    expect(screen.getByRole('checkbox', { name: /HIIT exprés/ })).toBeChecked();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByText('50 %')).toBeInTheDocument();
    expect(indicador('Calorías')).toHaveTextContent('250 kcal200 kcal quemadas');
    expect(indicador('Tiempo')).toHaveTextContent('20 min completados');
    expect(screen.getByRole('link', { name: 'Mi plan (1 por completar)' })).toBeInTheDocument();
    expect(leerPlanGuardado().find((i) => i.entrenamientoId === 'hiit-express').completado).toBe(true);

    await user.click(screen.getByRole('checkbox', { name: /Core en 15 minutos/ }));
    expect(screen.getByText('100 %')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mi plan' })).toBeInTheDocument();

    // Reiniciar la semana desmarca todo y vuelve a deshabilitarse.
    await user.click(screen.getByRole('button', { name: 'Reiniciar semana' }));
    expect(screen.getByText('0 %')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reiniciar semana' })).toBeDisabled();
  });

  it('quitar una sesión vuelve a pedir las calorías de lo que queda', async () => {
    const { user } = await abrirPlan();
    await user.click(screen.getByRole('button', { name: 'Quitar HIIT exprés de 20 minutos del miércoles' }));
    expect(sesiones()).toHaveLength(1);
    expect(await screen.findByText('50 kcal', { selector: 'dd span' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Miércoles' })).not.toBeInTheDocument();
    expect(consultas).toHaveLength(2);
  });

  it('el mismo entrenamiento en dos días se consulta una sola vez', async () => {
    guardarPlan([coreLunes, { ...coreLunes, uid: 'core-15@Jueves', dia: 'Jueves' }]);
    renderizarApp('/mi-plan');
    expect(await screen.findByText('100 kcal')).toBeInTheDocument();
    expect(sesiones()).toHaveLength(2);
    expect(consultas).toHaveLength(1); // Los ids van sin repetidos: ["core-15"]
  });

  it('"Ver" lleva a la ficha del entrenamiento', async () => {
    const { user } = await abrirPlan();
    await user.click(screen.getByRole('link', { name: 'Ver Core en 15 minutos' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Core en 15 minutos' })).toBeInTheDocument();
  });

  it('vaciar el plan vuelve al estado vacío', async () => {
    const { user } = await abrirPlan();
    await user.click(screen.getByRole('button', { name: 'Vaciar plan' }));
    expect(screen.getByText('Tu plan está vacío')).toBeInTheDocument();
    expect(leerPlanGuardado()).toEqual([]);
  });

  it('si GraphQL falla, el plan se sigue viendo y las calorías se pueden reintentar', async () => {
    servidor.use(
      graphql.query('ResumenPlan', () =>
        HttpResponse.json({ errors: [{ message: 'Servicio de calorías en mantención.' }] })
      )
    );
    guardarPlan([coreLunes, hiitMiercoles]);
    const { user } = renderizarApp('/mi-plan');

    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('No pudimos calcular las calorías: Servicio de calorías en mantención.');
    expect(sesiones()).toHaveLength(2);
    expect(indicador('Calorías')).toHaveTextContent('—');

    servidor.resetHandlers();
    await user.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('250 kcal')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
