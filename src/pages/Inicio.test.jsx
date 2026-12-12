// Página de inicio: listado de entrenamientos (API REST simulada con MSW),
// filtros en la URL, búsqueda, orden y estados de carga y error.
import { act, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { renderizarApp } from '../../jest/utilidades';
import { servidor } from '../../jest/servidor';
import { cambiarEscenario } from '../mocks/simulador';

// Títulos de las tarjetas, en el orden en que se ven.
const titulos = () =>
  within(screen.getByRole('list', { name: 'Lista de entrenamientos' }))
    .getAllByRole('heading', { level: 3 })
    .map((h) => h.textContent);

async function abrirInicio() {
  const app = renderizarApp('/');
  await screen.findByText('12 entrenamientos');
  return app;
}

describe('Inicio: listado de entrenamientos', () => {
  it('muestra un esqueleto y luego cada entrenamiento con título, duración y categoría', async () => {
    renderizarApp('/');
    expect(screen.getByRole('status', { name: 'Cargando entrenamientos' })).toBeInTheDocument();
    await screen.findByText('12 entrenamientos');
    expect(screen.queryByRole('status', { name: 'Cargando entrenamientos' })).not.toBeInTheDocument();
    expect(titulos()).toHaveLength(12);

    const tarjeta = screen.getByRole('link', { name: 'Bicicleta de resistencia' }).closest('article');
    expect(tarjeta).toHaveTextContent('Cardio');
    expect(tarjeta).toHaveTextContent('Duración:1 h');
    expect(tarjeta).toHaveTextContent('Intermedio');
    expect(screen.getByRole('link', { name: 'Bicicleta de resistencia' })).toHaveAttribute(
      'href',
      '/entrenamientos/bicicleta-resistencia'
    );
    expect(document.title).toBe('Entrenamientos · Pulso');
  });

  it('las categorías del filtro salen de los datos, en orden alfabético', async () => {
    await abrirInicio();
    const grupo = screen.getByRole('group', { name: 'Filtrar por categoría' });
    expect(
      within(grupo)
        .getAllByRole('button')
        .map((b) => b.textContent)
    ).toEqual(['Todas', 'Cardio', 'Core', 'Flexibilidad', 'Fuerza', 'HIIT']);
  });

  it('filtra por categoría y nivel, combinados', async () => {
    const { user } = await abrirInicio();
    await user.click(screen.getByRole('button', { name: 'Cardio' }));
    expect(screen.getByRole('button', { name: 'Cardio' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('3 de 12 entrenamientos')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Nivel'), 'Principiante');
    expect(titulos()).toEqual(['Caminata rápida']);

    await user.click(screen.getByRole('button', { name: 'Todas' }));
    expect(screen.getByText('5 de 12 entrenamientos')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Nivel'), 'todos');
    expect(screen.getByText('12 entrenamientos')).toBeInTheDocument();
  });

  it('lee los filtros desde la URL (enlaces compartibles)', async () => {
    renderizarApp('/?categoria=Fuerza&nivel=Avanzado');
    expect(await screen.findByText('1 de 12 entrenamientos')).toBeInTheDocument();
    expect(titulos()).toEqual(['Piernas y glúteos']);
    expect(screen.getByLabelText('Nivel')).toHaveValue('Avanzado');
  });

  it('dos cambios de filtro seguidos no se pisan (startTransition de React Router)', async () => {
    const { user } = await abrirInicio();
    // Sin esperar entre uno y otro: el segundo parte del primero, no de la URL vieja.
    await Promise.all([
      user.click(screen.getByRole('button', { name: 'Core' })),
      user.selectOptions(screen.getByLabelText('Nivel'), 'Avanzado'),
    ]);
    await waitFor(() => expect(titulos()).toEqual(['Core de acero']));
  });

  it('busca por título o descripción sin importar tildes ni mayúsculas', async () => {
    const { user } = await abrirInicio();
    await user.type(screen.getByRole('searchbox', { name: 'Buscar entrenamiento' }), 'GLUTEOS');
    expect(titulos()).toEqual(['Piernas y glúteos']);
  });

  it.each([
    ['Más cortos', 'Core en 15 minutos'],
    ['Más largos', 'Bicicleta de resistencia'],
    ['Menor dificultad', 'Yoga para empezar el día'],
    ['Título (A-Z)', 'Bicicleta de resistencia'],
    ['Sugeridos', 'Carrera por intervalos'],
  ])('ordena por "%s"', async (orden, primero) => {
    const { user } = await abrirInicio();
    await user.selectOptions(screen.getByLabelText('Orden'), orden);
    expect(titulos()[0]).toBe(primero);
  });

  it('sin coincidencias ofrece limpiar los filtros', async () => {
    const { user } = await abrirInicio();
    await user.click(screen.getByRole('button', { name: 'HIIT' }));
    await user.type(screen.getByRole('searchbox'), 'natación');
    expect(screen.getByText('Ningún entrenamiento coincide')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(screen.getByText('12 entrenamientos')).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('ante un error 500 explica el problema y se recupera con Reintentar', async () => {
    cambiarEscenario('error500');
    const { user } = renderizarApp('/');
    const alerta = await screen.findByRole('alert');
    expect(alerta).toHaveTextContent('El servidor tuvo un problema');
    expect(alerta).toHaveTextContent('Detalle técnico: código 500 · 3 intentos');

    // El panel del simulador está montado y se actualiza: el cambio va dentro de act.
    act(() => cambiarEscenario('normal'));
    await user.click(within(alerta).getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('12 entrenamientos')).toBeInTheDocument();
  });

  it('sin conexión lo dice con otras palabras', async () => {
    servidor.use(http.get('*/api/entrenamientos', () => HttpResponse.error()));
    renderizarApp('/');
    expect(await screen.findByRole('alert')).toHaveTextContent('Sin conexión con el servidor');
  });
});
