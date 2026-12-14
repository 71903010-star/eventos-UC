import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderizar } from '../utils/renderizar';
import TarjetaEvento from '../../components/eventos/TarjetaEvento';
import BarraCupos from '../../components/eventos/BarraCupos';
import ListaEventos from '../../components/eventos/ListaEventos';
import FormularioEvento from '../../components/eventos/FormularioEvento';
import FiltrosEventos from '../../components/eventos/FiltrosEventos';
import ChipTipoEvento from '../../components/eventos/ChipTipoEvento';

const evento = {
  id: 7, titulo: 'Taller de React', descripcion: 'Descripción del taller de React.', tipo: 'Taller', modalidad: 'Virtual',
  fecha: '2099-03-05', hora: '16:00', lugar: 'Zoom', ponente: 'Ing. Rivera', capacidad: 20, dirigidoA: 'Todos',
};

describe('TarjetaEvento', () => {
  test('muestra la información principal y enlaza al detalle', () => {
    renderizar(<TarjetaEvento evento={evento} inscritos={5} />);
    expect(screen.getByText('Taller de React')).toBeInTheDocument();
    expect(screen.getByText('05')).toBeInTheDocument();
    expect(screen.getByText('MAR')).toBeInTheDocument();
    expect(screen.getByText(/16:00/)).toBeInTheDocument();
    expect(screen.getByText('Ing. Rivera')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /ver detalle de taller de react/i })).toHaveAttribute('href', '/eventos/7');
  });
});

describe('BarraCupos', () => {
  test('indica los cupos libres', () => {
    renderizar(<BarraCupos capacidad={10} inscritos={9} />);
    expect(screen.getByText('9 de 10 inscritos')).toBeInTheDocument();
    expect(screen.getByText('1 cupo libre')).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '90');
  });

  test('avisa cuando no quedan cupos', () => {
    renderizar(<BarraCupos capacidad={3} inscritos={3} />);
    expect(screen.getByText('Sin cupos')).toBeInTheDocument();
  });
});

describe('ListaEventos y ChipTipoEvento', () => {
  test('dibuja una tarjeta por evento con su conteo', () => {
    renderizar(<ListaEventos eventos={[evento, { ...evento, id: 8, titulo: 'Otro evento' }]} conteo={{ 7: 2 }} />);
    const lista = screen.getByRole('list', { name: 'Lista de eventos' });
    expect(within(lista).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('2 de 20 inscritos')).toBeInTheDocument();
    expect(screen.getByText('0 de 20 inscritos')).toBeInTheDocument();
  });

  test('el chip muestra el tipo de evento', () => {
    renderizar(<ChipTipoEvento tipo="Seminario" />);
    expect(screen.getByText('Seminario')).toBeInTheDocument();
  });
});

describe('FormularioEvento', () => {
  test('muestra los errores de validación y no envía si faltan datos', async () => {
    const onGuardar = jest.fn();
    renderizar(<FormularioEvento onGuardar={onGuardar} textoBoton="Registrar evento" />);
    await userEvent.click(screen.getByRole('button', { name: 'Registrar evento' }));
    expect(await screen.findByText('El título debe tener al menos 5 caracteres.')).toBeInTheDocument();
    expect(screen.getByText('Selecciona el tipo de evento.')).toBeInTheDocument();
    expect(screen.getByText('La capacidad debe ser un número entero entre 1 y 1000.')).toBeInTheDocument();
    expect(onGuardar).not.toHaveBeenCalled();
  });

  test('envía los datos cuando el formulario es válido', async () => {
    const onGuardar = jest.fn().mockResolvedValue();
    renderizar(<FormularioEvento valoresIniciales={evento} onGuardar={onGuardar} textoBoton="Guardar" />);
    const titulo = screen.getByLabelText(/título del evento/i);
    await userEvent.clear(titulo);
    await userEvent.type(titulo, 'Taller de React avanzado');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar' }));
    expect(onGuardar).toHaveBeenCalledWith(expect.objectContaining({ titulo: 'Taller de React avanzado', capacidad: 20 }));
  });

  test('borra el error de un campo cuando el usuario lo corrige', async () => {
    renderizar(<FormularioEvento onGuardar={jest.fn()} textoBoton="Registrar" />);
    await userEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    expect(screen.getByText('Indica el nombre del ponente.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/ponente/i), { target: { value: 'Ing. Rivera' } });
    expect(screen.queryByText('Indica el nombre del ponente.')).not.toBeInTheDocument();
  });
});

describe('FiltrosEventos', () => {
  test('informa cada cambio de filtro al componente padre', async () => {
    const onCambio = jest.fn();
    renderizar(<FiltrosEventos filtros={{ buscar: '', tipo: '', modalidad: '' }} onCambio={onCambio} />);
    fireEvent.change(screen.getByLabelText('Buscar eventos'), { target: { value: 'ia' } });
    expect(onCambio).toHaveBeenLastCalledWith({ buscar: 'ia', tipo: '', modalidad: '' });

    await userEvent.click(screen.getByRole('combobox', { name: 'Tipo' }));
    await userEvent.click(screen.getByRole('option', { name: 'Seminario' }));
    expect(onCambio).toHaveBeenLastCalledWith({ buscar: '', tipo: 'Seminario', modalidad: '' });
  });
});
