// Nivel de dificultad con tres barras. El texto es lo que lee un lector de pantalla.
const ALTURAS = ['h-2', 'h-3', 'h-4'];
const POSICION = { Principiante: 1, Intermedio: 2, Avanzado: 3 };

export default function Nivel({ nivel }) {
  const valor = POSICION[nivel] ?? 0;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-stone-600">
      <span aria-hidden="true" className="inline-flex items-end gap-0.5">
        {ALTURAS.map((altura, i) => (
          <span key={altura} className={`w-1 rounded-sm ${altura} ${i < valor ? 'bg-marca-600' : 'bg-fondo-300'}`} />
        ))}
      </span>
      {nivel}
    </span>
  );
}
