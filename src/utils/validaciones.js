/**
 * Validaciones de formularios (funciones puras, fáciles de probar).
 * Cada función devuelve un objeto { campo: 'mensaje de error' }; si está vacío, los datos son válidos.
 */
export const TIPOS_EVENTO = ['Conferencia', 'Taller', 'Seminario', 'Congreso'];
export const MODALIDADES = ['Presencial', 'Virtual', 'Híbrido'];
export const PUBLICOS = ['Todos', 'Estudiantes', 'Docentes'];
export const TIPOS_PARTICIPANTE = ['Estudiante', 'Docente'];

const limpio = (valor) => String(valor ?? '').trim();

export function validarEvento(evento, { permitirFechaPasada = false } = {}) {
  const errores = {};
  const titulo = limpio(evento.titulo);
  if (titulo.length < 5) errores.titulo = 'El título debe tener al menos 5 caracteres.';
  else if (titulo.length > 120) errores.titulo = 'El título no puede superar los 120 caracteres.';

  if (limpio(evento.descripcion).length < 20) errores.descripcion = 'Describe el evento con al menos 20 caracteres.';
  if (!TIPOS_EVENTO.includes(evento.tipo)) errores.tipo = 'Selecciona el tipo de evento.';
  if (!MODALIDADES.includes(evento.modalidad)) errores.modalidad = 'Selecciona la modalidad.';
  if (!PUBLICOS.includes(evento.dirigidoA)) errores.dirigidoA = 'Selecciona a quién está dirigido.';

  if (!/^\d{4}-\d{2}-\d{2}$/.test(limpio(evento.fecha))) {
    errores.fecha = 'Selecciona la fecha del evento.';
  } else if (!permitirFechaPasada && evento.fecha < hoyISO()) {
    errores.fecha = 'La fecha no puede ser anterior a hoy.';
  }

  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(limpio(evento.hora))) errores.hora = 'Selecciona la hora de inicio.';
  if (limpio(evento.lugar).length < 3) errores.lugar = 'Indica el lugar o el enlace de la reunión.';
  if (limpio(evento.ponente).length < 3) errores.ponente = 'Indica el nombre del ponente.';

  const capacidad = Number(evento.capacidad);
  if (!Number.isInteger(capacidad) || capacidad < 1 || capacidad > 1000) {
    errores.capacidad = 'La capacidad debe ser un número entero entre 1 y 1000.';
  }
  return errores;
}

export function validarParticipante(p) {
  const errores = {};
  if (limpio(p.nombres).length < 2) errores.nombres = 'Ingresa los nombres.';
  if (limpio(p.apellidos).length < 2) errores.apellidos = 'Ingresa los apellidos.';
  if (!/^\d{8}$/.test(limpio(p.dni))) errores.dni = 'El DNI debe tener exactamente 8 dígitos.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio(p.correo))) errores.correo = 'Ingresa un correo electrónico válido.';
  if (!TIPOS_PARTICIPANTE.includes(p.tipo)) errores.tipo = 'Indica si es estudiante o docente.';
  if (limpio(p.carrera).length < 3) errores.carrera = 'Indica la carrera o el departamento.';
  return errores;
}

export const esValido = (errores) => Object.keys(errores).length === 0;

/** Fecha de hoy en formato AAAA-MM-DD (hora local). */
export function hoyISO(fecha = new Date()) {
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${m}-${d}`;
}
