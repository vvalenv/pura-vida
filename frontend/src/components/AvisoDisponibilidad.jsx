import { formatoPrecio } from '../functions/precios.js';

// Cartel que aparece al apretar "Buscar disponibilidad".
// tipo: 'cargando' | 'disponible' | 'no-disponible' | 'error'
export default function AvisoDisponibilidad({ aviso, casa }) {
  if (!aviso) return null;
  const { tipo, mensaje, cotizacion: c } = aviso;

  return (
    <div className={`aviso aviso-${tipo}`} role="status" aria-live="polite">
      <p className="aviso-titulo">{mensaje}</p>

      {tipo === 'disponible' && c && (
        <dl className="aviso-detalle">
          <div>
            <dt>{c.noches} {c.noches === 1 ? 'noche' : 'noches'} × {formatoPrecio.format(c.porNoche)}</dt>
            <dd>{formatoPrecio.format(c.subtotalBase)}</dd>
          </div>
          {c.adultosExtra > 0 && casa.extra_adult_price > 0 && (
            <div>
              <dt>
                {c.adultosExtra} {c.adultosExtra === 1 ? 'adulto adicional' : 'adultos adicionales'} ×{' '}
                {formatoPrecio.format(casa.extra_adult_price)} × {c.noches} {c.noches === 1 ? 'noche' : 'noches'}
              </dt>
              <dd>{formatoPrecio.format(c.subtotalAdultos)}</dd>
            </div>
          )}
          {c.menoresExtra > 0 && casa.extra_child_price > 0 && (
            <div>
              <dt>
                {c.menoresExtra} {c.menoresExtra === 1 ? 'menor adicional' : 'menores adicionales'} ×{' '}
                {formatoPrecio.format(casa.extra_child_price)} × {c.noches} {c.noches === 1 ? 'noche' : 'noches'}
              </dt>
              <dd>{formatoPrecio.format(c.subtotalMenores)}</dd>
            </div>
          )}
          <div className="aviso-total">
            <dt>Total</dt>
            <dd>{formatoPrecio.format(c.total)}</dd>
          </div>
        </dl>
      )}
    </div>
  );
}