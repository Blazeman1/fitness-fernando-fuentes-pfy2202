// Pruebas de integración de las dos APIs simuladas (Jest + MSW en Node).
// El servidor MSW (jest/servidor.js) usa los MISMOS handlers que el navegador.
import { gql } from '@apollo/client';
import { servidor } from '../../jest/servidor';
import { cambiarEscenario } from '../mocks/simulador';
import { obtenerEntrenamiento, obtenerEntrenamientos } from './rest';
import { DETALLE_ENTRENAMIENTO, RESUMEN_PLAN, crearClienteGraphQL } from './graphql';
import { ApiError, errorDesdeGraphQL } from './errores';
import { CABECERA_MOCK } from '../config';

// Cuenta las peticiones que llegan al servidor simulado.
let peticiones = 0;
const contar = () => peticiones++;
beforeEach(() => {
  peticiones = 0;
  servidor.events.on('request:start', contar);
});
afterEach(() => servidor.events.removeListener('request:start', contar));

const nuevoCliente = () => crearClienteGraphQL();
const detalle = (id) => nuevoCliente().query({ query: DETALLE_ENTRENAMIENTO, variables: { id } });

describe('API REST de entrenamientos', () => {
  it('lista los entrenamientos con título, duración y categoría', async () => {
    const lista = await obtenerEntrenamientos();
    expect(lista).toHaveLength(12);
    for (const e of lista) {
      expect(e).toEqual({
        id: expect.any(String),
        titulo: expect.any(String),
        duracionMin: expect.any(Number),
        categoria: expect.stringMatching(/^(Cardio|Fuerza|HIIT|Core|Flexibilidad)$/),
        nivel: expect.stringMatching(/^(Principiante|Intermedio|Avanzado)$/),
        resumen: expect.any(String),
      });
    }
    // Los ejercicios NO viajan por REST: son responsabilidad de GraphQL.
    expect(lista[0]).not.toHaveProperty('ejercicios');
  });

  it('marca cada respuesta simulada con su cabecera (también los errores)', async () => {
    const ok = await fetch('/api/entrenamientos');
    const noExiste = await fetch('/api/entrenamientos/maraton-lunar');
    expect(ok.headers.get(CABECERA_MOCK)).toBe('1');
    expect(noExiste.status).toBe(404);
    expect(noExiste.headers.get(CABECERA_MOCK)).toBe('1');
  });

  it('entrega la ficha de un entrenamiento con descripción y objetivo', async () => {
    const yoga = await obtenerEntrenamiento('yoga-matinal');
    expect(yoga).toMatchObject({
      titulo: 'Yoga para empezar el día',
      categoria: 'Flexibilidad',
      duracionMin: 25,
      objetivo: expect.any(String),
      descripcion: expect.any(String),
    });
  });

  it('responde 404 con un ApiError "no-encontrado" y no reintenta', async () => {
    const error = await obtenerEntrenamiento('maraton-lunar').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ tipo: 'no-encontrado', status: 404, intentos: 1 });
    expect(error.message).toBe('No existe el entrenamiento "maraton-lunar".');
    expect(peticiones).toBe(1);
  });

  it('codifica el id en la URL', async () => {
    const error = await obtenerEntrenamiento('a/b c').catch((e) => e);
    expect(error.message).toContain('a/b c');
  });

  it('reintenta automáticamente cuando el servidor es intermitente', async () => {
    cambiarEscenario('intermitente');
    expect(await obtenerEntrenamientos()).toHaveLength(12);
    expect(peticiones).toBe(2); // 503 + reintento exitoso
  });

  it('informa un error de servidor tras agotar los reintentos', async () => {
    cambiarEscenario('error500');
    const error = await obtenerEntrenamientos().catch((e) => e);
    expect(error).toMatchObject({ tipo: 'servidor', status: 500, intentos: 3 });
  });

  it('informa la falta de conexión', async () => {
    cambiarEscenario('red');
    await expect(obtenerEntrenamientos()).rejects.toMatchObject({ tipo: 'red' });
  });
});

describe('API GraphQL de ejercicios y calorías', () => {
  it('entrega los ejercicios con repeticiones o tiempo, descanso y calorías', async () => {
    const { data } = await detalle('fuerza-tren-superior');
    const d = data.detalleEntrenamiento;
    expect(d.ejercicios).toHaveLength(5);
    expect(d.totalEjercicios).toBe(5);
    expect(d.totalSeries).toBe(17);
    expect(d.caloriasTotales).toBe(170);
    expect(d.equipamiento).toEqual(['Mancuernas', 'Banco plano']);
    expect(d.ejercicios[0]).toMatchObject({
      nombre: 'Press de banca con mancuernas',
      series: 4,
      repeticiones: 10,
      duracionSeg: null,
      calorias: 45,
    });
  });

  it('los ejercicios por tiempo traen duracionSeg en vez de repeticiones', async () => {
    const { data } = await detalle('carrera-intervalos');
    const tramo = data.detalleEntrenamiento.ejercicios[1];
    expect(tramo).toMatchObject({ nombre: 'Tramo rápido', repeticiones: null, duracionSeg: 60, series: 6 });
  });

  it('la suma de calorías coincide con la de sus ejercicios en todos los entrenamientos', async () => {
    const ids = (await obtenerEntrenamientos()).map((e) => e.id);
    for (const id of ids) {
      const { data } = await detalle(id);
      const d = data.detalleEntrenamiento;
      expect(d.caloriasTotales).toBe(d.ejercicios.reduce((t, x) => t + x.calorias, 0));
      expect(d.totalSeries).toBe(d.ejercicios.reduce((t, x) => t + x.series, 0));
      for (const x of d.ejercicios) expect((x.repeticiones == null) !== (x.duracionSeg == null)).toBe(true);
    }
  });

  it('ResumenPlan pide solo las calorías de varios entrenamientos en una petición', async () => {
    const { data } = await nuevoCliente().query({
      query: RESUMEN_PLAN,
      variables: { ids: ['core-15', 'hiit-express', 'no-existe'] },
    });
    expect(data.detallesEntrenamientos).toEqual([
      { __typename: 'DetalleEntrenamiento', id: 'core-15', caloriasTotales: 50 },
      { __typename: 'DetalleEntrenamiento', id: 'hiit-express', caloriasTotales: 200 },
    ]);
    expect(peticiones).toBe(1);
  });

  it('devuelve solo los campos que la consulta pide', async () => {
    const { data } = await nuevoCliente().query({
      query: gql`
        query SoloNombres($id: ID!) {
          detalleEntrenamiento(id: $id) {
            id
            ejercicios {
              nombre
            }
          }
        }
      `,
      variables: { id: 'core-15' },
    });
    expect(Object.keys(data.detalleEntrenamiento.ejercicios[0]).sort()).toEqual(['__typename', 'nombre']);
  });

  it('informa un entrenamiento inexistente como error "no-encontrado"', async () => {
    const error = await detalle('maraton-lunar').catch((e) => e);
    const apiError = errorDesdeGraphQL(error);
    expect(apiError).toMatchObject({ tipo: 'no-encontrado' });
    expect(apiError.message).toContain('maraton-lunar');
  });

  it('rechaza una consulta con un campo que no existe en el esquema', async () => {
    const error = await nuevoCliente()
      .query({
        query: gql`
          query Mala {
            detalleEntrenamiento(id: "core-15") {
              id
              entrenador
            }
          }
        `,
      })
      .catch((e) => e);
    expect(errorDesdeGraphQL(error)).toMatchObject({ tipo: 'consulta' });
    expect(error.message).toContain('entrenador');
  });

  it('reintenta con RetryLink ante un 503 y responde bien', async () => {
    cambiarEscenario('intermitente');
    const { data } = await detalle('core-acero');
    expect(data.detalleEntrenamiento.caloriasTotales).toBe(140);
    expect(peticiones).toBe(2);
  });

  it('traduce un error 500 persistente a "servidor"', async () => {
    cambiarEscenario('error500');
    const error = await detalle('core-acero').catch((e) => e);
    expect(errorDesdeGraphQL(error)).toMatchObject({ tipo: 'servidor', status: 500 });
    expect(peticiones).toBe(3);
  });

  it('la caché de Apollo evita repetir una consulta ya hecha', async () => {
    const cliente = nuevoCliente();
    await cliente.query({ query: DETALLE_ENTRENAMIENTO, variables: { id: 'core-15' } });
    await cliente.query({ query: DETALLE_ENTRENAMIENTO, variables: { id: 'core-15' } });
    expect(peticiones).toBe(1);
  });
});
