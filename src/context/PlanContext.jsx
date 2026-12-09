// EL PLAN SEMANAL DEL USUARIO: qué entrenamiento hace cada día y cuáles ya completó.
// Estado global con useState (Context) y persistencia en localStorage con useEffect.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DIAS } from '../utils/plan';

export const CLAVE_PLAN = 'pulso-plan';

// Solo se aceptan sesiones con la forma esperada: un localStorage editado a
// mano o de una versión anterior no debe romper la aplicación.
const esSesion = (i) =>
  i &&
  typeof i.uid === 'string' &&
  typeof i.entrenamientoId === 'string' &&
  typeof i.titulo === 'string' &&
  Number.isFinite(i.duracionMin) &&
  DIAS.includes(i.dia);

// localStorage puede no existir o lanzar error (Safari con cookies bloqueadas,
// modos privados): todo acceso va dentro de try/catch.
function leerGuardado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_PLAN));
    return Array.isArray(guardado) ? guardado.filter(esSesion).map((i) => ({ ...i, completado: !!i.completado })) : [];
  } catch {
    return [];
  }
}

const PlanContext = createContext(null);

export function PlanProvider({ children }) {
  const [items, setItems] = useState(leerGuardado);
  const [aviso, setAviso] = useState(null); // { id, texto }

  // Cada cambio del plan se guarda para no perderlo al recargar.
  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_PLAN, JSON.stringify(items));
    } catch {
      /* Sin almacenamiento: el plan dura mientras la pestaña esté abierta. */
    }
  }, [items]);

  // El aviso flotante se cierra solo a los 4 segundos.
  useEffect(() => {
    if (!aviso) return undefined;
    const temporizador = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(temporizador);
  }, [aviso]);

  const avisar = useCallback((texto) => setAviso({ id: Date.now(), texto }), []);

  // Agrega un entrenamiento a un día. El mismo entrenamiento no se repite en el
  // mismo día; devuelve false en ese caso para que la vista lo explique.
  const agregar = useCallback(
    (entrenamiento, dia) => {
      const uid = `${entrenamiento.id}@${dia}`;
      if (items.some((i) => i.uid === uid)) {
        avisar(`«${entrenamiento.titulo}» ya está en tu plan del ${dia.toLowerCase()}.`);
        return false;
      }
      const { id, titulo, duracionMin, categoria } = entrenamiento;
      // La revisión se repite dentro del actualizador: dos clics muy seguidos
      // ven el mismo "items" y no deben duplicar la sesión.
      setItems((actual) =>
        actual.some((i) => i.uid === uid)
          ? actual
          : [...actual, { uid, entrenamientoId: id, titulo, duracionMin, categoria, dia, completado: false }]
      );
      avisar(`«${titulo}» agregado a tu plan del ${dia.toLowerCase()}.`);
      return true;
    },
    [items, avisar]
  );

  const valor = useMemo(
    () => ({
      items,
      aviso,
      agregar,
      cerrarAviso: () => setAviso(null),
      alternarCompletado: (uid) =>
        setItems((actual) => actual.map((i) => (i.uid === uid ? { ...i, completado: !i.completado } : i))),
      quitar: (uid) => setItems((actual) => actual.filter((i) => i.uid !== uid)),
      reiniciarSemana: () => setItems((actual) => actual.map((i) => ({ ...i, completado: false }))),
      vaciar: () => setItems([]),
    }),
    [items, aviso, agregar]
  );

  return <PlanContext.Provider value={valor}>{children}</PlanContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlan() {
  const contexto = useContext(PlanContext);
  if (!contexto) throw new Error('usePlan debe usarse dentro de <PlanProvider>.');
  return contexto;
}
