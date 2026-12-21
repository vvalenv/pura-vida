export const totalPersonas = ({ adultos, menores, bebes }) => adultos + menores + bebes;

export function calcularExtraPorNoche(casa, { adultos, menores }) {
  const incluidos = Number(casa.included_guests);
  const adultosIncluidos = Math.min(adultos, incluidos);
  const menoresIncluidos = Math.min(menores, incluidos - adultosIncluidos);
  const adultosExtra = adultos - adultosIncluidos;
  const menoresExtra = menores - menoresIncluidos;
  return {
    adultosExtra,
    menoresExtra,
    total:
      adultosExtra * Number(casa.extra_adult_price) +
      menoresExtra * Number(casa.extra_child_price),
  };
}