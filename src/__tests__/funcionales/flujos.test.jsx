import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderizarApp } from '../utils/renderizar';
import { crearApiFalsa } from '../utils/apiFalsa';

/**
 * Pruebas funcionales: recorren la aplicación completa (rutas, menú, páginas,
 * formularios y notificaciones) tal como lo haría un usuario real.
 */

async function elegir(etiqueta, opcion) {
  await userEvent.click(screen.getByRole('combobox', { name: etiqueta }));
  await userEvent.click(screen.getByRole('option', { name: opcion }));
}

describe('Flujo: gestión completa de un evento', () => {
  test('registrar → ver en el listado → buscar → editar → eliminar', async () => {
    const { db } = crearApiFalsa();
    renderizarApp('/eventos');

    // 1. Registrar
    await screen.findByText('2 eventos encontrados');
    await userEvent.click(screen.getByRole('link', { name: 'Nuevo evento' }));
    expect(await screen.findByRole('heading', { name: 'Registrar evento' })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/título del evento/i), 'Seminario de Ciberseguridad');
    await userEvent.type(screen.getByLabelText(/descripción/i), 'Buenas prácticas para proteger cuentas y datos personales.');
    await elegir(/^tipo/i, 'Seminario');
    await elegir(/modalidad/i, 'Híbrido');
    fireEvent.change(screen.getByLabelText(/fecha/i), { target: { value: '2099-06-01' } });
    fireEvent.change(screen.getByLabelText(/hora de inicio/i), { target: { value: '11:00' } });
    await userEvent.type(screen.getByLabelText(/capacidad/i), '40');
    await userEvent.type(screen.getByLabelText(/lugar o enlace/i), 'Aula 402 y Meet');
    await userEvent.type(screen.getByLabelText(/ponente/i), 'Ing. Luis Huamán');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar evento' }));

    // 2. Redirige al detalle y notifica
    expect(await screen.findByRole('heading', { name: 'Seminario de Ciberseguridad' })).toBeInTheDocument();
    expect(await screen.findByText('Evento registrado correctamente.')).toBeInTheDocument();
    expect(db.eventos).toHaveLength(3);

    // 3. Aparece en el listado y se puede buscar
    await userEvent.click(screen.getAllByRole('link', { name: 'Eventos' })[0]);
    expect(await screen.findByText('3 eventos encontrados')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Buscar eventos'), 'ciberseguridad');
    expect(await screen.findByText('1 evento encontrado')).toBeInTheDocument();

    // 4. Editar
    await userEvent.click(screen.getByRole('link', { name: /ver detalle de seminario de ciberseguridad/i }));
    await userEvent.click(await screen.findByRole('link', { name: 'Editar' }));
    const capacidad = await screen.findByLabelText(/capacidad/i);
    await userEvent.clear(capacidad);
    await userEvent.type(capacidad, '60');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText('60 cupos libres')).toBeInTheDocument();
    expect(db.eventos.find((e) => e.id === 3).capacidad).toBe(60);

    // 5. Eliminar con confirmación
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar' }));
    const dialogo = await screen.findByRole('dialog');
    expect(within(dialogo).getByText(/no se puede deshacer/i)).toBeInTheDocument();
    await userEvent.click(within(dialogo).getByRole('button', { name: 'Eliminar evento' }));
    expect(await screen.findByText('2 eventos encontrados')).toBeInTheDocument();
    expect(db.eventos.find((e) => e.id === 3)).toBeUndefined();
  });
});

describe('Flujo: participantes e inscripciones', () => {
  test('registrar participante → inscribirlo → consultar inscritos → llenar cupos → cancelar', async () => {
    const { db } = crearApiFalsa();
    renderizarApp('/participantes');

    // 1. Registrar participante (primero con DNI repetido)
    await screen.findByText('3 participantes');
    await userEvent.click(screen.getByRole('link', { name: 'Nuevo participante' }));
    await userEvent.type(await screen.findByLabelText(/nombres/i), 'Silvana');
    await userEvent.type(screen.getByLabelText(/apellidos/i), 'Fernández Guillén');
    await userEvent.type(screen.getByLabelText(/dni/i), '72345678');
    await userEvent.type(screen.getByLabelText(/correo institucional/i), 'silvana@uc.edu.pe');
    await userEvent.type(screen.getByLabelText(/carrera/i), 'Ingeniería de Sistemas');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    expect(await screen.findByText('Ya existe un participante con este DNI.')).toBeInTheDocument();

    const dni = screen.getByLabelText(/dni/i);
    await userEvent.clear(dni);
    await userEvent.type(dni, '75551234');
    await userEvent.click(screen.getByRole('button', { name: 'Registrar participante' }));
    expect(await screen.findByText('Silvana Fernández Guillén')).toBeInTheDocument();
    expect(db.participantes).toHaveLength(4);

    // 2. Ir al taller (capacidad 2, solo estudiantes) e inscribir a dos personas
    await userEvent.click(screen.getAllByRole('link', { name: 'Eventos' })[0]);
    await userEvent.click(await screen.findByRole('link', { name: /ver detalle de taller de react/i }));
    await screen.findByText('Participantes inscritos (0)');

    for (const [i, nombre] of [/silvana/i, /jorge poma/i].entries()) {
      await userEvent.click(screen.getByRole('combobox', { name: /buscar por nombre o dni/i }));
      await userEvent.click(screen.getByRole('option', { name: nombre }));
      await userEvent.click(screen.getByRole('button', { name: 'Inscribir' }));
      await screen.findByText(`Participantes inscritos (${i + 1})`);
    }

    // 3. Consultar inscritos y verificar que ya no hay cupos
    expect(await screen.findByText('Participantes inscritos (2)')).toBeInTheDocument();
    const tabla = screen.getByRole('table', { name: 'Participantes inscritos' });
    expect(within(tabla).getByText('Silvana Fernández Guillén')).toBeInTheDocument();
    expect(within(tabla).getByText('Jorge Poma Ccanto')).toBeInTheDocument();
    expect(screen.getByText('El evento llegó a su capacidad máxima.')).toBeInTheDocument();
    expect(screen.getByText('Sin cupos')).toBeInTheDocument();

    // 4. Cancelar una inscripción libera el cupo
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar inscripción de Jorge Poma Ccanto' }));
    await userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Cancelar inscripción' }));
    expect(await screen.findByText('Participantes inscritos (1)')).toBeInTheDocument();
    expect(screen.getByText('1 cupo libre')).toBeInTheDocument();
    expect(db.inscripciones.filter((i) => i.eventoId === 2)).toHaveLength(1);
  });
});

describe('Flujo: navegación', () => {
  test('el menú lleva a cada sección y una ruta desconocida muestra la página 404', async () => {
    crearApiFalsa();
    const { unmount } = renderizarApp('/');
    expect(await screen.findByText('Próximos eventos')).toBeInTheDocument();
    await userEvent.click(screen.getAllByRole('link', { name: 'Participantes' })[0]);
    expect(await screen.findByRole('heading', { name: 'Participantes' })).toBeInTheDocument();
    unmount();

    renderizarApp('/no-existe');
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Volver al inicio' }));
    expect(await screen.findByText('Próximos eventos')).toBeInTheDocument();
  });

  test('editar un participante existente carga sus datos en el formulario', async () => {
    crearApiFalsa();
    renderizarApp('/participantes/3/editar');
    expect(await screen.findByDisplayValue('Ricardo')).toBeInTheDocument();
    expect(screen.getByLabelText(/departamento académico/i)).toHaveValue('Departamento de Ingeniería');
    const correo = screen.getByLabelText(/correo institucional/i);
    await userEvent.clear(correo);
    await userEvent.type(correo, 'ricardo.gutierrez@uc.edu.pe');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByText('Participante actualizado.')).toBeInTheDocument();
  });
});
