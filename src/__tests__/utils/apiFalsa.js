import cliente from '../../api/cliente';

/**
 * API falsa en memoria que imita a json-server.
 * Reemplaza los métodos get/post/put/delete del cliente Axios con jest.spyOn,
 * de modo que se prueba todo el frontend (páginas, hooks y servicios) sin red.
 */
export function datosIniciales() {
  return {
    eventos: [
      { id: 1, titulo: 'Conferencia de Inteligencia Artificial', descripcion: 'Casos reales de IA en la industria y la educación.', tipo: 'Conferencia', modalidad: 'Presencial', fecha: '2099-01-15', hora: '10:00', lugar: 'Auditorio principal', ponente: 'Dra. María Salazar', capacidad: 100, dirigidoA: 'Todos' },
      { id: 2, titulo: 'Taller de React desde cero', descripcion: 'Componentes, props, estado y consumo de APIs con Axios.', tipo: 'Taller', modalidad: 'Virtual', fecha: '2099-01-20', hora: '15:00', lugar: 'Zoom', ponente: 'Ing. Carlos Rivera', capacidad: 2, dirigidoA: 'Estudiantes' },
    ],
    participantes: [
      { id: 1, nombres: 'Ana Lucía', apellidos: 'Torres Mendoza', dni: '72345678', correo: 'ana.torres@uc.edu.pe', tipo: 'Estudiante', carrera: 'Ingeniería de Sistemas' },
      { id: 2, nombres: 'Jorge', apellidos: 'Poma Ccanto', dni: '71234567', correo: 'jorge.poma@uc.edu.pe', tipo: 'Estudiante', carrera: 'Ingeniería Industrial' },
      { id: 3, nombres: 'Ricardo', apellidos: 'Gutiérrez Vila', dni: '40123456', correo: 'rgutierrez@uc.edu.pe', tipo: 'Docente', carrera: 'Departamento de Ingeniería' },
    ],
    inscripciones: [
      { id: 1, eventoId: 1, participanteId: 1, fechaInscripcion: '2026-12-01T10:00:00.000Z' },
    ],
  };
}

const error404 = () => Object.assign(new Error('Not Found'), { response: { status: 404 } });
const coincide = (valor, filtro) => String(valor) === String(filtro);

export function crearApiFalsa(db = datosIniciales()) {
  const llamadas = [];
  const siguienteId = (col) => Math.max(0, ...db[col].map((x) => x.id)) + 1;

  const partes = (url) => {
    const [, col, id] = url.split('/');
    return { col, id: id ? Number(id) : null };
  };

  const get = async (url, config = {}) => {
    const params = { ...(config.params ?? {}) };
    llamadas.push({ metodo: 'GET', url, params });
    const { col, id } = partes(url);
    if (!db[col]) throw error404();
    if (id) {
      const item = db[col].find((x) => x.id === id);
      if (!item) throw error404();
      return { data: { ...item } };
    }
    let lista = db[col].map((x) => ({ ...x }));
    const { q, _sort, _order, _expand, ...filtros } = params;
    if (q) {
      const t = String(q).toLowerCase();
      lista = lista.filter((x) => Object.values(x).some((v) => String(v).toLowerCase().includes(t)));
    }
    Object.entries(filtros).forEach(([k, v]) => { lista = lista.filter((x) => coincide(x[k], v)); });
    if (_expand) {
      const coleccion = `${_expand}s`;
      lista = lista.map((x) => ({ ...x, [_expand]: db[coleccion].find((y) => y.id === Number(x[`${_expand}Id`])) }));
    }
    if (_sort) {
      const campo = _sort.split(',')[0];
      lista.sort((a, b) => String(a[campo]).localeCompare(String(b[campo])));
    }
    return { data: lista };
  };

  const post = async (url, cuerpo) => {
    llamadas.push({ metodo: 'POST', url, cuerpo });
    const { col } = partes(url);
    const nuevo = { ...cuerpo, id: siguienteId(col) };
    db[col].push(nuevo);
    return { data: { ...nuevo } };
  };

  const put = async (url, cuerpo) => {
    llamadas.push({ metodo: 'PUT', url, cuerpo });
    const { col, id } = partes(url);
    const i = db[col].findIndex((x) => x.id === id);
    if (i < 0) throw error404();
    db[col][i] = { ...cuerpo, id };
    return { data: { ...db[col][i] } };
  };

  const del = async (url) => {
    llamadas.push({ metodo: 'DELETE', url });
    const { col, id } = partes(url);
    const i = db[col].findIndex((x) => x.id === id);
    if (i < 0) throw error404();
    db[col].splice(i, 1);
    return { data: {} };
  };

  jest.spyOn(cliente, 'get').mockImplementation(get);
  jest.spyOn(cliente, 'post').mockImplementation(post);
  jest.spyOn(cliente, 'put').mockImplementation(put);
  jest.spyOn(cliente, 'delete').mockImplementation(del);

  return { db, llamadas };
}

/** Simula que el servidor está apagado (error de red sin respuesta). */
export function simularServidorCaido() {
  const error = Object.assign(new Error('Network Error'), { code: 'ERR_NETWORK' });
  jest.spyOn(cliente, 'get').mockRejectedValue(error);
}
