import cliente from '../api/cliente';

/** Servicio de participantes (estudiantes y docentes). */
const RUTA = '/participantes';

export async function listarParticipantes({ buscar = '' } = {}) {
  const params = { _sort: 'apellidos', _order: 'asc' };
  if (buscar.trim()) params.q = buscar.trim();
  const { data } = await cliente.get(RUTA, { params });
  return data;
}

export async function obtenerParticipante(id) {
  const { data } = await cliente.get(`${RUTA}/${id}`);
  return data;
}

/**
 * Verifica que el DNI y el correo no estén registrados por otra persona.
 * json-server no tiene restricciones de unicidad, por eso se valida aquí.
 */
async function verificarDuplicados(participante, idActual = null) {
  const [porDni, porCorreo] = await Promise.all([
    cliente.get(RUTA, { params: { dni: participante.dni } }),
    cliente.get(RUTA, { params: { correo: participante.correo } }),
  ]);
  const otro = (lista) => lista.some((p) => String(p.id) !== String(idActual));
  const errores = {};
  if (otro(porDni.data)) errores.dni = 'Ya existe un participante con este DNI.';
  if (otro(porCorreo.data)) errores.correo = 'Ya existe un participante con este correo.';
  if (Object.keys(errores).length > 0) {
    const error = new Error('Datos duplicados');
    error.erroresCampo = errores;
    error.mensajeUsuario = 'El DNI o el correo ya están registrados.';
    throw error;
  }
}

const normalizar = (p) => ({
  ...p,
  nombres: p.nombres.trim(),
  apellidos: p.apellidos.trim(),
  dni: p.dni.trim(),
  correo: p.correo.trim().toLowerCase(),
  carrera: p.carrera.trim(),
});

export async function crearParticipante(participante) {
  const datos = normalizar(participante);
  await verificarDuplicados(datos);
  const { data } = await cliente.post(RUTA, datos);
  return data;
}

export async function actualizarParticipante(id, participante) {
  const datos = normalizar(participante);
  await verificarDuplicados(datos, id);
  const { data } = await cliente.put(`${RUTA}/${id}`, { ...datos, id: Number(id) });
  return data;
}
