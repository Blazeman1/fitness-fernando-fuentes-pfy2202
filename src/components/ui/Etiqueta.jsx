// Etiqueta de color para la categoría del entrenamiento (Cardio, Fuerza, ...).
const COLORES = {
  Cardio: 'bg-rose-50 text-rose-800 ring-rose-200',
  Fuerza: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  HIIT: 'bg-orange-50 text-orange-800 ring-orange-200',
  Core: 'bg-amber-50 text-amber-800 ring-amber-200',
  Flexibilidad: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
};
const NEUTRO = 'bg-slate-100 text-slate-700 ring-slate-200';

export default function Etiqueta({ tipo, children }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${COLORES[tipo] ?? NEUTRO}`}
    >
      {children ?? tipo}
    </span>
  );
}
