// Estado global del plan semanal: reglas, persistencia y aviso flotante.
import { act, renderHook } from '@testing-library/react';
import { coreLunes, guardarPlan, hiitMiercoles, leerPlanGuardado } from '../../jest/utilidades';
import { PlanProvider, usePlan } from './PlanContext';

const core = { id: 'core-15', titulo: 'Core en 15 minutos', duracionMin: 15, categoria: 'Core', nivel: 'Principiante' };
const montar = () => renderHook(() => usePlan(), { wrapper: PlanProvider });

describe('PlanContext', () => {
  it('empieza vacío y agrega una sesión con los datos del entrenamiento', () => {
    const { result } = montar();
    expect(result.current.items).toEqual([]);

    let agregado;
    act(() => {
      agregado = result.current.agregar(core, 'Martes');
    });
    expect(agregado).toBe(true);
    expect(result.current.items).toEqual([
      {
        uid: 'core-15@Martes',
        entrenamientoId: 'core-15',
        titulo: 'Core en 15 minutos',
        duracionMin: 15,
        categoria: 'Core',
        dia: 'Martes',
        completado: false,
      },
    ]);
    expect(result.current.aviso.texto).toBe('«Core en 15 minutos» agregado a tu plan del martes.');
  });

  it('no repite el mismo entrenamiento en el mismo día, pero sí en otro', () => {
    const { result } = montar();
    act(() => {
      result.current.agregar(core, 'Lunes');
    });
    let repetido;
    act(() => {
      repetido = result.current.agregar(core, 'Lunes');
    });
    expect(repetido).toBe(false);
    expect(result.current.aviso.texto).toBe('«Core en 15 minutos» ya está en tu plan del lunes.');
    act(() => {
      result.current.agregar(core, 'Jueves');
    });
    expect(result.current.items.map((i) => i.dia)).toEqual(['Lunes', 'Jueves']);
  });

  it('dos clics seguidos (mismo render) tampoco duplican la sesión', () => {
    const { result } = montar();
    act(() => {
      result.current.agregar(core, 'Lunes');
      result.current.agregar(core, 'Lunes');
    });
    expect(result.current.items).toHaveLength(1);
  });

  it('marca y desmarca como completada, quita, reinicia la semana y vacía', () => {
    guardarPlan([coreLunes, hiitMiercoles]);
    const { result } = montar();

    act(() => result.current.alternarCompletado(coreLunes.uid));
    expect(result.current.items.map((i) => i.completado)).toEqual([true, false]);
    act(() => result.current.alternarCompletado(coreLunes.uid));
    expect(result.current.items[0].completado).toBe(false);

    act(() => result.current.alternarCompletado(hiitMiercoles.uid));
    act(() => result.current.reiniciarSemana());
    expect(result.current.items.every((i) => !i.completado)).toBe(true);

    act(() => result.current.quitar(coreLunes.uid));
    expect(result.current.items.map((i) => i.uid)).toEqual([hiitMiercoles.uid]);

    act(() => result.current.vaciar());
    expect(result.current.items).toEqual([]);
  });

  it('guarda cada cambio en localStorage y lo recupera al volver', () => {
    const primero = montar();
    act(() => {
      primero.result.current.agregar(core, 'Sábado');
    });
    expect(leerPlanGuardado()).toHaveLength(1);
    primero.unmount();

    const segundo = montar();
    expect(segundo.result.current.items[0]).toMatchObject({ entrenamientoId: 'core-15', dia: 'Sábado' });
  });

  it('descarta lo guardado que no tiene la forma esperada', () => {
    guardarPlan([
      coreLunes,
      { uid: 'x' },
      null,
      { ...hiitMiercoles, dia: 'Feriado' },
      { ...hiitMiercoles, completado: 'sí' },
    ]);
    const { result } = montar();
    expect(result.current.items).toEqual([coreLunes, { ...hiitMiercoles, completado: true }]);
  });

  it.each([
    ['un JSON roto', '{roto'],
    ['algo que no es lista', '{"a":1}'],
  ])('con %s en localStorage empieza vacío', (_caso, valor) => {
    localStorage.setItem('pulso-plan', valor);
    expect(montar().result.current.items).toEqual([]);
  });

  it('funciona aunque localStorage no permita guardar (modo privado)', () => {
    const espia = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    const { result } = montar();
    act(() => {
      result.current.agregar(core, 'Lunes');
    });
    expect(result.current.items).toHaveLength(1);
    espia.mockRestore();
  });

  it('el aviso se cierra solo a los 4 segundos o con cerrarAviso', () => {
    jest.useFakeTimers();
    try {
      const { result } = montar();
      act(() => {
        result.current.agregar(core, 'Lunes');
      });
      act(() => jest.advanceTimersByTime(3900));
      expect(result.current.aviso).not.toBeNull();
      act(() => jest.advanceTimersByTime(200));
      expect(result.current.aviso).toBeNull();

      act(() => {
        result.current.agregar(core, 'Martes');
      });
      act(() => result.current.cerrarAviso());
      expect(result.current.aviso).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it('usePlan fuera de <PlanProvider> explica el error', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => usePlan())).toThrow('usePlan debe usarse dentro de <PlanProvider>.');
    console.error.mockRestore();
  });
});
