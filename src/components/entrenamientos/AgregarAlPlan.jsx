import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePlan } from '../../context/PlanContext';
import { DIAS, diaDeHoy } from '../../utils/plan';

// Formulario para sumar el entrenamiento al plan semanal en el día elegido.
export default function AgregarAlPlan({ entrenamiento }) {
  const { items, agregar } = usePlan();
  const [dia, setDia] = useState(diaDeHoy);
  const idSelect = useId();

  const diasDelEntrenamiento = items.filter((i) => i.entrenamientoId === entrenamiento.id).map((i) => i.dia);
  const yaEsta = diasDelEntrenamiento.includes(dia);

  const enviar = (evento) => {
    evento.preventDefault();
    agregar(entrenamiento, dia);
  };

  return (
    <form onSubmit={enviar} aria-label="Agregar a mi plan" className="tarjeta space-y-3 p-5">
      <h2 className="text-lg font-bold">Agregar a mi plan</h2>
      <label htmlFor={idSelect} className="block text-sm text-stone-700">
        Día de la semana
      </label>
      <select id={idSelect} value={dia} onChange={(e) => setDia(e.target.value)} className="campo">
        {DIAS.map((d) => (
          <option key={d} value={d}>
            {d}
          </option>
        ))}
      </select>
      <button type="submit" className="btn-primario w-full" disabled={yaEsta}>
        {yaEsta ? `Ya está el ${dia.toLowerCase()}` : 'Agregar al plan'}
      </button>
      {diasDelEntrenamiento.length > 0 && (
        <p className="text-sm text-stone-600">
          En tu plan: {diasDelEntrenamiento.join(', ')}.{' '}
          <Link to="/mi-plan" className="font-semibold text-marca-700 underline underline-offset-2">
            Ver mi plan
          </Link>
        </p>
      )}
    </form>
  );
}
