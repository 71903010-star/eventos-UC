import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import EncabezadoPagina from '../components/comunes/EncabezadoPagina';
import FormularioParticipante from '../components/participantes/FormularioParticipante';
import Cargando from '../components/comunes/Cargando';
import MensajeError from '../components/comunes/MensajeError';
import useDatos from '../hooks/useDatos';
import { useNotificacion } from '../context/NotificacionContext';
import { actualizarParticipante, crearParticipante, obtenerParticipante } from '../services/participantesService';
import { mensajeDeError } from '../api/cliente';

/** Registrar un participante nuevo o editar uno existente. */
export default function ParticipanteFormPagina() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navegar = useNavigate();
  const { notificar } = useNotificacion();

  const cargar = useCallback(() => (esEdicion ? obtenerParticipante(id) : Promise.resolve(null)), [esEdicion, id]);
  const { datos, cargando, error, recargar } = useDatos(cargar, [cargar]);

  const guardar = async (valores) => {
    try {
      if (esEdicion) await actualizarParticipante(id, valores);
      else await crearParticipante(valores);
      notificar(esEdicion ? 'Participante actualizado.' : 'Participante registrado correctamente.');
      navegar('/participantes');
    } catch (e) {
      notificar(mensajeDeError(e), 'error');
      if (e.erroresCampo) throw e; // el formulario muestra el error en el campo
    }
  };

  return (
    <>
      <EncabezadoPagina
        titulo={esEdicion ? 'Editar participante' : 'Registrar participante'}
        subtitulo="Estudiantes y docentes que podrán inscribirse en los eventos"
      />
      {cargando && <Cargando />}
      {error && <MensajeError mensaje={error} onReintentar={recargar} />}
      {!cargando && !error && (
        <FormularioParticipante
          key={datos?.id ?? 'nuevo'}
          valoresIniciales={datos ?? undefined}
          textoBoton={esEdicion ? 'Guardar cambios' : 'Registrar participante'}
          onGuardar={guardar}
          onCancelar={() => navegar('/participantes')}
        />
      )}
    </>
  );
}
