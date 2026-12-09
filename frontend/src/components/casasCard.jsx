import { useState, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { iconoPara } from '../functions/iconos.js';
import SelectorHuespedes from './SelectorHuespedes';
import AvisoDisponibilidad from './AvisoDisponibilidad';
import { calcularExtraPorNoche, calcularTotal, contarNoches, formatoPrecio } from '../functions/precios.js';
import '../styles/card-casas.css';

// Número que se usa si la casa no tiene uno cargado en la base (properties.whatsapp)
const WHATSAPP_POR_DEFECTO = '5492235281095';

const capitalizar = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const hoy = new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD en hora local

// Suma días a una fecha 'YYYY-MM-DD' en hora local (evita desfases por zona horaria)
function addDaysToDateInput(dateStr, daysToAdd) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + Number(daysToAdd || 0));
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function CasaCard({ casa }) {
  // Estado del buscador (parte interactiva)
  const [llegada, setLlegada] = useState('');
  const [salida, setSalida] = useState('');
  const [huespedes, setHuespedes] = useState({ adultos: Math.min(2, casa.capacity), menores: 0, bebes: 0 });
  const [aviso, setAviso] = useState(null); // cartel de resultado
  const dialogRef = useRef(null);
  const abrirGaleria = () => dialogRef.current?.showModal();
  const cerrarGaleria = () => dialogRef.current?.close();

  // Si el visitante cambia algo, el cartel anterior queda desactualizado: se oculta.
  const editar = (setter) => (valor) => {
    setter(valor);
    setAviso(null);
  };

  const imagenes = casa.images ?? [];
  const amenities = casa.amenities ?? [];

  // Si en las primeras posiciones hay un video, no lo uses como foto de la portada
  const fotos = imagenes.filter((i) => i.type !== 'video').slice(0, 2);
  const destacadas = amenities.filter((a) => a.is_highlight);
  const parrafos = casa.description.split('\n\n');
  const hayAdicionales = casa.extra_adult_price > 0 || casa.extra_child_price > 0;
  const extra = calcularExtraPorNoche(casa, huespedes);
  const whatsappUrl = `https://wa.me/${casa.whatsapp ?? WHATSAPP_POR_DEFECTO}?text=${encodeURIComponent(
    `Hola! Quiero consultar por ${casa.name}`
  )}`;

  // Salida: mínimo = llegada + noches mínimas de la casa
  const minNights = Number(casa?.min_nights) || 1;
  const minSalida = llegada ? addDaysToDateInput(llegada, minNights) : hoy;

  const handleLlegadaChange = (e) => {
    const nuevaLlegada = e.target.value;
    setLlegada(nuevaLlegada);
    if (nuevaLlegada) {
      const nuevaMinSalida = addDaysToDateInput(nuevaLlegada, minNights);
      if (!salida || salida < nuevaMinSalida) setSalida(nuevaMinSalida);
    }
    setAviso(null);
  };

  const buscar = async () => {
    // 1) Validaciones en el navegador
    if (!llegada || !salida) {
      return setAviso({ tipo: 'error', mensaje: 'Elegí las fechas de llegada y salida.' });
    }
    const noches = contarNoches(llegada, salida);
    if (noches < 1) {
      return setAviso({ tipo: 'error', mensaje: 'La salida tiene que ser posterior a la llegada.' });
    }
    if (noches < casa.min_nights) {
      return setAviso({ tipo: 'error', mensaje: `La estadía mínima es de ${casa.min_nights} noches.` });
    }

    // 2) Disponibilidad: es lo único que se consulta al servidor
    setAviso({ tipo: 'cargando', mensaje: 'Consultando disponibilidad…' });
    try {
      const res = await fetch(`/api/casas/${casa.slug}/disponibilidad?llegada=${llegada}&salida=${salida}`);
      if (!res.ok) throw new Error('Respuesta no válida');
      const { disponible } = await res.json();

      if (!disponible) {
        return setAviso({
          tipo: 'no-disponible',
          mensaje: 'No hay disponibilidad en esas fechas. Probá con otras fechas.',
        });
      }

      // 3) Precio: se calcula acá, sin base de datos
      if (casa.price_from > 0) {
        setAviso({
          tipo: 'disponible',
          mensaje: '¡Está disponible en esas fechas!',
          cotizacion: calcularTotal(casa, huespedes, noches),
        });
      } else {
        setAviso({
          tipo: 'disponible',
          mensaje: '¡Está disponible en esas fechas! Consultanos por WhatsApp el precio.',
        });
      }
    } catch {
      setAviso({ tipo: 'error', mensaje: 'No pudimos consultar la disponibilidad. Probá de nuevo.' });
    }
  };

  return (
    <article className="casa">
      <div className="casa-barra">
        <div><strong>Capacidad</strong>Hasta {casa.capacity} personas</div>
        {casa.rooms && <div><strong>Ambientes</strong>{casa.rooms} ambientes</div>}
        {casa.bathroom_type && <div><strong>Baño</strong>{capitalizar(casa.bathroom_type)}</div>}
      </div>

      <div className="casa-grid">
        {/* Título y descripción */}
        <div className="casa-texto">
          <h2 className="casa-titulo">{casa.name}</h2>
          <p>{casa.summary}</p>
          {parrafos.map((p, i) => <p key={i}>{p}</p>)}
        </div>

        {/* Incluye */}
        {destacadas.length > 0 && (
          <div className="casa-incluye">
            <h3>Incluye:</h3>
            <ul>
              {destacadas.map((a) => (
                <li key={a.name}>
                  <FontAwesomeIcon icon={iconoPara(a.icon)} /> {a.name}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Fotos */}
        <div className="casa-fotos">
          {fotos.map((f) => <img key={f.url} src={f.url} alt={f.alt ?? casa.name} />)}
          {imagenes.length > 0 && (
            <button type="button" className="btn-galeria" onClick={abrirGaleria}>
              VER GALERÍA
            </button>
          )}
        </div>

        {/* Buscador */}
        <aside className="casa-reserva">
          <span className="desde">DESDE</span>
          <div className="precio">
            {casa.price_from > 0 ? formatoPrecio.format(casa.price_from) : 'Consultar'}
            {casa.price_from > 0 && <small>/noche</small>}
          </div>
          {casa.price_from > 0 && hayAdicionales && (
            <p className="nota">Precio por noche para {casa.included_guests} personas</p>
          )}

          {hayAdicionales && (
            <p className="nota">
              Adicional por noche: adulto +{formatoPrecio.format(casa.extra_adult_price)} · menor de {casa.adult_from_age} +{formatoPrecio.format(casa.extra_child_price)} · menores de {casa.child_free_under} sin cargo
            </p>
          )}
          <p className="nota">
            Mínimo {casa.min_nights} noches
            {casa.check_in_time && ` · Check-in ${casa.check_in_time} hs · Check-out ${casa.check_out_time} hs`}
          </p>

          <div className="campos">
            <label>
              LLEGADA
              <input type="date" min={hoy} value={llegada} onChange={handleLlegadaChange} />
            </label>
            <label>
              SALIDA
              <input
                type="date"
                min={minSalida}
                disabled={!llegada}
                value={salida}
                onChange={(e) => editar(setSalida)(e.target.value)}
              />
            </label>

            {/* Adultos/menores solo en casas con adicionales; en las demás, cantidad simple */}
            {hayAdicionales ? (
              <SelectorHuespedes casa={casa} valor={huespedes} onChange={editar(setHuespedes)} />
            ) : (
              <label className="campo-ancho">
                HUÉSPEDES
                <select
                  value={huespedes.adultos}
                  onChange={(e) => editar(setHuespedes)({ adultos: Number(e.target.value), menores: 0, bebes: 0 })}
                >
                  {Array.from({ length: casa.capacity }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n} {n === 1 ? 'Persona' : 'Personas'}</option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {extra.total > 0 && (
            <p className="extra-grupo">
              Tu grupo suma {formatoPrecio.format(extra.total)} por noche de adicionales
            </p>
          )}

          <button
            type="button"
            className="btn-buscar"
            onClick={buscar}
            disabled={aviso?.tipo === 'cargando'}
          >
            BUSCAR DISPONIBILIDAD
          </button>

          <AvisoDisponibilidad aviso={aviso} casa={casa} />

          <a className="btn-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer">
            CONSULTAR POR WHATSAPP
          </a>
        </aside>
      </div>

      <dialog
        ref={dialogRef}
        className="gallery-modal"
        onClick={(e) => e.target === dialogRef.current && cerrarGaleria()}
      >
        <div className="gallery-modal-header">
          <h3>{casa.name}</h3>
          <button type="button" onClick={cerrarGaleria} aria-label="Cerrar">✕</button>
        </div>

        <div className="gallery-scroll">
          {imagenes.map((img) =>
            img.type === 'video' ? (
              <video key={img.url} src={img.url} controls poster={img.thumbnail_url ?? undefined} />
            ) : (
              <img key={img.url} src={img.url} alt={img.alt ?? casa.name} loading="lazy" />
            )
          )}
        </div>
      </dialog>
    </article>
  );
}