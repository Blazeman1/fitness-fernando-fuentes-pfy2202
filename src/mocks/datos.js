// "BASE DE DATOS" DEL BACKEND SIMULADO.
// El frontend nunca importa este archivo: conoce los entrenamientos solo a
// través de la API REST (listado y ficha) y de la API GraphQL (ejercicios,
// repeticiones y calorías).

export const CATEGORIAS = ['Cardio', 'Fuerza', 'HIIT', 'Core', 'Flexibilidad'];
export const NIVELES = ['Principiante', 'Intermedio', 'Avanzado'];

// Ejercicio: series × repeticiones, o series × segundos si es por tiempo.
const ej = (id, nombre, grupoMuscular, series, { reps = null, seg = null, descanso = 30, kcal, indicacion }) => ({
  id,
  nombre,
  grupoMuscular,
  series,
  repeticiones: reps,
  duracionSeg: seg,
  descansoSeg: descanso,
  calorias: kcal,
  indicacion,
});

export const ENTRENAMIENTOS = [
  {
    id: 'carrera-intervalos',
    titulo: 'Carrera por intervalos',
    duracionMin: 30,
    categoria: 'Cardio',
    nivel: 'Intermedio',
    resumen: 'Alterna trote suave y tramos rápidos para mejorar tu resistencia.',
    descripcion:
      'Una sesión de carrera que combina trote suave con seis tramos a ritmo alto. Mejora la capacidad aeróbica y la velocidad sin necesidad de correr durante una hora.',
    objetivo: 'Resistencia y velocidad',
    equipamiento: ['Zapatillas de running', 'Reloj o cronómetro'],
    ejercicios: [
      ej('ci-1', 'Trote de calentamiento', 'Piernas', 1, {
        seg: 480,
        descanso: 0,
        kcal: 70,
        indicacion: 'Ritmo cómodo, puedes conversar.',
      }),
      ej('ci-2', 'Tramo rápido', 'Piernas', 6, {
        seg: 60,
        descanso: 90,
        kcal: 120,
        indicacion: 'Al 85 % de tu esfuerzo máximo.',
      }),
      ej('ci-3', 'Trote de recuperación', 'Piernas', 6, {
        seg: 90,
        descanso: 0,
        kcal: 80,
        indicacion: 'Baja el ritmo hasta recuperar el aliento.',
      }),
      ej('ci-4', 'Vuelta a la calma', 'Piernas', 1, {
        seg: 300,
        descanso: 0,
        kcal: 30,
        indicacion: 'Camina y estira suavemente.',
      }),
    ],
  },
  {
    id: 'fuerza-tren-superior',
    titulo: 'Fuerza: tren superior',
    duracionMin: 45,
    categoria: 'Fuerza',
    nivel: 'Intermedio',
    resumen: 'Pecho, espalda, hombros y brazos con mancuernas.',
    descripcion:
      'Rutina de fuerza para el tren superior con ejercicios compuestos y de aislamiento. Pensada para hacerse con un par de mancuernas y un banco.',
    objetivo: 'Fuerza y masa muscular',
    equipamiento: ['Mancuernas', 'Banco plano'],
    ejercicios: [
      ej('fs-1', 'Press de banca con mancuernas', 'Pecho', 4, {
        reps: 10,
        descanso: 90,
        kcal: 45,
        indicacion: 'Baja controlado hasta la altura del pecho.',
      }),
      ej('fs-2', 'Remo con mancuerna', 'Espalda', 4, {
        reps: 12,
        descanso: 60,
        kcal: 40,
        indicacion: 'Lleva el codo hacia la cadera.',
      }),
      ej('fs-3', 'Press militar sentado', 'Hombros', 3, {
        reps: 10,
        descanso: 75,
        kcal: 35,
        indicacion: 'Espalda apoyada, sin arquear la zona lumbar.',
      }),
      ej('fs-4', 'Curl de bíceps', 'Brazos', 3, {
        reps: 12,
        descanso: 45,
        kcal: 25,
        indicacion: 'Codos pegados al cuerpo.',
      }),
      ej('fs-5', 'Extensión de tríceps', 'Brazos', 3, {
        reps: 12,
        descanso: 45,
        kcal: 25,
        indicacion: 'Mueve solo el antebrazo.',
      }),
    ],
  },
  {
    id: 'piernas-gluteos',
    titulo: 'Piernas y glúteos',
    duracionMin: 50,
    categoria: 'Fuerza',
    nivel: 'Avanzado',
    resumen: 'Sentadillas, peso muerto y zancadas con carga.',
    descripcion:
      'Sesión exigente para el tren inferior con ejercicios básicos de fuerza. Requiere técnica previa en sentadilla y peso muerto.',
    objetivo: 'Fuerza del tren inferior',
    equipamiento: ['Barra', 'Discos', 'Mancuernas'],
    ejercicios: [
      ej('pg-1', 'Sentadilla con barra', 'Cuádriceps', 5, {
        reps: 8,
        descanso: 120,
        kcal: 70,
        indicacion: 'Rodillas en la línea de los pies.',
      }),
      ej('pg-2', 'Peso muerto rumano', 'Isquiotibiales', 4, {
        reps: 10,
        descanso: 90,
        kcal: 60,
        indicacion: 'Espalda neutra, cadera hacia atrás.',
      }),
      ej('pg-3', 'Zancadas con mancuernas', 'Glúteos', 3, {
        reps: 12,
        descanso: 60,
        kcal: 50,
        indicacion: '12 repeticiones por pierna.',
      }),
      ej('pg-4', 'Puente de glúteo', 'Glúteos', 3, {
        reps: 15,
        descanso: 45,
        kcal: 30,
        indicacion: 'Aprieta arriba un segundo.',
      }),
      ej('pg-5', 'Elevación de talones', 'Pantorrillas', 4, {
        reps: 20,
        descanso: 30,
        kcal: 20,
        indicacion: 'Rango completo, sin rebotes.',
      }),
    ],
  },
  {
    id: 'hiit-express',
    titulo: 'HIIT exprés de 20 minutos',
    duracionMin: 20,
    categoria: 'HIIT',
    nivel: 'Avanzado',
    resumen: 'Cuatro rondas de alta intensidad con el peso del cuerpo.',
    descripcion:
      'Circuito de intervalos de alta intensidad: 40 segundos de trabajo y 20 de descanso. Quema muchas calorías en poco tiempo.',
    objetivo: 'Acondicionamiento y quema de calorías',
    equipamiento: ['Esterilla'],
    ejercicios: [
      ej('hx-1', 'Burpees', 'Cuerpo completo', 4, {
        seg: 40,
        descanso: 20,
        kcal: 60,
        indicacion: 'Salto explosivo al final.',
      }),
      ej('hx-2', 'Escaladores', 'Core', 4, {
        seg: 40,
        descanso: 20,
        kcal: 45,
        indicacion: 'Cadera baja y ritmo constante.',
      }),
      ej('hx-3', 'Sentadilla con salto', 'Piernas', 4, {
        seg: 40,
        descanso: 20,
        kcal: 55,
        indicacion: 'Aterriza suave, con rodillas flexionadas.',
      }),
      ej('hx-4', 'Jumping jacks', 'Cuerpo completo', 4, {
        seg: 40,
        descanso: 20,
        kcal: 40,
        indicacion: 'Brazos completamente extendidos.',
      }),
    ],
  },
  {
    id: 'yoga-matinal',
    titulo: 'Yoga para empezar el día',
    duracionMin: 25,
    categoria: 'Flexibilidad',
    nivel: 'Principiante',
    resumen: 'Posturas suaves para despertar el cuerpo y respirar mejor.',
    descripcion:
      'Secuencia de yoga suave para la mañana. Moviliza la columna, abre caderas y hombros, y termina con respiración consciente.',
    objetivo: 'Movilidad y relajación',
    equipamiento: ['Esterilla'],
    ejercicios: [
      ej('ym-1', 'Saludo al sol', 'Cuerpo completo', 3, {
        seg: 120,
        descanso: 15,
        kcal: 25,
        indicacion: 'Coordina cada movimiento con la respiración.',
      }),
      ej('ym-2', 'Perro boca abajo', 'Espalda', 3, {
        seg: 45,
        descanso: 15,
        kcal: 10,
        indicacion: 'Talones hacia el suelo.',
      }),
      ej('ym-3', 'Guerrero II', 'Piernas', 2, { seg: 60, descanso: 15, kcal: 15, indicacion: 'Un minuto por lado.' }),
      ej('ym-4', 'Postura del niño', 'Espalda', 1, {
        seg: 120,
        descanso: 0,
        kcal: 5,
        indicacion: 'Respira lento y profundo.',
      }),
    ],
  },
  {
    id: 'core-15',
    titulo: 'Core en 15 minutos',
    duracionMin: 15,
    categoria: 'Core',
    nivel: 'Principiante',
    resumen: 'Abdomen y zona lumbar sin equipamiento.',
    descripcion:
      'Rutina corta para fortalecer el abdomen y la zona lumbar. Ideal para hacer al final de otro entrenamiento o en días con poco tiempo.',
    objetivo: 'Estabilidad del tronco',
    equipamiento: ['Esterilla'],
    ejercicios: [
      ej('c15-1', 'Plancha frontal', 'Abdomen', 3, {
        seg: 30,
        descanso: 30,
        kcal: 15,
        indicacion: 'Cuerpo en línea recta.',
      }),
      ej('c15-2', 'Crunch abdominal', 'Abdomen', 3, {
        reps: 15,
        descanso: 30,
        kcal: 15,
        indicacion: 'Sube con el abdomen, no con el cuello.',
      }),
      ej('c15-3', 'Bird dog', 'Lumbar', 3, {
        reps: 10,
        descanso: 30,
        kcal: 10,
        indicacion: 'Brazo y pierna contrarios.',
      }),
      ej('c15-4', 'Plancha lateral', 'Oblicuos', 2, {
        seg: 25,
        descanso: 20,
        kcal: 10,
        indicacion: '25 segundos por lado.',
      }),
    ],
  },
  {
    id: 'bicicleta-resistencia',
    titulo: 'Bicicleta de resistencia',
    duracionMin: 60,
    categoria: 'Cardio',
    nivel: 'Intermedio',
    resumen: 'Una hora de pedaleo a ritmo constante con subidas.',
    descripcion:
      'Entrenamiento largo en bicicleta (estática o de ruta) con bloques de subida. Mejora la base aeróbica y la resistencia de las piernas.',
    objetivo: 'Base aeróbica',
    equipamiento: ['Bicicleta o bicicleta estática'],
    ejercicios: [
      ej('br-1', 'Pedaleo suave', 'Piernas', 1, {
        seg: 600,
        descanso: 0,
        kcal: 90,
        indicacion: 'Cadencia alta y poca resistencia.',
      }),
      ej('br-2', 'Bloque de subida', 'Piernas', 4, {
        seg: 480,
        descanso: 120,
        kcal: 360,
        indicacion: 'Resistencia alta, cadencia de 70 rpm.',
      }),
      ej('br-3', 'Pedaleo de recuperación', 'Piernas', 1, {
        seg: 300,
        descanso: 0,
        kcal: 40,
        indicacion: 'Suelta las piernas.',
      }),
    ],
  },
  {
    id: 'cuerpo-completo-inicial',
    titulo: 'Cuerpo completo para principiantes',
    duracionMin: 35,
    categoria: 'Fuerza',
    nivel: 'Principiante',
    resumen: 'Los movimientos básicos para empezar a entrenar fuerza.',
    descripcion:
      'Una rutina de cuerpo completo con el peso del cuerpo. Enseña los patrones básicos de movimiento: empujar, tirar, sentarse y estabilizar.',
    objetivo: 'Aprender la técnica y ganar fuerza',
    equipamiento: ['Esterilla', 'Silla firme'],
    ejercicios: [
      ej('cc-1', 'Sentadilla a la silla', 'Piernas', 3, {
        reps: 12,
        descanso: 60,
        kcal: 30,
        indicacion: 'Toca la silla y vuelve a subir.',
      }),
      ej('cc-2', 'Flexiones con rodillas apoyadas', 'Pecho', 3, {
        reps: 10,
        descanso: 60,
        kcal: 25,
        indicacion: 'Cuerpo recto desde las rodillas.',
      }),
      ej('cc-3', 'Remo con toalla', 'Espalda', 3, {
        reps: 12,
        descanso: 60,
        kcal: 20,
        indicacion: 'Tira de una toalla sujeta a una puerta.',
      }),
      ej('cc-4', 'Plancha frontal', 'Abdomen', 3, {
        seg: 20,
        descanso: 40,
        kcal: 15,
        indicacion: 'Aguanta sin dejar caer la cadera.',
      }),
    ],
  },
  {
    id: 'tabata-cardio',
    titulo: 'Tabata cardio',
    duracionMin: 16,
    categoria: 'HIIT',
    nivel: 'Intermedio',
    resumen: 'Bloques de 20 segundos a tope y 10 de descanso.',
    descripcion:
      'Cuatro bloques Tabata de cuatro minutos cada uno. Cada bloque son 8 rondas de 20 segundos de trabajo y 10 de descanso.',
    objetivo: 'Capacidad anaeróbica',
    equipamiento: ['Esterilla'],
    ejercicios: [
      ej('tc-1', 'Skipping', 'Piernas', 8, {
        seg: 20,
        descanso: 10,
        kcal: 45,
        indicacion: 'Rodillas a la altura de la cadera.',
      }),
      ej('tc-2', 'Escaladores', 'Core', 8, {
        seg: 20,
        descanso: 10,
        kcal: 40,
        indicacion: 'Ritmo rápido y constante.',
      }),
      ej('tc-3', 'Saltos laterales', 'Piernas', 8, {
        seg: 20,
        descanso: 10,
        kcal: 40,
        indicacion: 'Aterriza sobre la punta de los pies.',
      }),
      ej('tc-4', 'Burpees', 'Cuerpo completo', 8, {
        seg: 20,
        descanso: 10,
        kcal: 55,
        indicacion: 'Sin pausa entre repeticiones.',
      }),
    ],
  },
  {
    id: 'movilidad-espalda',
    titulo: 'Movilidad para la espalda',
    duracionMin: 20,
    categoria: 'Flexibilidad',
    nivel: 'Principiante',
    resumen: 'Libera tensión después de muchas horas sentado.',
    descripcion:
      'Ejercicios suaves de movilidad para la columna y los hombros. Recomendado para quienes trabajan muchas horas frente al computador.',
    objetivo: 'Aliviar la tensión y mejorar la postura',
    equipamiento: ['Esterilla'],
    ejercicios: [
      ej('me-1', 'Gato-camello', 'Espalda', 3, {
        reps: 10,
        descanso: 15,
        kcal: 8,
        indicacion: 'Movimiento lento, vértebra por vértebra.',
      }),
      ej('me-2', 'Rotación torácica', 'Espalda', 2, {
        reps: 8,
        descanso: 15,
        kcal: 6,
        indicacion: '8 repeticiones por lado.',
      }),
      ej('me-3', 'Estiramiento de pecho en la pared', 'Pecho', 2, {
        seg: 45,
        descanso: 15,
        kcal: 4,
        indicacion: 'Sin forzar el hombro.',
      }),
      ej('me-4', 'Rodillas al pecho', 'Lumbar', 2, {
        seg: 60,
        descanso: 15,
        kcal: 4,
        indicacion: 'Respira y relaja la zona lumbar.',
      }),
    ],
  },
  {
    id: 'core-acero',
    titulo: 'Core de acero',
    duracionMin: 30,
    categoria: 'Core',
    nivel: 'Avanzado',
    resumen: 'Estabilidad y fuerza del tronco con variantes exigentes.',
    descripcion:
      'Rutina avanzada de abdomen y zona media con ejercicios anti-rotación y de control. Requiere buena base de fuerza.',
    objetivo: 'Fuerza y control del tronco',
    equipamiento: ['Esterilla', 'Rueda abdominal'],
    ejercicios: [
      ej('ca-1', 'Rueda abdominal', 'Abdomen', 4, {
        reps: 10,
        descanso: 60,
        kcal: 35,
        indicacion: 'No dejes caer la cadera.',
      }),
      ej('ca-2', 'Elevación de piernas colgado', 'Abdomen', 4, {
        reps: 12,
        descanso: 60,
        kcal: 35,
        indicacion: 'Sin balanceo.',
      }),
      ej('ca-3', 'Plancha con toque de hombro', 'Core', 3, {
        reps: 20,
        descanso: 45,
        kcal: 25,
        indicacion: 'Cadera quieta al tocar.',
      }),
      ej('ca-4', 'Hollow hold', 'Abdomen', 3, {
        seg: 40,
        descanso: 45,
        kcal: 20,
        indicacion: 'Zona lumbar pegada al suelo.',
      }),
      ej('ca-5', 'Russian twist con peso', 'Oblicuos', 3, {
        reps: 20,
        descanso: 45,
        kcal: 25,
        indicacion: '10 por lado, con control.',
      }),
    ],
  },
  {
    id: 'caminata-rapida',
    titulo: 'Caminata rápida',
    duracionMin: 40,
    categoria: 'Cardio',
    nivel: 'Principiante',
    resumen: 'Cardio de bajo impacto para cualquier día.',
    descripcion:
      'Caminata a paso rápido con dos tramos en subida o escaleras. Bajo impacto para las articulaciones y fácil de sumar a la rutina.',
    objetivo: 'Salud cardiovascular',
    equipamiento: ['Zapatillas cómodas'],
    ejercicios: [
      ej('cr-1', 'Caminata a paso vivo', 'Piernas', 1, {
        seg: 1500,
        descanso: 0,
        kcal: 130,
        indicacion: 'Que te cueste un poco conversar.',
      }),
      ej('cr-2', 'Subida o escaleras', 'Piernas', 2, {
        seg: 300,
        descanso: 60,
        kcal: 70,
        indicacion: 'Mantén el ritmo en la subida.',
      }),
      ej('cr-3', 'Caminata suave', 'Piernas', 1, {
        seg: 300,
        descanso: 0,
        kcal: 20,
        indicacion: 'Baja las pulsaciones.',
      }),
    ],
  },
];

// Calorías totales = suma de las calorías de cada ejercicio (ya multiplicadas por sus series).
export const caloriasTotales = (entrenamiento) => entrenamiento.ejercicios.reduce((total, e) => total + e.calorias, 0);
