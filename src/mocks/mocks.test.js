// El backend simulado: simulador de fallas, modo en memoria y esquema GraphQL.
import { gql } from '@apollo/client';
import { CABECERA_MOCK } from '../config';
import { crearClienteGraphQL } from '../api/graphql';
import { crearFetchEnMemoria } from './memoria';
import {
  ESCENARIOS,
  cambiarEscenario,
  debeFallarUnaVez,
  latencias,
  obtenerEscenario,
  suscribirEscenario,
} from './simulador';

describe('simulador de fallas', () => {
  it('cambia de escenario, avisa a los suscriptores y lo guarda en sessionStorage', () => {
    const avisado = jest.fn();
    const desuscribir = suscribirEscenario(avisado);
    cambiarEscenario('lento');
    expect(obtenerEscenario()).toBe('lento');
    expect(sessionStorage.getItem('pulso-simulador')).toBe('lento');
    expect(avisado).toHaveBeenCalledTimes(1);
    desuscribir();
    cambiarEscenario('normal');
    expect(avisado).toHaveBeenCalledTimes(1);
  });

  it('ignora un escenario que no existe', () => {
    cambiarEscenario('apocalipsis');
    expect(obtenerEscenario()).toBe('normal');
    expect(Object.keys(ESCENARIOS)).toEqual(['normal', 'lento', 'intermitente', 'error500', 'red']);
  });

  it('en modo intermitente falla solo el primer intento de cada petición', () => {
    expect([debeFallarUnaVez('a'), debeFallarUnaVez('a'), debeFallarUnaVez('b')]).toEqual([true, false, true]);
  });

  it('recupera el escenario guardado al recargar y tolera un sessionStorage bloqueado', () => {
    sessionStorage.setItem('pulso-simulador', 'error500');
    jest.isolateModules(() => expect(require('./simulador').obtenerEscenario()).toBe('error500'));

    const espia = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado');
    });
    jest.isolateModules(() => expect(require('./simulador').obtenerEscenario()).toBe('normal'));
    espia.mockRestore();
  });

  it('sigue funcionando si no puede guardar el escenario', () => {
    const espia = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('lleno');
    });
    cambiarEscenario('lento');
    expect(obtenerEscenario()).toBe('lento');
    espia.mockRestore();
  });
});

describe('API simulada en memoria (sin Service Worker)', () => {
  const fetchEnMemoria = crearFetchEnMemoria();

  it('responde con los mismos handlers y la marca de API simulada', async () => {
    const respuesta = await fetchEnMemoria('/api/entrenamientos');
    expect(respuesta.headers.get(CABECERA_MOCK)).toBe('1');
    expect(await respuesta.json()).toHaveLength(12);
    const porRequest = await fetchEnMemoria(new Request('http://localhost/api/entrenamientos/core-15'));
    expect((await porRequest.json()).titulo).toBe('Core en 15 minutos');
  });

  it('una falla de red rechaza como lo haría fetch', async () => {
    cambiarEscenario('red');
    await expect(fetchEnMemoria('/api/entrenamientos')).rejects.toThrow('Failed to fetch');
  });

  it('una ruta sin handler también rechaza', async () => {
    await expect(fetchEnMemoria('/api/no-existe')).rejects.toThrow('Failed to fetch');
  });

  it('respeta la cancelación (AbortController)', async () => {
    const yaCancelada = new AbortController();
    yaCancelada.abort();
    await expect(fetchEnMemoria('/api/entrenamientos', { signal: yaCancelada.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });

    latencias.normal = 1000;
    try {
      const control = new AbortController();
      const promesa = fetchEnMemoria('/api/entrenamientos', { signal: control.signal });
      control.abort();
      await expect(promesa).rejects.toMatchObject({ name: 'AbortError' });
    } finally {
      latencias.normal = 0;
    }
  });
});

describe('esquema GraphQL', () => {
  it('detallesEntrenamientos omite los ids que no existen y acepta una lista vacía', async () => {
    const { data } = await crearClienteGraphQL().query({
      query: gql`
        query Varios {
          algunos: detallesEntrenamientos(ids: ["yoga-matinal", "nada"]) {
            id
            totalEjercicios
          }
          ninguno: detallesEntrenamientos(ids: []) {
            id
          }
        }
      `,
    });
    expect(data.algunos).toEqual([{ __typename: 'DetalleEntrenamiento', id: 'yoga-matinal', totalEjercicios: 4 }]);
    expect(data.ninguno).toEqual([]);
  });

  it('ejecutarGraphQL informa los errores de sintaxis en "errors"', async () => {
    const { ejecutarGraphQL } = await import('./esquema');
    const resultado = await ejecutarGraphQL('query { detalleEntrenamiento(id: ', {});
    expect(resultado.errors[0].message).toMatch(/Syntax Error/);
  });
});

describe('datos del backend simulado', () => {
  it('cada entrenamiento tiene una categoría y un nivel válidos y ejercicios con calorías', async () => {
    const { CATEGORIAS, ENTRENAMIENTOS, NIVELES, caloriasTotales } = await import('./datos');
    const ids = new Set();
    for (const e of ENTRENAMIENTOS) {
      expect(CATEGORIAS).toContain(e.categoria);
      expect(NIVELES).toContain(e.nivel);
      expect(e.ejercicios.length).toBeGreaterThan(0);
      expect(caloriasTotales(e)).toBeGreaterThan(0);
      for (const x of e.ejercicios) {
        expect(ids.has(x.id)).toBe(false); // IDs de ejercicio únicos (la caché de Apollo los usa)
        ids.add(x.id);
      }
    }
    // Todas las categorías tienen al menos un entrenamiento.
    expect(new Set(ENTRENAMIENTOS.map((e) => e.categoria))).toEqual(new Set(CATEGORIAS));
  });
});
