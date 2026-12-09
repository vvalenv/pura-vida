import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

// GET /api/casas -> lista de casas con sus comodidades, imágenes y tarifas
router.get('/', async (req, res) => {
  try {
    // 1) Casas + detalles + tarifa por persona + precio "desde" + horarios
    const [units] = await pool.query(`
      SELECT u.id, u.name, u.slug, u.summary, u.description,
         u.capacity, u.min_guests, u.min_nights,
         u.included_guests, u.extra_adult_price, u.extra_child_price,
         u.child_free_under, u.adult_from_age,
         COALESCE(
           (SELECT MIN(r.price_per_night) FROM rates r
            WHERE r.unit_id = u.id AND r.date_to > CURDATE()),
           u.base_price
         ) AS price_from,
         h.rooms, h.bathroom_type,
        p.check_in_time, p.check_out_time
        FROM units u
        JOIN properties p ON p.id = u.property_id AND p.type = 'casa'
        LEFT JOIN house_details h ON h.unit_id = u.id
        WHERE u.active = 1
        ORDER BY u.sort_order, u.id
    `);

    if (units.length === 0) return res.json([]);
    const ids = units.map((u) => u.id);

    // 2) Comodidades de todas las casas en una sola consulta
    const [amenities] = await pool.query(
      `SELECT ua.unit_id, a.name, a.icon, ua.is_highlight
       FROM unit_amenities ua
       JOIN amenities a ON a.id = ua.amenity_id
       WHERE ua.unit_id IN (?)
       ORDER BY ua.sort_order`,
      [ids]
    );

    // 3) Imágenes de todas las casas en una sola consulta
    const [images] = await pool.query(
      `SELECT unit_id, url, alt
       FROM unit_images
       WHERE unit_id IN (?)
       ORDER BY sort_order`,
      [ids]
    );

    // 4) Armar el JSON final. mysql2 devuelve DECIMAL como texto (por eso Number)
    //    y TIME como 'HH:MM:SS' (se recorta a 'HH:MM').
    const casas = units.map((u) => ({
      ...u,
      price_from: Number(u.price_from),
      extra_adult_price: Number(u.extra_adult_price),
      extra_child_price: Number(u.extra_child_price),
      check_in_time: u.check_in_time?.slice(0, 5),
      check_out_time: u.check_out_time?.slice(0, 5),
      amenities: amenities
        .filter((a) => a.unit_id === u.id)
        .map((a) => ({ name: a.name, icon: a.icon, is_highlight: Boolean(a.is_highlight) })),
      images: images
        .filter((i) => i.unit_id === u.id)
        .map((i) => ({ url: i.url, alt: i.alt })),
    }));

    res.json(casas);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudieron cargar las casas' });
  }
});

// GET /api/casas/:slug/disponibilidad?llegada=YYYY-MM-DD&salida=YYYY-MM-DD
// Solo informa si la casa está libre en esas fechas (reservas y bloqueos).
// Los precios NO se calculan acá: los calcula el frontend con los datos de la casa.
const esFecha = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') && !Number.isNaN(Date.parse(s));

router.get('/:slug/disponibilidad', async (req, res) => {
  const { llegada, salida } = req.query;
  if (!esFecha(llegada) || !esFecha(salida) || salida <= llegada) {
    return res.status(400).json({ error: 'Fechas inválidas' });
  }

  try {
    const [unidades] = await pool.query(
      `SELECT u.id, u.min_nights, DATEDIFF(?, ?) AS noches
       FROM units u
       JOIN properties p ON p.id = u.property_id AND p.type = 'casa'
       WHERE u.slug = ? AND u.active = 1`,
      [salida, llegada, req.params.slug]
    );
    if (unidades.length === 0) return res.status(404).json({ error: 'Casa no encontrada' });

    const { id, min_nights, noches } = unidades[0];
    if (noches < min_nights) {
      return res.status(400).json({ error: `La estadía mínima es de ${min_nights} noches` });
    }

    // Dos rangos se pisan si: inicio_A < fin_B  Y  fin_A > inicio_B
    const [[fila]] = await pool.query(
      `SELECT (
         EXISTS (SELECT 1 FROM booking_items bi
                 WHERE bi.unit_id = ? AND bi.status = 'active'
                   AND bi.check_in < ? AND bi.check_out > ?)
         OR EXISTS (SELECT 1 FROM blocks b
                    WHERE b.unit_id = ? AND b.bed_id IS NULL
                      AND b.start_date < ? AND b.end_date > ?)
       ) AS ocupada`,
      [id, salida, llegada, id, salida, llegada]
    );

    res.json({ disponible: !fila.ocupada });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'No se pudo consultar la disponibilidad' });
  }
});

export default router;