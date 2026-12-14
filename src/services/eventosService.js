import cliente from '../api/cliente';

/**
 * Servicio de eventos: única parte de la app que conoce las rutas /eventos de la API.
 * Los componentes llaman a estas funciones y no a Axios directamente.
 */
const RUTA = '/eventos';

/** Convierte los campos numéricos que llegan como texto desde el formulario. */
const normalizar = (evento) => ({ ...evento, capacidad: Number(evento.capacidad) });

export async function listarEventos({ buscar = '', tipo = '', modalidad = '' } = {}) {
  const params = { _sort: 'fecha,hora', _order: 'asc,asc' };
  if (buscar.trim()) params.q = buscar.trim(); // búsqueda de texto completo de json-server
  if (tipo) params.tipo = tipo;
  if (modalidad) params.modalidad = modalidad;
  const { data } = await cliente.get(RUTA, { params });
  return data;
}

export async function obtenerEvento(id) {
  const { data } = await cliente.get(`${RUTA}/${id}`);
  return data;
}

export async function crearEvento(evento) {
  const { data } = await cliente.post(RUTA, normalizar(evento));
  return data;
}

export async function actualizarEvento(id, evento) {
  const { data } = await cliente.put(`${RUTA}/${id}`, normalizar({ ...evento, id: Number(id) }));
  return data;
}

/** Elimina el evento y sus inscripciones para no dejar datos huérfanos. */
export async function eliminarEvento(id) {
  const { data: inscripciones } = await cliente.get('/inscripciones', { params: { eventoId: id } });
  await Promise.all(inscripciones.map((i) => cliente.delete(`/inscripciones/${i.id}`)));
  await cliente.delete(`${RUTA}/${id}`);
}
