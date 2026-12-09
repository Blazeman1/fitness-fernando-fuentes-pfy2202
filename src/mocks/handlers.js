// HANDLERS DE MSW: el "backend" de Pulso.
//   API REST     → entrenamientos (listado y ficha)
//   API GraphQL  → ejercicios, repeticiones y calorías de cada entrenamiento
// Los mismos handlers se usan en el navegador (Service Worker), en el modo
// de respaldo en memoria, en las pruebas de Jest (Node) y en las de Cypress.
import { HttpResponse, delay, graphql, http } from 'msw';
import { CABECERA_MOCK } from '../config';
import { ENTRENAMIENTOS } from './datos';
import { ejecutarGraphQL } from './esquema';
import { debeFallarUnaVez, latencias, obtenerEscenario } from './simulador';

// Aplica el escenario del simulador. Devuelve una respuesta de error cuando
// el escenario lo exige, o null para seguir con la respuesta normal.
async function aplicarEscenario(clave, formatoError) {
  const escenario = obtenerEscenario();
  await delay(escenario === 'lento' ? latencias.lenta : latencias.normal);

  if (escenario === 'red') return HttpResponse.error();
  if (escenario === 'error500') return formatoError('Error interno del servidor.', 500);
  if (escenario === 'intermitente' && debeFallarUnaVez(clave)) {
    return formatoError('Servicio temporalmente no disponible.', 503);
  }
  return null;
}

// Marca la respuesta como simulada. (HttpResponse.error() no lleva cabeceras:
// representa una falla de red.)
const marcar = (resolver) => async (info) => {
  const respuesta = await resolver(info);
  if (respuesta && respuesta.type !== 'error') respuesta.headers.set(CABECERA_MOCK, '1');
  return respuesta;
};

const errorREST = (mensaje, status) => HttpResponse.json({ mensaje }, { status });
// Una caída del servidor GraphQL no alcanza a producir una respuesta GraphQL:
// llega como texto plano con el código HTTP (como lo haría un proxy o gateway).
const errorGraphQL = (mensaje, status) => HttpResponse.text(mensaje, { status });

// El listado entrega lo necesario para las tarjetas; la ficha, también la descripción.
// Los ejercicios, repeticiones y calorías NO van por REST: los entrega GraphQL.
const resumen = ({ id, titulo, duracionMin, categoria, nivel, resumen: texto }) => ({
  id,
  titulo,
  duracionMin,
  categoria,
  nivel,
  resumen: texto,
});
const ficha = (e) => ({ ...resumen(e), descripcion: e.descripcion, objetivo: e.objetivo });

// Ejecuta cualquier consulta GraphQL contra el esquema simulado.
async function resolverGraphQL({ query, variables, operationName }) {
  const falla = await aplicarEscenario(`gql:${operationName}:${JSON.stringify(variables)}`, errorGraphQL);
  if (falla) return falla;
  // Como en un servidor GraphQL real: siempre 200, con "data" y/o "errors".
  return HttpResponse.json(await ejecutarGraphQL(query, variables));
}

export const handlers = [
  // ---------------- API REST ----------------
  http.get(
    '*/api/entrenamientos',
    marcar(async ({ request }) => {
      const falla = await aplicarEscenario(request.url, errorREST);
      if (falla) return falla;
      return HttpResponse.json(ENTRENAMIENTOS.map(resumen));
    })
  ),

  http.get(
    '*/api/entrenamientos/:id',
    marcar(async ({ request, params }) => {
      const falla = await aplicarEscenario(request.url, errorREST);
      if (falla) return falla;
      const entrenamiento = ENTRENAMIENTOS.find((e) => e.id === params.id);
      if (!entrenamiento) return errorREST(`No existe el entrenamiento "${params.id}".`, 404);
      return HttpResponse.json(ficha(entrenamiento));
    })
  ),

  // ---------------- API GraphQL ----------------
  // Las operaciones que usa la aplicación, por nombre (como en la guía)...
  graphql.query('DetalleEntrenamiento', marcar(resolverGraphQL)),
  graphql.query('ResumenPlan', marcar(resolverGraphQL)),
  // ...y cualquier otra consulta válida contra el mismo esquema.
  graphql.operation(marcar(resolverGraphQL)),
];
