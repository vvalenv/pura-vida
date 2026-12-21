import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import "../styles/admin.css";

const fecha = (s) => (s ? s.split("-").reverse().join("/") : "-");

const ESTADOS = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  completed: "Completada",
  no_show: "No se presentó",
};

const VACIA = {
  unit_id: "", bed_id: "", guest_name: "", guest_email: "", guest_phone: "",
  check_in: "", check_out: "", adults: 1, minors: 0, infants: 0, status: "confirmed", price: "", notes: "",
};

async function api(url, opciones = {}) {
  const r = await fetch(url, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...opciones,
  });
  const texto = await r.text();
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    throw new Error(`El servidor no respondió con datos válidos (${r.status}) en ${url}`);
  }
  if (!r.ok) throw new Error(datos.error);
  return datos;
}

export function Admin() {
  const [reservas, setReservas] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [form, setForm] = useState(VACIA);
  const [editandoId, setEditandoId] = useState(null);
  const [error, setError] = useState("");

  const cargar = async () => {
    try {
      const [b, u] = await Promise.all([api("/api/bookings"), api("/api/bookings/units")]);
      setReservas(b.reservas);
      setUnidades(u.unidades);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const unidad = unidades.find((u) => String(u.id) === String(form.unit_id));

  const cambiar = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value, ...(name === "unit_id" ? { bed_id: "" } : {}) }));
  };

  const limpiarForm = () => {
    setForm(VACIA);
    setEditandoId(null);
    setError("");
  };

  const guardar = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api(editandoId ? `/api/bookings/${editandoId}` : "/api/bookings", {
        method: editandoId ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      limpiarForm();
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const editar = (r) => {
    setEditandoId(r.id);
    setForm({
      unit_id: r.unit_id ?? "",
      bed_id: r.bed_id ?? "",
      guest_name: r.guest_name ?? "",
      guest_email: r.guest_email ?? "",
      guest_phone: r.guest_phone ?? "",
      check_in: r.check_in ?? "",
      check_out: r.check_out ?? "",
      adults: r.adults, 
      minors: r.minors, 
      infants: r.infants,
      status: r.status,
      price: r.total_price,
      notes: r.notes ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const accion = async (url, opciones, confirmacion) => {
    if (!window.confirm(confirmacion)) return;
    try {
      await api(url, opciones);
      await cargar();
    } catch (err) {
      setError(err.message);
    }
  };

  const cancelar = (r) =>
    accion(`/api/bookings/${r.id}/cancel`, { method: "POST" },
      `¿Cancelar la reserva de ${r.guest_name}? Las fechas quedan libres.`);

  const eliminar = (r) =>
    accion(`/api/bookings/${r.id}`, { method: "DELETE" },
      `¿Eliminar definitivamente la reserva de ${r.guest_name}?`);

  return (
    <main className="adm">
      <FontAwesomeIcon icon={faArrowLeft} className="adm-back" onClick={() => window.history.back()} />
      <h1>Panel de reservas</h1>

      <form className="adm-form" onSubmit={guardar}>
        <h2>{editandoId ? "Editar reserva" : "Nueva reserva"}</h2>

        <label>Unidad
          <select name="unit_id" value={form.unit_id} onChange={cambiar} required>
            <option value="">Elegí una unidad</option>
            {unidades.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>

        {unidad?.booking_mode === "bed" && (
          <label>Cama
            <select name="bed_id" value={form.bed_id} onChange={cambiar} required>
              <option value="">Elegí una cama</option>
              {unidad.camas.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
        )}

        <label>Nombre del huésped
          <input name="guest_name" value={form.guest_name} onChange={cambiar} required />
        </label>
        <label>Email
          <input type="email" name="guest_email" value={form.guest_email} onChange={cambiar} />
        </label>
        <label>Teléfono
          <input name="guest_phone" value={form.guest_phone} onChange={cambiar} />
        </label>
        <label>Entrada
          <input type="date" name="check_in" value={form.check_in} onChange={cambiar} required />
        </label>
        <label>Salida
          <input type="date" name="check_out" value={form.check_out} onChange={cambiar} required />
        </label>

        {unidad && unidad.booking_mode !== "bed" && (
            <>
                <label>Adultos ({unidad.adult_from_age}+)
                <input type="number" min="1" name="adults" value={form.adults} onChange={cambiar} />
                </label>
                <label>Menores ({unidad.child_free_under} a {unidad.adult_from_age - 1})
                <input type="number" min="0" name="minors" value={form.minors} onChange={cambiar} />
                </label>
                <label>Menores de {unidad.child_free_under} (sin cargo)
                <input type="number" min="0" name="infants" value={form.infants} onChange={cambiar} />
                </label>
                <small>Capacidad máxima: {unidad.capacity} personas (los menores de {unidad.child_free_under} cuentan).</small>
            </>
        )}

        <label>Estado
          <select name="status" value={form.status} onChange={cambiar}>
            {Object.entries(ESTADOS).map(([valor, texto]) => (
              <option key={valor} value={valor}>{texto}</option>
            ))}
          </select>
        </label>
        <label>Precio total
          <input type="number" min="0" step="0.01" name="price" value={form.price}
            onChange={cambiar} placeholder="Automático" />
          <small>Dejarlo vacío para calcularlo según las tarifas.</small>
        </label>
        <label className="adm-ancho">Notas
          <textarea name="notes" value={form.notes} onChange={cambiar} />
        </label>

        {error && <p className="adm-error" role="alert">{error}</p>}

        <div className="adm-form-acciones">
          <button className="adm-btn adm-btn--primario" type="submit">
            {editandoId ? "Guardar cambios" : "Registrar reserva"}
          </button>
          {editandoId && (
            <button className="adm-btn" type="button" onClick={limpiarForm}>
              Cancelar edición
            </button>
          )}
      </div>
      </form>

      <h2>Reservas</h2>
      <div className="adm-tabla-wrap">
      <table className="adm-tabla">
        <thead>
          <tr>
            <th>Código</th><th>Unidad</th><th>Huésped</th><th>Contacto</th>
            <th>Entrada</th><th>Salida</th><th>Pers.</th><th>Total</th><th>Estado</th><th></th>
          </tr>
        </thead>
        <tbody>
          {reservas.map((r) => {
            const contacto = r.guest_email || r.guest_phone || "-";
            return (
              <tr key={`${r.id}-${r.item_id}`}>
                <td data-label="Código" className="adm-codigo">{r.code}</td>
                <td data-label="Unidad">
                  {r.unit_name ? `${r.unit_name}${r.bed_label ? ` · ${r.bed_label}` : ""}` : "-"}
                </td>
                <td data-label="Huésped">{r.guest_name}</td>
                <td data-label="Contacto">
                  <span className="adm-truncar" title={contacto}>{contacto}</span>
                </td>
                <td data-label="Entrada" className="adm-nowrap">{fecha(r.check_in)}</td>
                <td data-label="Salida" className="adm-nowrap">{fecha(r.check_out)}</td>
                <td
                  data-label="Personas"
                  className="adm-num"
                  title={`${r.adults} adultos · ${r.minors} menores · ${r.infants} menores de 6`}
                >
                  {r.num_guests}
                </td>
                <td data-label="Total" className="adm-num">
                  $ {Number(r.total_price).toLocaleString("es-AR")}
                </td>
                <td data-label="Estado">
                  <span className={`adm-estado adm-estado--${r.status}`}>{ESTADOS[r.status]}</span>
                </td>
                <td className="adm-acciones">
                  <button className="adm-btn" onClick={() => editar(r)}>Editar</button>
                  {r.status !== "cancelled" && (
                    <button className="adm-btn" onClick={() => cancelar(r)}>Cancelar</button>
                  )}
                  <button className="adm-btn adm-btn--peligro" onClick={() => eliminar(r)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            );
          })}
          {reservas.length === 0 && (
            <tr><td colSpan="10" className="adm-vacio">Todavía no hay reservas.</td></tr>
          )}
        </tbody>
      </table>
    </div>
    </main>
  );
}