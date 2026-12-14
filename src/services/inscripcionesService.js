import cliente from '../api/cliente';

/** Servicio de inscripciones: relaciona participantes con eventos. */
const RUTA = '/inscripciones';

/** Inscritos de un evento, con los datos del participante (_expand de json-server). */
export async function listarInscritos(eventoId) {
  const { data } = await cliente.get(RUTA, {
    params: { eventoId, _expand: 'participante', _sort: 'fechaInscripcion', _order: 'asc' },
  });
  return data.filter((i) => i.participante);
}

/** Devuelve { idEvento: cantidad de inscritos } para mostrar cupos en el listado. */
export async function contarInscritosPorEvento() {
  const { data } = await cliente.get(RUTA);
  return data.reduce((conteo, i) => {
    conteo[i.eventoId] = (conteo[i.eventoId] ?? 0) + 1;
    return conteo;
  }, {});
}

/**
 * Inscribe a un participante aplicando las reglas del negocio:
 *  1) no puede inscribirse dos veces en el mismo evento;
 *  2) no se puede superar la capacidad del evento;
 *  3) se respeta el público al que va dirigido (estudiantes o docentes).
 */
export async function inscribir(evento, participante) {
  const { data: existentes } = await cliente.get(RUTA, { params: { eventoId: evento.id } });

  const reglaRota = (mensaje) => {
    const error = new Error(mensaje);
    error.mensajeUsuario = mensaje;
    return error;
  };

  if (existentes.some((i) => Number(i.participanteId) === Number(participante.id))) {
    throw reglaRota('Este participante ya está inscrito en el evento.');
  }
  if (existentes.length >= Number(evento.capacidad)) {
    throw reglaRota('El evento ya no tiene cupos disponibles.');
  }
  if (evento.dirigidoA === 'Estudiantes' && participante.tipo !== 'Estudiante') {
    throw reglaRota('Este evento es solo para estudiantes.');
  }
  if (evento.dirigidoA === 'Docentes' && participante.tipo !== 'Docente') {
    throw reglaRota('Este evento es solo para docentes.');
  }

  const { data } = await cliente.post(RUTA, {
    eventoId: Number(evento.id),
    participanteId: Number(participante.id),
    fechaInscripcion: new Date().toISOString(),
  });
  return data;
}

export async function cancelarInscripcion(inscripcionId) {
  await cliente.delete(`${RUTA}/${inscripcionId}`);
}

