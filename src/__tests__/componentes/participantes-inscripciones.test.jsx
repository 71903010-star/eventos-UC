import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderizar } from '../utils/renderizar';
import FormularioParticipante from '../../components/participantes/FormularioParticipante';
import TablaParticipantes from '../../components/participantes/TablaParticipantes';
import FormularioInscripcion from '../../components/inscripciones/FormularioInscripcion';
import TablaInscritos from '../../components/inscripciones/TablaInscritos';
import DialogoConfirmacion from '../../components/comunes/DialogoConfirmacion';
import CampoBusqueda from '../../components/comunes/CampoBusqueda';
import MensajeError from '../../components/comunes/MensajeError';

const ana = { id: 1, nombres: 'Ana', apellidos: 'Torres', dni: '72345678', correo: 'ana@uc.edu.pe', tipo: 'Estudiante', carrera: 'Sistemas' };
const ricardo = { id: 3, nombres: 'Ricardo', apellidos: 'Gutiérrez', dni: '40123456', correo: 'rg@uc.edu.pe', tipo: 'Docente', carrera: 'Departamento de Ingeniería' };

describe('FormularioParticipante', () => {
  test('el DNI solo acepta números y máximo 8 dígitos', async () => {
    renderizar(<FormularioParticipante onGuardar={jest.fn()} />);
    const dni = screen.getByLabelText(/dni/i);
    await userEvent.type(dni, '12ab345678999');
    expect(dni).toHaveValue('12345678');
  });

  test('cambia la etiqueta a "Departamento académico" para docentes', async () => {
    renderizar(<FormularioParticipante onGuardar={jest.fn()} />);
    await userEvent.click(screen.getByRole('combobox', { name: /tipo de participante/i }));
    await userEvent.click(screen.getByRole('option', { name: 'Docente' }));
    expect(screen.getByLabelText(/departamento académico/i)).toBeInTheDocument();
  });

  test('muestra en el campo el error de duplicado que devuelve el servicio', async () => {
    const error = Object.assign(new Error('dup'), { erroresCampo: { dni: 'Ya existe un participante con este DNI.' } });
    renderizar(<FormularioParticipante valoresIniciales={ana} onGuardar={jest.fn().mockRejectedValue(error)} />);
    await userEvent.click(screen.getByRole('button', { name: /registrar participante/i }));
    expect(await screen.findByText('Ya existe un participante con este DNI.')).toBeInTheDocument();
  });
});

describe('TablaParticipantes', () => {
  test('lista a cada participante con su enlace de edición', () => {
    renderizar(<TablaParticipantes participantes={[ana, ricardo]} />);
    expect(screen.getAllByRole('row')).toHaveLength(3); // cabecera + 2 filas
    expect(screen.getByRole('link', { name: 'Editar a Ricardo Gutiérrez' })).toHaveAttribute('href', '/participantes/3/editar');
  });
});

describe('FormularioInscripcion', () => {
  test('no ofrece a quienes ya están inscritos', async () => {
    renderizar(<FormularioInscripcion participantes={[ana, ricardo]} idsInscritos={[1]} onInscribir={jest.fn()} />);
    await userEvent.click(screen.getByRole('combobox', { name: /buscar por nombre o dni/i }));
    const opciones = screen.getAllByRole('option').map((o) => o.textContent);
    expect(opciones).toEqual(['Ricardo Gutiérrez · DNI 40123456']);
  });

  test('envía el participante elegido y limpia la selección', async () => {
    const onInscribir = jest.fn().mockResolvedValue(true);
    renderizar(<FormularioInscripcion participantes={[ana]} onInscribir={onInscribir} />);
    const boton = screen.getByRole('button', { name: 'Inscribir' });
    expect(boton).toBeDisabled();
    await userEvent.click(screen.getByRole('combobox', { name: /buscar por nombre o dni/i }));
    await userEvent.click(screen.getByRole('option', { name: /ana torres/i }));
    await userEvent.click(boton);
    expect(onInscribir).toHaveBeenCalledWith(ana);
    await waitFor(() => expect(screen.getByRole('combobox', { name: /buscar por nombre o dni/i })).toHaveValue(''));
  });

  test('muestra un aviso cuando el evento está lleno', () => {
    renderizar(<FormularioInscripcion participantes={[ana]} lleno onInscribir={jest.fn()} />);
    expect(screen.getByText('El evento llegó a su capacidad máxima.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Inscribir' })).not.toBeInTheDocument();
  });
});

describe('TablaInscritos', () => {
  test('muestra un estado vacío si no hay inscritos', () => {
    renderizar(<TablaInscritos inscritos={[]} onCancelar={jest.fn()} />);
    expect(screen.getByText('Aún no hay inscritos')).toBeInTheDocument();
  });

  test('permite cancelar la inscripción de un participante', async () => {
    const onCancelar = jest.fn();
    const inscripcion = { id: 9, participanteId: 1, fechaInscripcion: '2026-12-01T10:00:00Z', participante: ana };
    renderizar(<TablaInscritos inscritos={[inscripcion]} onCancelar={onCancelar} />);
    const fila = screen.getAllByRole('row')[1];
    expect(within(fila).getByText('Ana Torres')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar inscripción de Ana Torres' }));
    expect(onCancelar).toHaveBeenCalledWith(inscripcion);
  });
});

describe('Componentes comunes', () => {
  test('DialogoConfirmacion llama a confirmar o cancelar', async () => {
    const onConfirmar = jest.fn();
    const onCancelar = jest.fn();
    renderizar(<DialogoConfirmacion abierto titulo="¿Eliminar?" mensaje="No se puede deshacer" onConfirmar={onConfirmar} onCancelar={onCancelar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onConfirmar).toHaveBeenCalledTimes(1);
    expect(onCancelar).toHaveBeenCalledTimes(1);
  });

  test('CampoBusqueda permite limpiar el texto', async () => {
    const onCambio = jest.fn();
    renderizar(<CampoBusqueda valor="react" onCambio={onCambio} etiqueta="Buscar" />);
    await userEvent.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }));
    expect(onCambio).toHaveBeenCalledWith('');
  });

  test('MensajeError ofrece reintentar', async () => {
    const onReintentar = jest.fn();
    renderizar(<MensajeError mensaje="Servidor apagado" onReintentar={onReintentar} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Servidor apagado');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onReintentar).toHaveBeenCalled();
  });
});
