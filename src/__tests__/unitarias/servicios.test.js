import cliente, { mensajeDeError } from '../../api/cliente';
import { eliminarEvento, listarEventos, crearEvento } from '../../services/eventosService';
import { crearParticipante } from '../../services/participantesService';
import { inscribir, contarInscritosPorEvento } from '../../services/inscripcionesService';

/** Pruebas unitarias de la capa de servicios: se simula el cliente HTTP con jest.spyOn. */

describe('mensajeDeError (manejo de errores de la API)', () => {
  test.each([
    [{ code: 'ECONNABORTED' }, /tardó demasiado/],
    [{}, /No se pudo conectar/],
    [{ response: { status: 404 } }, /no existe/],
    [{ response: { status: 400 } }, /no son válidos/],
    [{ response: { status: 500 } }, /error en el servidor/],
    [{ response: { status: 418 } }, /inesperado/],
    [{ mensajeUsuario: 'Mensaje propio' }, /Mensaje propio/],
  ])('traduce %o a un mensaje claro', (error, esperado) => {
    expect(mensajeDeError(error)).toMatch(esperado);
  });
});

describe('eventosService', () => {
  test('listarEventos envía la búsqueda y los filtros como parámetros', async () => {
    const get = jest.spyOn(cliente, 'get').mockResolvedValue({ data: [] });
    await listarEventos({ buscar: '  react ', tipo: 'Taller', modalidad: '' });
    expect(get).toHaveBeenCalledWith('/eventos', { params: { _sort: 'fecha,hora', _order: 'asc,asc', q: 'react', tipo: 'Taller' } });
  });

  test('crearEvento convierte la capacidad a número', async () => {
    const post = jest.spyOn(cliente, 'post').mockResolvedValue({ data: { id: 9 } });
    await crearEvento({ titulo: 'X', capacidad: '25' });
    expect(post).toHaveBeenCalledWith('/eventos', { titulo: 'X', capacidad: 25 });
  });

  test('eliminarEvento borra primero sus inscripciones y luego el evento', async () => {
    jest.spyOn(cliente, 'get').mockResolvedValue({ data: [{ id: 4 }, { id: 7 }] });
    const del = jest.spyOn(cliente, 'delete').mockResolvedValue({});
    await eliminarEvento(3);
    expect(del.mock.calls.map((c) => c[0])).toEqual(['/inscripciones/4', '/inscripciones/7', '/eventos/3']);
  });
});

describe('participantesService', () => {
  const nuevo = { nombres: ' Ana ', apellidos: 'Torres', dni: '12345678', correo: 'ANA@UC.EDU.PE', tipo: 'Estudiante', carrera: 'Sistemas' };

  test('no registra si el DNI ya existe y devuelve el error en el campo', async () => {
    jest.spyOn(cliente, 'get').mockImplementation(async (_, { params }) => ({ data: params.dni ? [{ id: 1 }] : [] }));
    const post = jest.spyOn(cliente, 'post');
    await expect(crearParticipante(nuevo)).rejects.toMatchObject({ erroresCampo: { dni: expect.any(String) } });
    expect(post).not.toHaveBeenCalled();
  });

  test('normaliza los datos (espacios y correo en minúsculas) antes de guardar', async () => {
    jest.spyOn(cliente, 'get').mockResolvedValue({ data: [] });
    const post = jest.spyOn(cliente, 'post').mockResolvedValue({ data: { id: 1 } });
    await crearParticipante(nuevo);
    expect(post.mock.calls[0][1]).toMatchObject({ nombres: 'Ana', correo: 'ana@uc.edu.pe' });
  });
});

describe('inscripcionesService (reglas de negocio)', () => {
  const evento = { id: 1, capacidad: 2, dirigidoA: 'Todos' };
  const estudiante = { id: 5, tipo: 'Estudiante' };

  test('inscribe cuando hay cupo y no estaba inscrito', async () => {
    jest.spyOn(cliente, 'get').mockResolvedValue({ data: [{ participanteId: 1 }] });
    const post = jest.spyOn(cliente, 'post').mockResolvedValue({ data: { id: 10 } });
    await inscribir(evento, estudiante);
    expect(post).toHaveBeenCalledWith('/inscripciones', expect.objectContaining({ eventoId: 1, participanteId: 5 }));
  });

  test('impide inscribir dos veces a la misma persona', async () => {
    jest.spyOn(cliente, 'get').mockResolvedValue({ data: [{ participanteId: 5 }] });
    await expect(inscribir(evento, estudiante)).rejects.toThrow('ya está inscrito');
  });

  test('impide superar la capacidad del evento', async () => {
    jest.spyOn(cliente, 'get').mockResolvedValue({ data: [{ participanteId: 1 }, { participanteId: 2 }] });
    await expect(inscribir(evento, estudiante)).rejects.toThrow('no tiene cupos');
  });

  test('respeta el público objetivo del evento', async () => {
    jest.spyOn(cliente, 'get').mockResolvedValue({ data: [] });
    await expect(inscribir({ ...evento, dirigidoA: 'Docentes' }, estudiante)).rejects.toThrow('solo para docentes');
    await expect(inscribir({ ...evento, dirigidoA: 'Estudiantes' }, { id: 6, tipo: 'Docente' })).rejects.toThrow('solo para estudiantes');
  });

  test('contarInscritosPorEvento agrupa las inscripciones por evento', async () => {
    jest.spyOn(cliente, 'get').mockResolvedValue({ data: [{ eventoId: 1 }, { eventoId: 1 }, { eventoId: 3 }] });
    await expect(contarInscritosPorEvento()).resolves.toEqual({ 1: 2, 3: 1 });
  });
});
