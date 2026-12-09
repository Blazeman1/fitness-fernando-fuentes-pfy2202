// FORMATO de duraciones, cantidades y plurales.

// 45 → "45 min" · 60 → "1 h" · 75 → "1 h 15 min"
export function formatearDuracion(minutos) {
  if (minutos < 60) return `${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

// 45 → "45 s" · 90 → "1 min 30 s" · 300 → "5 min"
export function formatearSegundos(segundos) {
  if (segundos < 60) return `${segundos} s`;
  const min = Math.floor(segundos / 60);
  const s = segundos % 60;
  return s ? `${min} min ${s} s` : `${min} min`;
}

const numero = new Intl.NumberFormat('es-CL');
export const formatearNumero = (n) => numero.format(n);

export const plural = (n, singular, varios = `${singular}s`) => `${n} ${n === 1 ? singular : varios}`;
