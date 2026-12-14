import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderizar } from '../utils/renderizar';
import { crearApiFalsa, simularServidorCaido } from '../utils/apiFalsa';
import EventosPagina from '../../pages/EventosPagina';
import EventoDetallePagina from '../../pages/EventoDetallePagina';
import ParticipantesPagina from '../../pages/ParticipantesPagina';
import InicioPagina from '../../pages/InicioPagina';
import cliente from '../../api/cliente';

/**
 * Pruebas de integración: página + hook useDatos + servicios + cliente Axios.
 * Solo se reemplaza la red por una API falsa en memoria que imita a json-server.
 */

describe('Integración: listado de eventos', () => {
  test('carga los eventos desde la API y muestra los cupos de cada uno', async () => {
    crearApiFalsa();
    renderizar(<EventosPagina />);
    expect(screen.getByText('Buscando eventos…')).toBeInTheDocument();
    expect(await screen.findByText('2 eventos encontrados')).toBeInTheDocument();
    expect(screen.getByText('1 de 100 inscritos')).toBeInTheDocument();
    expect(screen.getByText('0 de 2 inscritos')).toBeInTheDocument();
  });

  test('la búsqueda envía el parámetro "q" a la API y filtra los resultados', async () => {
    const { llamadas } = crearApiFalsa();
    renderizar(<EventosPagina />);
    await screen.findByText('2 eventos encontrados');
    await userEvent.type(screen.getByLabelText('Buscar eventos'), 'react');
    expect(await screen.findByText('1 evento encontrado')).toBeInTheDocument();
    expect(screen.getByText('Taller de React desde cero')).toBeInTheDocument();
    expect(llamadas.some((l) => l.url === '/eventos' && l.params.q === 'react')).toBe(true);
  });

  test('filtra por tipo usando el parámetro "tipo"', async () => {
    const { llamadas } = crearApiFalsa();
    renderizar(<EventosPagina />);
    await screen.findByText('2 eventos encontrados');
    await userEvent.click(screen.getByRole('combobox', { name: 'Tipo' }));
    await userEvent.click(screen.getByRole('option', { name: 'Conferencia' }));
    expect(await screen.findByText('1 evento encontrado')).toBeInTheDocument();
    expect(llamadas.some((l) => l.params?.tipo === 'Conferencia')).toBe(true);
  });

  test('si no hay coincidencias muestra un estado vacío con opción de quitar filtros', async () => {
    crearApiFalsa();
    renderizar(<EventosPagina />);
    await screen.findByText('2 eventos encontrados');
    await userEvent.type(screen.getByLabelText('Buscar eventos'), 'xyz');
    expect(await screen.findByText('No encontramos eventos con esos filtros')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }));
    expect(await screen.findByText('2 eventos encontrados')).toBeInTheDocument();
  });

  test('muestra un error claro si el servidor no responde y permite reintentar', async () => {
    simularServidorCaido();
    renderizar(<EventosPagina />);
    expect(await screen.findByText(/no se pudo conectar con el servidor/i)).toBeInTheDocument();
    crearApiFalsa(); // el servidor "vuelve"
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('2 eventos encontrados')).toBeInTheDocument();
  });
});

describe('Integración: detalle del evento e inscripciones', () => {
  const abrirDetalle = (id) => renderizar(<EventoDetallePagina />, { ruta: `/eventos/${id}`, patron: '/eventos/:id' });

  test('consulta los inscritos usando _expand=participante', async () => {
    const { llamadas } = crearApiFalsa();
    abrirDetalle(1);
    expect(await screen.findByText('Participantes inscritos (1)')).toBeInTheDocument();
    expect(screen.getByText('Ana Lucía Torres Mendoza')).toBeInTheDocument();
    expect(llamadas).toContainEqual(expect.objectContaining({ url: '/inscripciones', params: expect.objectContaining({ eventoId: '1', _expand: 'participante' }) }));
  });

  test('inscribe a un participante con un POST y actualiza la tabla', async () => {
    const { llamadas, db } = crearApiFalsa();
    abrirDetalle(1);
    await screen.findByText('Participantes inscritos (1)');
    await userEvent.click(screen.getByRole('combobox', { name: /buscar por nombre o dni/i }));
    await userEvent.click(screen.getByRole('option', { name: /jorge poma/i }));
    await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
    expect(await screen.findByText('Participantes inscritos (2)')).toBeInTheDocument();
    expect(await screen.findByText('Jorge Poma Ccanto fue inscrito(a) en el evento.')).toBeInTheDocument();
    expect(llamadas).toContainEqual(expect.objectContaining({ metodo: 'POST', url: '/inscripciones', cuerpo: expect.objectContaining({ eventoId: 1, participanteId: 2 }) }));
    expect(db.inscripciones).toHaveLength(2);
  });

  test('muestra la regla de negocio cuando el evento es solo para estudiantes', async () => {
    crearApiFalsa();
    abrirDetalle(2);
    await screen.findByText('Participantes inscritos (0)');
    await userEvent.click(screen.getByRole('combobox', { name: /buscar por nombre o dni/i }));
    await userEvent.click(screen.getByRole('option', { name: /ricardo/i }));
    await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
    expect(await screen.findByText('Este evento es solo para estudiantes.')).toBeInTheDocument();
    expect(screen.getByText('Participantes inscritos (0)')).toBeInTheDocument();
  });

  test('si el evento no existe muestra el error 404 de la API', async () => {
    crearApiFalsa();
    abrirDetalle(999);
    expect(await screen.findByText(/no existe o fue eliminado/i)).toBeInTheDocument();
  });
});

describe('Integración: participantes e inicio', () => {
  test('busca participantes por DNI', async () => {
    crearApiFalsa();
    renderizar(<ParticipantesPagina />);
    expect(await screen.findByText('3 participantes')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Buscar participantes'), '40123456');
    await waitFor(() => expect(screen.getByText('1 participantes')).toBeInTheDocument());
    expect(screen.getByText('Ricardo Gutiérrez Vila')).toBeInTheDocument();
  });

  test('el panel de inicio calcula los indicadores con tres peticiones en paralelo', async () => {
    crearApiFalsa();
    renderizar(<InicioPagina />);
    expect(await screen.findByText('Eventos registrados')).toBeInTheDocument();
    expect(screen.getByText('Participantes').previousSibling).toHaveTextContent('3');
    expect(screen.getByText('Inscripciones').previousSibling).toHaveTextContent('1');
    expect(cliente.get).toHaveBeenCalledWith('/participantes', expect.anything());
  });
});
