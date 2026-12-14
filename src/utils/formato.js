/** Funciones de formato para mostrar datos de manera legible. */

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** "2027-01-15" -> "viernes 15 de enero de 2027" */
export function fechaLarga(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso ?? '')) return '';
  const [a, m, d] = iso.split('-').map(Number);
  const fecha = new Date(a, m - 1, d);
  return `${DIAS[fecha.getDay()]} ${d} de ${MESES[m - 1]} de ${a}`;
}

/** "2027-01-15" -> { dia: "15", mes: "ENE" } (para la tarjeta del evento) */
export function fechaCorta(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso ?? '')) return { dia: '--', mes: '---' };
  const [, m, d] = iso.split('-');
  return { dia: d, mes: MESES[Number(m) - 1].slice(0, 3).toUpperCase() };
}

/** Calcula los cupos de un evento. */
export function cupos(capacidad, inscritos) {
  const cap = Number(capacidad) || 0;
  const ocupados = Number(inscritos) || 0;
  const disponibles = Math.max(0, cap - ocupados);
  const porcentaje = cap === 0 ? 0 : Math.min(100, Math.round((ocupados / cap) * 100));
  return { disponibles, porcentaje, lleno: disponibles === 0 };
}

export const nombreCompleto = (p) => `${p?.nombres ?? ''} ${p?.apellidos ?? ''}`.trim();

/** Iniciales para el avatar: "Ana Lucía Torres" -> "AT" */
export function iniciales(p) {
  const n = (p?.nombres ?? '').trim()[0] ?? '';
  const a = (p?.apellidos ?? '').trim()[0] ?? '';
  return (n + a).toUpperCase();
}
