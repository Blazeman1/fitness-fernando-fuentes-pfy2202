// Hooks propios: useApi (useState + useEffect contra la API REST de MSW) y useTitulo.
import { act, renderHook, waitFor } from '@testing-library/react';
import { servidor } from '../../jest/servidor';
import { cambiarEscenario } from '../mocks/simulador';
import { useApi } from './useApi';
import { useEntrenamiento, useEntrenamientos } from './useEntrenamientos';
import { useTitulo } from './useTitulo';

let peticiones = 0;
const contar = () => peticiones++;
beforeEach(() => {
  peticiones = 0;
  servidor.events.on('request:start', contar);
});
afterEach(() => servidor.events.removeListener('request:start', contar));

describe('useApi / useEntrenamientos', () => {
  it('pasa de "cargando" a los datos de GET /api/entrenamientos', async () => {
    const { result } = renderHook(() => useEntrenamientos());
    expect(result.current).toMatchObject({ cargando: true, datos: null, error: null });
    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.datos).toHaveLength(12);
  });

  it('usa la caché: un segundo componente no repite la petición', async () => {
    const primero = renderHook(() => useEntrenamientos());
    await waitFor(() => expect(primero.result.current.datos).not.toBeNull());
    const segundo = renderHook(() => useEntrenamientos());
    expect(segundo.result.current).toMatchObject({ cargando: false }); // Listo desde el primer render
    expect(peticiones).toBe(1);
  });

  it('comparte una petición en curso entre dos componentes', async () => {
    const a = renderHook(() => useEntrenamientos());
    const b = renderHook(() => useEntrenamientos());
    await waitFor(() => expect(b.result.current.datos).not.toBeNull());
    expect(a.result.current.datos).toBe(b.result.current.datos);
    expect(peticiones).toBe(1);
  });

  it('entrega el error y se recupera con reintentar', async () => {
    cambiarEscenario('error500');
    const { result } = renderHook(() => useEntrenamiento('core-15'));
    await waitFor(() => expect(result.current.error).not.toBeNull(), { timeout: 4000 });
    expect(result.current.error).toMatchObject({ tipo: 'servidor', status: 500 });

    cambiarEscenario('normal');
    act(() => result.current.reintentar());
    await waitFor(() => expect(result.current.datos?.titulo).toBe('Core en 15 minutos'));
  });

  it('al cambiar la clave no mezcla datos de la anterior', async () => {
    const { result, rerender } = renderHook(({ id }) => useEntrenamiento(id), { initialProps: { id: 'core-15' } });
    await waitFor(() => expect(result.current.datos?.titulo).toBe('Core en 15 minutos'));
    rerender({ id: 'yoga-matinal' });
    expect(result.current).toMatchObject({ datos: null, cargando: true });
    await waitFor(() => expect(result.current.datos?.titulo).toBe('Yoga para empezar el día'));
  });

  it('ignora la respuesta si el componente se desmontó', async () => {
    const buscador = jest.fn(() => Promise.resolve('tarde'));
    const { unmount } = renderHook(() => useApi('clave-de-prueba', buscador));
    unmount();
    await waitFor(() => expect(buscador).toHaveBeenCalled());
  });
});

describe('useTitulo', () => {
  it('pone el título de la pestaña y vuelve al de la aplicación sin título', () => {
    const { rerender } = renderHook(({ t }) => useTitulo(t), { initialProps: { t: 'Core en 15 minutos' } });
    expect(document.title).toBe('Core en 15 minutos · Pulso');
    rerender({ t: undefined });
    expect(document.title).toBe('Pulso · Seguimiento de entrenamientos');
  });
});
