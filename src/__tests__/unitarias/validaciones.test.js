import { esValido, hoyISO, validarEvento, validarParticipante } from '../../utils/validaciones';

const eventoValido = {
  titulo: 'Taller de React', descripcion: 'Aprende componentes, props y estado con ejemplos.',
  tipo: 'Taller', modalidad: 'Presencial', dirigidoA: 'Todos', fecha: '2099-05-10', hora: '09:30',
  lugar: 'Aula 301', ponente: 'Ing. Rivera', capacidad: '30',
};

describe('validarEvento', () => {
  test('acepta un evento con todos los datos correctos', () => {
    expect(esValido(validarEvento(eventoValido))).toBe(true);
  });

  test.each([
    ['titulo', 'Hola', 'al menos 5'],
    ['titulo', 'x'.repeat(121), '120'],
    ['descripcion', 'Muy corta', '20 caracteres'],
    ['tipo', 'Fiesta', 'tipo'],
    ['modalidad', '', 'modalidad'],
    ['dirigidoA', 'Nadie', 'dirigido'],
    ['fecha', '15/01/2027', 'fecha'],
    ['hora', '25:00', 'hora'],
    ['lugar', 'A', 'lugar'],
    ['ponente', '', 'ponente'],
    ['capacidad', '0', 'entre 1 y 1000'],
    ['capacidad', '1001', 'entre 1 y 1000'],
    ['capacidad', '2.5', 'entero'],
  ])('rechaza %s = "%s"', (campo, valor, mensaje) => {
    const errores = validarEvento({ ...eventoValido, [campo]: valor });
    expect(errores[campo]).toEqual(expect.stringContaining(mensaje));
  });

  test('rechaza fechas pasadas al crear, pero las permite al editar', () => {
    const pasado = { ...eventoValido, fecha: '2020-01-01' };
    expect(validarEvento(pasado).fecha).toMatch(/anterior a hoy/);
    expect(validarEvento(pasado, { permitirFechaPasada: true }).fecha).toBeUndefined();
  });

  test('ignora espacios al inicio y al final', () => {
    expect(validarEvento({ ...eventoValido, titulo: '   Hola   ' }).titulo).toBeDefined();
  });
});

describe('validarParticipante', () => {
  const valido = { nombres: 'Ana', apellidos: 'Torres', dni: '12345678', correo: 'ana@uc.edu.pe', tipo: 'Estudiante', carrera: 'Sistemas' };

  test('acepta datos correctos', () => {
    expect(validarParticipante(valido)).toEqual({});
  });

  test.each([
    ['dni', '1234567'], ['dni', '1234567a'], ['correo', 'ana@'], ['correo', 'ana uc.edu.pe'],
    ['tipo', 'Administrativo'], ['nombres', ''], ['apellidos', ' '], ['carrera', 'TI'],
  ])('rechaza %s = "%s"', (campo, valor) => {
    expect(validarParticipante({ ...valido, [campo]: valor })[campo]).toBeDefined();
  });
});

describe('hoyISO', () => {
  test('devuelve la fecha en formato AAAA-MM-DD con ceros a la izquierda', () => {
    expect(hoyISO(new Date(2027, 0, 5))).toBe('2027-01-05');
  });
});
