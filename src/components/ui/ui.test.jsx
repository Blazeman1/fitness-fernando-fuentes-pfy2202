// Componentes genéricos de la interfaz (src/components/ui).
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderizarConRouter } from '../../../jest/utilidades';
import { ApiError } from '../../api/errores';
import Etiqueta from './Etiqueta';
import Nivel from './Nivel';
import EstadoVacio from './EstadoVacio';
import EstadoError from './EstadoError';
import Segmentado from './Segmentado';
import { EsqueletoFicha, EsqueletoLista, EsqueletoTarjetas } from './Esqueletos';

describe('Etiqueta', () => {
  it.each([
    ['Cardio', 'bg-rose-50'],
    ['Fuerza', 'bg-indigo-50'],
    ['HIIT', 'bg-orange-50'],
    ['Core', 'bg-amber-50'],
    ['Flexibilidad', 'bg-emerald-50'],
  ])('muestra la categoría %s con su color', (tipo, clase) => {
    render(<Etiqueta tipo={tipo} />);
    expect(screen.getByText(tipo)).toHaveClass(clase);
  });

  it('usa el color neutro para un tipo desconocido y acepta otro texto', () => {
    render(<Etiqueta tipo="Otro">Personalizado</Etiqueta>);
    expect(screen.getByText('Personalizado')).toHaveClass('bg-slate-100');
  });
});

describe('Nivel', () => {
  it.each([
    ['Principiante', 1],
    ['Intermedio', 2],
    ['Avanzado', 3],
    ['Desconocido', 0],
  ])('%s pinta %i de 3 barras y se lee como texto', (nivel, llenas) => {
    const { container } = render(<Nivel nivel={nivel} />);
    expect(screen.getByText(nivel)).toBeInTheDocument();
    expect(container.querySelectorAll('.bg-marca-600')).toHaveLength(llenas);
    expect(container.querySelectorAll('.bg-fondo-300')).toHaveLength(3 - llenas);
  });
});

describe('EstadoVacio', () => {
  it('muestra título, explicación y acción', () => {
    render(
      <EstadoVacio titulo="Sin resultados" accion={<button type="button">Limpiar</button>}>
        Prueba otra cosa.
      </EstadoVacio>
    );
    expect(screen.getByText('Sin resultados')).toBeInTheDocument();
    expect(screen.getByText('Prueba otra cosa.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Limpiar' })).toBeInTheDocument();
  });
});

describe('EstadoError', () => {
  it.each([
    ['servidor', 'El servidor tuvo un problema'],
    ['red', 'Sin conexión con el servidor'],
    ['tiempo', 'El servidor está tardando demasiado'],
    ['consulta', 'La consulta no es válida'],
    ['desconocido', 'Algo salió mal'],
  ])('explica el error de tipo "%s"', (tipo, titulo) => {
    renderizarConRouter(<EstadoError error={new ApiError(tipo, 'Detalle del error')} onReintentar={() => {}} />);
    expect(screen.getByRole('alert')).toHaveTextContent(titulo);
    expect(screen.getByText('Detalle del error')).toBeInTheDocument();
  });

  it('ofrece Reintentar y muestra el detalle técnico', async () => {
    const onReintentar = jest.fn();
    const { user } = renderizarConRouter(
      <EstadoError
        error={new ApiError('servidor', 'Falló', { status: 500, intentos: 3 })}
        onReintentar={onReintentar}
      />
    );
    expect(screen.getByText('Detalle técnico: código 500 · 3 intentos')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onReintentar).toHaveBeenCalledTimes(1);
  });

  it('ante un 404 no ofrece Reintentar, solo volver a los entrenamientos', () => {
    renderizarConRouter(
      <EstadoError error={new ApiError('no-encontrado', 'No existe', { status: 404 })} onReintentar={() => {}} />
    );
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver todos los entrenamientos' })).toHaveAttribute('href', '/');
  });
});

describe('Segmentado', () => {
  const opciones = [
    { valor: 'todos', texto: 'Todos' },
    { valor: 'Cardio', texto: 'Cardio' },
  ];

  it('marca la opción activa con aria-pressed y avisa el cambio', async () => {
    const onCambiar = jest.fn();
    render(<Segmentado etiqueta="Categoría" opciones={opciones} valor="todos" onCambiar={onCambiar} />);
    expect(screen.getByRole('group', { name: 'Categoría' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Cardio' })).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(screen.getByRole('button', { name: 'Cardio' }));
    expect(onCambiar).toHaveBeenCalledWith('Cardio');
  });
});

describe('Esqueletos de carga', () => {
  it('anuncian la carga con role="status"', () => {
    render(
      <>
        <EsqueletoTarjetas cantidad={2} />
        <EsqueletoLista etiqueta="Cargando ejercicios" />
        <EsqueletoFicha />
      </>
    );
    expect(screen.getByRole('status', { name: 'Cargando entrenamientos' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Cargando ejercicios' })).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Cargando entrenamiento' })).toBeInTheDocument();
  });
});
