import { useState } from 'react';
import { totalPersonas, resumenHuespedes } from '../functions/precios.js';

// Campo "Huéspedes": un botón con el resumen que despliega tres contadores.
export default function SelectorHuespedes({ casa, valor, onChange }) {
  const [abierto, setAbierto] = useState(false);
  const lleno = totalPersonas(valor) >= casa.capacity;

  const filas = [
    { campo: 'adultos', titulo: 'Adultos', detalle: `${casa.adult_from_age} años o más`, min: 1 },
    { campo: 'menores', titulo: 'Menores', detalle: `${casa.child_free_under} a ${casa.adult_from_age - 1} años`, min: 0 },
    { campo: 'bebes', titulo: `Menores de ${casa.child_free_under} años`, detalle: 'Sin cargo', min: 0 },
  ];

  const cambiar = (campo, delta) => onChange({ ...valor, [campo]: valor[campo] + delta });

  return (
    <div className="huespedes">
      <button
        type="button"
        className="huespedes-btn"
        aria-expanded={abierto}
        onClick={() => setAbierto(!abierto)}
      >
        <span className="etiqueta">HUÉSPEDES</span>
        <span className="valor">{resumenHuespedes(valor, casa)}</span>
      </button>

      {abierto && (
        <div className="huespedes-panel">
          {filas.map(({ campo, titulo, detalle, min }) => (
            <div className="fila-huesped" key={campo}>
              <div>
                <strong>{titulo}</strong>
                <small>{detalle}</small>
              </div>
              <div className="stepper">
                <button
                  type="button"
                  aria-label={`Quitar ${titulo}`}
                  disabled={valor[campo] <= min}
                  onClick={() => cambiar(campo, -1)}
                >−</button>
                <span>{valor[campo]}</span>
                <button
                  type="button"
                  aria-label={`Agregar ${titulo}`}
                  disabled={lleno}
                  onClick={() => cambiar(campo, 1)}
                >+</button>
              </div>
            </div>
          ))}
          <small className="tope">Capacidad máxima: {casa.capacity} personas</small>
        </div>
      )}
    </div>
  );
}
