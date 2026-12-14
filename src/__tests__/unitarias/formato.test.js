import { cupos, fechaCorta, fechaLarga, iniciales, nombreCompleto } from '../../utils/formato';

describe('formato de fechas', () => {
  test('fechaLarga muestra día de la semana, día, mes y año', () => {
    expect(fechaLarga('2027-01-15')).toBe('viernes 15 de enero de 2027');
  });

  test('fechaLarga devuelve texto vacío si la fecha no es válida', () => {
    expect(fechaLarga('ayer')).toBe('');
    expect(fechaLarga(undefined)).toBe('');
  });

  test('fechaCorta devuelve día y mes abreviado', () => {
    expect(fechaCorta('2027-09-03')).toEqual({ dia: '03', mes: 'SET' });
    expect(fechaCorta('')).toEqual({ dia: '--', mes: '---' });
  });
});

describe('cupos', () => {
  test('calcula cupos disponibles y porcentaje de ocupación', () => {
    expect(cupos(40, 10)).toEqual({ disponibles: 30, porcentaje: 25, lleno: false });
  });

  test('marca el evento como lleno cuando no quedan cupos', () => {
    expect(cupos(3, 3)).toEqual({ disponibles: 0, porcentaje: 100, lleno: true });
  });

  test('nunca devuelve valores negativos ni mayores a 100 %', () => {
    expect(cupos(2, 5)).toEqual({ disponibles: 0, porcentaje: 100, lleno: true });
    expect(cupos(0, 0).porcentaje).toBe(0);
  });
});

describe('nombres', () => {
  const p = { nombres: 'Ana Lucía', apellidos: 'Torres Mendoza' };
  test('nombreCompleto une nombres y apellidos', () => {
    expect(nombreCompleto(p)).toBe('Ana Lucía Torres Mendoza');
  });
  test('iniciales toma la primera letra del nombre y del apellido', () => {
    expect(iniciales(p)).toBe('AT');
    expect(iniciales(null)).toBe('');
  });
});
