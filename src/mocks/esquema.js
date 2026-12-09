// API GRAPHQL SIMULADA: esquema + resolvers.
// Los handlers de MSW reciben la consulta del frontend y la EJECUTAN contra
// este esquema con graphql-js, igual que lo haría un servidor real:
//   - la respuesta trae solo los campos que la consulta pidió;
//   - una consulta con un campo inexistente se rechaza con un error de validación;
//   - los errores de negocio (entrenamiento inexistente) viajan en "errors".
import { GraphQLError, buildSchema, graphql } from 'graphql';
import { ENTRENAMIENTOS, caloriasTotales } from './datos';

export const esquema = buildSchema(/* GraphQL */ `
  "Un ejercicio del entrenamiento: por repeticiones o por tiempo."
  type Ejercicio {
    id: ID!
    nombre: String!
    grupoMuscular: String!
    series: Int!
    "Repeticiones por serie (null si el ejercicio es por tiempo)."
    repeticiones: Int
    "Segundos por serie (null si el ejercicio es por repeticiones)."
    duracionSeg: Int
    descansoSeg: Int!
    "Calorías estimadas del ejercicio completo (todas sus series)."
    calorias: Int!
    indicacion: String!
  }

  "Detalle de un entrenamiento: lo que el listado REST no trae."
  type DetalleEntrenamiento {
    id: ID!
    equipamiento: [String!]!
    ejercicios: [Ejercicio!]!
    totalEjercicios: Int!
    totalSeries: Int!
    caloriasTotales: Int!
  }

  type Query {
    "Detalle de un entrenamiento. Error NOT_FOUND si el id no existe."
    detalleEntrenamiento(id: ID!): DetalleEntrenamiento!
    "Detalles de varios entrenamientos a la vez (los ids que no existen se omiten)."
    detallesEntrenamientos(ids: [ID!]!): [DetalleEntrenamiento!]!
  }
`);

function aDetalle(e) {
  return {
    id: e.id,
    equipamiento: e.equipamiento,
    ejercicios: e.ejercicios,
    totalEjercicios: e.ejercicios.length,
    totalSeries: e.ejercicios.reduce((total, x) => total + x.series, 0),
    caloriasTotales: caloriasTotales(e),
  };
}

// Resolvers: una función por campo de Query.
const raiz = {
  detalleEntrenamiento: ({ id }) => {
    const entrenamiento = ENTRENAMIENTOS.find((e) => e.id === id);
    if (!entrenamiento) {
      throw new GraphQLError(`No existe el entrenamiento "${id}".`, { extensions: { code: 'NOT_FOUND' } });
    }
    return aDetalle(entrenamiento);
  },
  detallesEntrenamientos: ({ ids }) =>
    ids
      .map((id) => ENTRENAMIENTOS.find((e) => e.id === id))
      .filter(Boolean)
      .map(aDetalle),
};

// Ejecuta una operación GraphQL y devuelve { data, errors } listo para enviar.
export function ejecutarGraphQL(consulta, variables) {
  return graphql({ schema: esquema, source: consulta, rootValue: raiz, variableValues: variables });
}
