// Cálculo de adicionales por persona. En la página es solo una ESTIMACIÓN para
// mostrar al visitante: el monto real y definitivo (reserva y pago) tiene que
// recalcularse en el backend con estas mismas reglas.
//
// Huéspedes: { adultos, menores, bebes }
//   adultos = desde casa.adult_from_age años (16+)
//   menores = de casa.child_free_under hasta adult_from_age - 1 (6 a 15) -> pagan adicional de menor
//   bebes   = menores de casa.child_free_under (menores de 6)            -> sin cargo

// Regla de capacidad: hoy los menores de 6 también cuentan para el máximo.
// Si no deben contar, cambiar esta función a: adultos + menores.
export const totalPersonas = ({ adultos, menores, bebes }) => adultos + menores + bebes;

// Las plazas incluidas en el precio se ocupan primero con adultos y después con menores.
export function calcularExtraPorNoche(casa, { adultos, menores }) {
  const adultosIncluidos = Math.min(adultos, casa.included_guests);
  const menoresIncluidos = Math.min(menores, casa.included_guests - adultosIncluidos);
  const adultosExtra = adultos - adultosIncluidos;
  const menoresExtra = menores - menoresIncluidos;
  return {
    adultosExtra,
    menoresExtra,
    total: adultosExtra * casa.extra_adult_price + menoresExtra * casa.extra_child_price,
  };
}

export function resumenHuespedes({ adultos, menores, bebes }, casa) {
  const partes = [`${adultos} ${adultos === 1 ? 'adulto' : 'adultos'}`];
  if (menores > 0) partes.push(`${menores} ${menores === 1 ? 'menor' : 'menores'}`);
  if (bebes > 0) partes.push(`${bebes} de menos de ${casa.child_free_under}`);
  return partes.join(' · ');
}

export const formatoPrecio = new Intl.NumberFormat('es-AR', {
  style: 'currency',
  currency: 'ARS',
  maximumFractionDigits: 0,
});

// Noches entre dos fechas 'YYYY-MM-DD' (se usa UTC para evitar problemas de horario de verano)
export function contarNoches(llegada, salida) {
  const [ya, ma, da] = llegada.split('-').map(Number);
  const [yb, mb, db] = salida.split('-').map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000);
}

// Total = noches x precio base + adicionales por noche. Todo se calcula acá,
// con los datos que ya trae la casa (price_from, extra_adult_price, extra_child_price).
export function calcularTotal(casa, huespedes, noches) {
  const porNoche = casa.price_from;
  const extra = calcularExtraPorNoche(casa, huespedes);
  const subtotalBase = porNoche * noches;
  const subtotalAdultos = extra.adultosExtra * casa.extra_adult_price * noches;
  const subtotalMenores = extra.menoresExtra * casa.extra_child_price * noches;
  return {
    noches,
    porNoche,
    subtotalBase,
    adultosExtra: extra.adultosExtra,
    menoresExtra: extra.menoresExtra,
    subtotalAdultos,
    subtotalMenores,
    total: subtotalBase + subtotalAdultos + subtotalMenores,
  };
}