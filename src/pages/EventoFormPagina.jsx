import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import EncabezadoPagina from '../components/comunes/EncabezadoPagina';
import FormularioEvento from '../components/eventos/FormularioEvento';
import Cargando from '../components/comunes/Cargando';
import MensajeError from '../components/comunes/MensajeError';
import useDatos from '../hooks/useDatos';
import { useNotificacion } from '../context/NotificacionContext';
import { actualizarEvento, crearEvento, obtenerEvento } from '../services/eventosService';
import { mensajeDeError } from '../api/cliente';

/** Página para registrar un evento nuevo o editar uno existente (si la URL trae :id). */
export default function EventoFormPagina() {
  const { id } = useParams();
  const esEdicion = Boolean(id);
  const navegar = useNavigate();
  const { notificar } = useNotificacion();

  const cargar = useCallback(() => (esEdicion ? obtenerEvento(id) : Promise.resolve(null)), [esEdicion, id]);
  const { datos: evento, cargando, error, recargar } = useDatos(cargar, [cargar]);

  const guardar = async (valores) => {
    try {
      const guardado = esEdicion ? await actualizarEvento(id, valores) : await crearEvento(valores);
      notificar(esEdicion ? 'Evento actualizado correctamente.' : 'Evento registrado correctamente.');
      navegar(`/eventos/${guardado.id}`);
    } catch (e) {
      notificar(mensajeDeError(e), 'error');
    }
  };

  return (
    <>
      <EncabezadoPagina
        titulo={esEdicion ? 'Editar evento' : 'Registrar evento'}
        subtitulo={esEdicion ? 'Actualiza la información del evento' : 'Completa los datos para publicar un nuevo evento'}
      />
      {cargando && <Cargando />}
      {error && <MensajeError mensaje={error} onReintentar={recargar} />}
      {!cargando && !error && (
        <FormularioEvento
          key={evento?.id ?? 'nuevo'}
          valoresIniciales={evento ?? undefined}
          esEdicion={esEdicion}
          textoBoton={esEdicion ? 'Guardar cambios' : 'Registrar evento'}
          onGuardar={guardar}
          onCancelar={() => navegar(-1)}
        />
      )}
    </>
  );
}
