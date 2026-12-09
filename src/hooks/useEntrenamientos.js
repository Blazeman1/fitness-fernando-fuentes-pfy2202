import { obtenerEntrenamiento, obtenerEntrenamientos } from '../api/rest';
import { useApi } from './useApi';

// GET /api/entrenamientos
export const useEntrenamientos = () => useApi('entrenamientos', obtenerEntrenamientos);

// GET /api/entrenamientos/:id
export const useEntrenamiento = (id) => useApi(`entrenamientos/${id}`, () => obtenerEntrenamiento(id));
