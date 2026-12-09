// REGLAS DEL PLAN SEMANAL (funciones puras: fáciles de probar con Jest).
import { formatearSegundos } from './formato';

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

// "4 × 10 rep." o "6 × 1 min" (si el ejercicio es por tiempo).
export function describirEjercicio({ series, repeticiones, duracionSeg }) {
  if (repeticiones != null) return `${series} × ${repeticiones} rep.`;
  if (duracionSeg != null) return `${series} × ${formatearSegundos(duracionSeg)}`;
  return `${series} ${series === 1 ? 'serie' : 'series'}`;
}

// Totales del plan. "calorias" es un mapa id → kcal que entrega GraphQL; si
// aún no llega (o falló), las calorías quedan en null y la vista lo indica.
export function resumirPlan(items, calorias = null) {
  const completados = items.filter((i) => i.completado);
  const sumarMinutos = (lista) => lista.reduce((t, i) => t + i.duracionMin, 0);
  const sumarCalorias = (lista) =>
    calorias ? lista.reduce((t, i) => t + (calorias[i.entrenamientoId] ?? 0), 0) : null;

  return {
    sesiones: items.length,
    completadas: completados.length,
    progreso: items.length ? Math.round((completados.length / items.length) * 100) : 0,
    minutos: sumarMinutos(items),
    minutosCompletados: sumarMinutos(completados),
    calorias: sumarCalorias(items),
    caloriasCompletadas: sumarCalorias(completados),
  };
}

// Agrupa las sesiones por día, en el orden de la semana (solo los días con sesiones).
export function agruparPorDia(items) {
  return DIAS.map((dia) => ({ dia, items: items.filter((i) => i.dia === dia) })).filter((g) => g.items.length > 0);
}

// Día sugerido al agregar: el de hoy (getDay: 0 = domingo).
export const diaDeHoy = (fecha = new Date()) => DIAS[(fecha.getDay() + 6) % 7];
