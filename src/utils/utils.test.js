// Funciones puras: formato y reglas del plan semanal.
import { formatearDuracion, formatearNumero, formatearSegundos, plural } from './formato';
import { DIAS, agruparPorDia, describirEjercicio, diaDeHoy, resumirPlan } from './plan';

describe('formato', () => {
  it.each([
    [15, '15 min'],
    [60, '1 h'],
    [75, '1 h 15 min'],
    [120, '2 h'],
  ])('formatearDuracion(%i) → "%s"', (minutos, texto) => {
    expect(formatearDuracion(minutos)).toBe(texto);
  });

  it.each([
    [45, '45 s'],
    [60, '1 min'],
    [90, '1 min 30 s'],
    [480, '8 min'],
  ])('formatearSegundos(%i) → "%s"', (segundos, texto) => {
    expect(formatearSegundos(segundos)).toBe(texto);
  });

  it('separa los miles al estilo chileno y concuerda el plural', () => {
    expect(formatearNumero(1490)).toBe('1.490');
    expect(plural(1, 'ejercicio')).toBe('1 ejercicio');
    expect(plural(3, 'ejercicio')).toBe('3 ejercicios');
    expect(plural(2, 'sesión', 'sesiones')).toBe('2 sesiones');
  });
});

describe('describirEjercicio', () => {
  it('por repeticiones, por tiempo o solo series', () => {
    expect(describirEjercicio({ series: 4, repeticiones: 10, duracionSeg: null })).toBe('4 × 10 rep.');
    expect(describirEjercicio({ series: 6, repeticiones: null, duracionSeg: 60 })).toBe('6 × 1 min');
    expect(describirEjercicio({ series: 3, repeticiones: null, duracionSeg: 45 })).toBe('3 × 45 s');
    expect(describirEjercicio({ series: 1, repeticiones: null, duracionSeg: null })).toBe('1 serie');
    expect(describirEjercicio({ series: 2 })).toBe('2 series');
  });
});

describe('plan semanal', () => {
  const sesion = (entrenamientoId, dia, duracionMin, completado = false) => ({
    uid: `${entrenamientoId}@${dia}`,
    entrenamientoId,
    titulo: entrenamientoId,
    duracionMin,
    categoria: 'Cardio',
    dia,
    completado,
  });
  const items = [
    sesion('core-15', 'Viernes', 15, true),
    sesion('hiit-express', 'Lunes', 20),
    sesion('core-15', 'Lunes', 15, true),
  ];

  it('resume sesiones, progreso y minutos (sin calorías mientras no llegan)', () => {
    expect(resumirPlan(items)).toEqual({
      sesiones: 3,
      completadas: 2,
      progreso: 67,
      minutos: 50,
      minutosCompletados: 30,
      calorias: null,
      caloriasCompletadas: null,
    });
  });

  it('suma las calorías que entrega GraphQL (un id desconocido cuenta 0)', () => {
    const r = resumirPlan(items, { 'core-15': 50, 'hiit-express': 200 });
    expect(r).toMatchObject({ calorias: 300, caloriasCompletadas: 100 });
    expect(resumirPlan([sesion('otro', 'Lunes', 10)], {}).calorias).toBe(0);
  });

  it('un plan vacío tiene 0 % de progreso (no NaN)', () => {
    expect(resumirPlan([])).toMatchObject({ sesiones: 0, progreso: 0, minutos: 0 });
  });

  it('agrupa por día en el orden de la semana y omite los días libres', () => {
    const grupos = agruparPorDia(items);
    expect(grupos.map((g) => g.dia)).toEqual(['Lunes', 'Viernes']);
    expect(grupos[0].items.map((i) => i.entrenamientoId)).toEqual(['hiit-express', 'core-15']);
  });

  it('diaDeHoy convierte getDay (domingo = 0) a la semana que empieza el lunes', () => {
    expect(DIAS).toHaveLength(7);
    expect(diaDeHoy(new Date(2026, 11, 7))).toBe('Lunes'); //   Lunes 7 de diciembre de 2026
    expect(diaDeHoy(new Date(2026, 11, 13))).toBe('Domingo'); // Domingo 13
    expect(DIAS).toContain(diaDeHoy());
  });
});
