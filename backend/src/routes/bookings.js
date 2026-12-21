import { Router } from "express";
import { randomBytes } from "node:crypto";
import { pool } from "../db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { calcularExtraPorNoche, totalPersonas } from "../utils/precios.js";

const router = Router();
router.use(requireAuth, requireRole("admin"));

const ESTADOS = ["pending", "confirmed", "cancelled", "completed", "no_show"];
const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const DIA = 24 * 60 * 60 * 1000;

class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

function responderError(res, err) {
  if (err instanceof ErrorHttp) return res.status(err.status).json({ error: err.message });
  console.error(err);
  res.status(500).json({ error: "Error del servidor" });
}

async function conTransaccion(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const resultado = await fn(conn);
    await conn.commit();
    return resultado;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

const numero = (v, porDefecto) =>
  v === undefined || v === null || v === "" ? porDefecto : Number(v);

// Toma solo los campos permitidos del body
function limpiar(b) {
  return {
    unit_id: Number(b.unit_id),
    bed_id: b.bed_id ? Number(b.bed_id) : null,
    guest_name: b.guest_name?.trim(),
    guest_email: b.guest_email?.trim() || null,
    guest_phone: b.guest_phone?.trim() || null,
    check_in: b.check_in,
    check_out: b.check_out,
    adults: numero(b.adults, 1),
    minors: numero(b.minors, 0),
    infants: numero(b.infants, 0),
    status: b.status || "confirmed",
    notes: b.notes?.trim() || null,
    price: numero(b.price, null),
  };
}

function validar(d) {
  if (!Number.isInteger(d.unit_id) || d.unit_id < 1) return "Elegí una unidad";
  if (!d.guest_name) return "Falta el nombre del huésped";
  if (!FECHA.test(d.check_in ?? "") || !FECHA.test(d.check_out ?? "") ||
      Number.isNaN(Date.parse(d.check_in)) || Number.isNaN(Date.parse(d.check_out)))
    return "Fechas inválidas";
  if (d.check_out <= d.check_in) return "La salida debe ser posterior a la entrada";
  if (!Number.isInteger(d.adults) || d.adults < 1) return "Tiene que haber al menos un adulto";
  if (!Number.isInteger(d.minors) || d.minors < 0) return "Cantidad de menores inválida";
  if (!Number.isInteger(d.infants) || d.infants < 0) return "Cantidad de menores de 6 inválida";
  if (!ESTADOS.includes(d.status)) return "Estado inválido";
  if (d.price !== null && (!Number.isFinite(d.price) || d.price < 0)) return "Precio inválido";
  return null;
}

async function verificarDisponibilidad(conn, d, ignorarBookingId) {
  let sqlItems = `SELECT id FROM booking_items
    WHERE unit_id = ? AND status = 'active' AND booking_id <> ?
      AND check_in < ? AND check_out > ?`;
  const pItems = [d.unit_id, ignorarBookingId, d.check_out, d.check_in];

  let sqlBloq = `SELECT id FROM blocks
    WHERE unit_id = ? AND start_date < ? AND end_date >= ?`;
  const pBloq = [d.unit_id, d.check_out, d.check_in];

  if (d.bed_id) {
    sqlItems += " AND bed_id = ?";
    pItems.push(d.bed_id);
    sqlBloq += " AND (bed_id IS NULL OR bed_id = ?)";
    pBloq.push(d.bed_id);
  }

  const [items] = await conn.query(sqlItems + " LIMIT 1", pItems);
  if (items[0]) throw new ErrorHttp(409, "Ya hay una reserva en esas fechas");
  const [bloqueos] = await conn.query(sqlBloq + " LIMIT 1", pBloq);
  if (bloqueos[0]) throw new ErrorHttp(409, "Esas fechas están bloqueadas");
}

// Total = suma del precio base de cada noche + adicionales por persona por noche.
// Precio base de una noche: la tarifa de `rates` que la cubre; si no hay, units.base_price.
async function calcularPrecio(conn, unit, d, noches) {
  const [tarifas] = await conn.query(
    "SELECT date_from, date_to, price_per_night FROM rates WHERE unit_id = ? AND date_from < ? AND date_to >= ?",
    [unit.id, d.check_out, d.check_in]
  );

  const extraPorNoche =
    unit.booking_mode === "unit"
      ? calcularExtraPorNoche(unit, { adultos: d.adults, menores: d.minors }).total
      : 0;

  let total = 0;
  for (let t = Date.parse(d.check_in); t < Date.parse(d.check_out); t += DIA) {
    const noche = new Date(t).toISOString().slice(0, 10);
    const tarifa = tarifas.find((r) => r.date_from <= noche && noche <= r.date_to);
    total += Number(tarifa ? tarifa.price_per_night : unit.base_price);
  }
  return total + extraPorNoche * noches;
}

// Valida unidad/cama/capacidad/disponibilidad y calcula el precio. Muta d (bed_id y huéspedes).
async function prepararItem(conn, d, ignorarBookingId = 0) {
  // Bloquea la fila de la unidad: dos reservas simultáneas de la misma unidad se procesan en fila
  const [unidades] = await conn.query(
    "SELECT * FROM units WHERE id = ? AND active = 1 FOR UPDATE",
    [d.unit_id]
  );
  const unit = unidades[0];
  if (!unit) throw new ErrorHttp(400, "Unidad inválida");

  if (unit.booking_mode === "bed") {
    if (!d.bed_id) throw new ErrorHttp(400, "Elegí una cama");
    const [camas] = await conn.query(
      "SELECT id FROM beds WHERE id = ? AND unit_id = ? AND active = 1",
      [d.bed_id, unit.id]
    );
    if (!camas[0]) throw new ErrorHttp(400, "Cama inválida para esa unidad");
    d.adults = 1;
    d.minors = 0;
    d.infants = 0;
  } else {
    d.bed_id = null;
    // Regla de capacidad de precios.js: los menores de 6 también cuentan
    const personas = totalPersonas({ adultos: d.adults, menores: d.minors, bebes: d.infants });
    if (personas > unit.capacity)
      throw new ErrorHttp(400, `Capacidad máxima: ${unit.capacity} personas`);
    if (personas < unit.min_guests)
      throw new ErrorHttp(400, `Mínimo de personas: ${unit.min_guests}`);
  }

  const noches = (Date.parse(d.check_out) - Date.parse(d.check_in)) / DIA;
  if (noches < unit.min_nights)
    throw new ErrorHttp(400, `Estadía mínima: ${unit.min_nights} noche(s)`);

  if (d.status !== "cancelled") await verificarDisponibilidad(conn, d, ignorarBookingId);

  return calcularPrecio(conn, unit, d, noches);
}

const personasDe = (d) =>
  totalPersonas({ adultos: d.adults, menores: d.minors, bebes: d.infants });

// ---------- Rutas ----------

router.get("/units", async (req, res) => {
  try {
    const [unidades] = await pool.query(
      `SELECT id, name, booking_mode, capacity, min_nights, child_free_under, adult_from_age
       FROM units WHERE active = 1 ORDER BY sort_order, name`
    );
    const [camas] = await pool.query(
      "SELECT id, unit_id, label FROM beds WHERE active = 1 ORDER BY unit_id, id"
    );
    res.json({
      unidades: unidades.map((u) => ({ ...u, camas: camas.filter((c) => c.unit_id === u.id) })),
    });
  } catch (err) {
    responderError(res, err);
  }
});

router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.id, b.code, b.status, b.num_guests, b.adults, b.minors, b.infants,
              b.total_price, b.notes, b.source,
              COALESCE(b.guest_name, u.full_name) AS guest_name,
              COALESCE(b.guest_email, u.email) AS guest_email,
              COALESCE(b.guest_phone, u.phone) AS guest_phone,
              bi.id AS item_id, bi.unit_id, bi.bed_id, bi.check_in, bi.check_out,
              un.name AS unit_name, be.label AS bed_label
       FROM bookings b
       LEFT JOIN users u ON u.id = b.user_id
       LEFT JOIN booking_items bi ON bi.booking_id = b.id
       LEFT JOIN units un ON un.id = bi.unit_id
       LEFT JOIN beds be ON be.id = bi.bed_id
       ORDER BY bi.check_in DESC, b.id DESC`
    );
    res.json({ reservas: rows });
  } catch (err) {
    responderError(res, err);
  }
});

router.post("/", async (req, res) => {
  try {
    const d = limpiar(req.body);
    const error = validar(d);
    if (error) throw new ErrorHttp(400, error);

    const id = await conTransaccion(async (conn) => {
      const calculado = await prepararItem(conn, d);
      const total = d.price ?? calculado;
      const codigo = randomBytes(5).toString("hex").toUpperCase();

      const [b] = await conn.query(
        `INSERT INTO bookings
           (code, user_id, guest_name, guest_email, guest_phone, status,
            num_guests, adults, minors, infants, total_price, notes, source)
         VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'admin')`,
        [codigo, d.guest_name, d.guest_email, d.guest_phone, d.status,
         personasDe(d), d.adults, d.minors, d.infants, total, d.notes]
      );
      await conn.query(
        `INSERT INTO booking_items (booking_id, unit_id, bed_id, check_in, check_out, price, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [b.insertId, d.unit_id, d.bed_id, d.check_in, d.check_out, total,
         d.status === "cancelled" ? "cancelled" : "active"]
      );
      return b.insertId;
    });

    res.status(201).json({ id });
  } catch (err) {
    responderError(res, err);
  }
});

router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const d = limpiar(req.body);
    const error = validar(d);
    if (error) throw new ErrorHttp(400, error);

    await conTransaccion(async (conn) => {
      const [bk] = await conn.query("SELECT id FROM bookings WHERE id = ? FOR UPDATE", [id]);
      if (!bk[0]) throw new ErrorHttp(404, "Reserva no encontrada");
      const [items] = await conn.query("SELECT id FROM booking_items WHERE booking_id = ?", [id]);
      if (items.length !== 1)
        throw new ErrorHttp(400, "Esta reserva tiene varias unidades; por ahora solo se edita desde la base");

      const calculado = await prepararItem(conn, d, id);
      const total = d.price ?? calculado;

      await conn.query(
        `UPDATE bookings SET guest_name = ?, guest_email = ?, guest_phone = ?, status = ?,
                num_guests = ?, adults = ?, minors = ?, infants = ?, total_price = ?, notes = ?
         WHERE id = ?`,
        [d.guest_name, d.guest_email, d.guest_phone, d.status,
         personasDe(d), d.adults, d.minors, d.infants, total, d.notes, id]
      );
      await conn.query(
        `UPDATE booking_items SET unit_id = ?, bed_id = ?, check_in = ?, check_out = ?,
                price = ?, status = ? WHERE id = ?`,
        [d.unit_id, d.bed_id, d.check_in, d.check_out, total,
         d.status === "cancelled" ? "cancelled" : "active", items[0].id]
      );
    });

    res.json({ ok: true });
  } catch (err) {
    responderError(res, err);
  }
});

// Cancelar libera las fechas pero conserva el historial y los pagos
router.post("/:id/cancel", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await conTransaccion(async (conn) => {
      const [bk] = await conn.query("SELECT id FROM bookings WHERE id = ? FOR UPDATE", [id]);
      if (!bk[0]) throw new ErrorHttp(404, "Reserva no encontrada");
      await conn.query("UPDATE bookings SET status = 'cancelled' WHERE id = ?", [id]);
      await conn.query("UPDATE booking_items SET status = 'cancelled' WHERE booking_id = ?", [id]);
    });
    res.json({ ok: true });
  } catch (err) {
    responderError(res, err);
  }
});

// Eliminar de verdad: solo si no tiene pagos (para cargas equivocadas)
router.delete("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await conTransaccion(async (conn) => {
      const [pagos] = await conn.query("SELECT id FROM payments WHERE booking_id = ? LIMIT 1", [id]);
      if (pagos[0])
        throw new ErrorHttp(409, "Tiene pagos registrados: cancelala en lugar de eliminarla");
      await conn.query("DELETE FROM booking_items WHERE booking_id = ?", [id]);
      const [r] = await conn.query("DELETE FROM bookings WHERE id = ?", [id]);
      if (r.affectedRows === 0) throw new ErrorHttp(404, "Reserva no encontrada");
    });
    res.json({ ok: true });
  } catch (err) {
    responderError(res, err);
  }
});

export default router;