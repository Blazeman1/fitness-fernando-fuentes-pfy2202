// CLIENTE GRAPHQL (Apollo Client): ejercicios, repeticiones y calorías.
import { ApolloClient, ApolloLink, HttpLink, InMemoryCache, gql } from '@apollo/client';
import { RetryLink } from '@apollo/client/link/retry';
import { URL_GRAPHQL } from '../config';
import { ApiError } from './errores';
import { fetchConTiempo } from './transporte';

// Detalle completo para la ficha de un entrenamiento.
export const DETALLE_ENTRENAMIENTO = gql`
  query DetalleEntrenamiento($id: ID!) {
    detalleEntrenamiento(id: $id) {
      id
      equipamiento
      totalEjercicios
      totalSeries
      caloriasTotales
      ejercicios {
        id
        nombre
        grupoMuscular
        series
        repeticiones
        duracionSeg
        descansoSeg
        calorias
        indicacion
      }
    }
  }
`;

// Para "Mi plan" basta con las calorías de cada entrenamiento: GraphQL permite
// pedir solo ese campo, de varios entrenamientos, en una sola petición.
export const RESUMEN_PLAN = gql`
  query ResumenPlan($ids: [ID!]!) {
    detallesEntrenamientos(ids: $ids) {
      id
      caloriasTotales
    }
  }
`;

export function crearClienteGraphQL({ uri = URL_GRAPHQL } = {}) {
  return new ApolloClient({
    link: ApolloLink.from([
      // Reintenta fallas de red y respuestas 5xx (no los errores de la consulta
      // ni el tiempo agotado: eso haría esperar otros 8 s sin aviso).
      new RetryLink({
        delay: { initial: 400, max: 1600, jitter: false },
        attempts: { max: 3, retryIf: (error) => !!error && !(error instanceof ApiError && error.tipo === 'tiempo') },
      }),
      new HttpLink({ uri, fetch: (url, opciones) => fetchConTiempo(url, opciones) }),
    ]),
    // Caché normalizada: cada DetalleEntrenamiento se guarda por su id. Al volver
    // a una ficha ya vista, Apollo responde desde la caché sin pedir de nuevo.
    cache: new InMemoryCache(),
  });
}
