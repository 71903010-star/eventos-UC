import { useCallback, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Box, Breadcrumbs, Button, Divider, Link, Paper, Stack, Typography } from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import LaptopIcon from '@mui/icons-material/Laptop';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import ChipTipoEvento from '../components/eventos/ChipTipoEvento';
import BarraCupos from '../components/eventos/BarraCupos';
import FormularioInscripcion from '../components/inscripciones/FormularioInscripcion';
import TablaInscritos from '../components/inscripciones/TablaInscritos';
import DialogoConfirmacion from '../components/comunes/DialogoConfirmacion';
import Cargando from '../components/comunes/Cargando';
import MensajeError from '../components/comunes/MensajeError';
import useDatos from '../hooks/useDatos';
import { useNotificacion } from '../context/NotificacionContext';
import { eliminarEvento, obtenerEvento } from '../services/eventosService';
import { listarParticipantes } from '../services/participantesService';
import { cancelarInscripcion, inscribir, listarInscritos } from '../services/inscripcionesService';
import { cupos, fechaLarga, nombreCompleto } from '../utils/formato';
import { mensajeDeError } from '../api/cliente';

function Dato({ icono, etiqueta, valor }) {
  return (
    <Stack direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
      <Box sx={{ color: 'primary.main', mt: 0.25 }}>{icono}</Box>
      <Box>
        <Typography variant="caption" color="text.secondary">{etiqueta}</Typography>
        <Typography>{valor}</Typography>
      </Box>
    </Stack>
  );
}

/** Detalle de un evento: información, inscripción de participantes y lista de inscritos. */
export default function EventoDetallePagina() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { notificar } = useNotificacion();
  const [confirmar, setConfirmar] = useState(null); // { tipo: 'evento' } o { tipo: 'inscripcion', inscripcion }
  const [procesando, setProcesando] = useState(false);

  const cargar = useCallback(async () => {
    const [evento, inscritos, participantes] = await Promise.all([obtenerEvento(id), listarInscritos(id), listarParticipantes()]);
    return { evento, inscritos, participantes };
  }, [id]);
  const { datos, setDatos, cargando, error, recargar } = useDatos(cargar, [cargar]);

  if (cargando) return <Cargando texto="Cargando evento…" />;
  if (error) return <MensajeError mensaje={error} onReintentar={recargar} />;

  const { evento, inscritos, participantes } = datos;
  const { lleno } = cupos(evento.capacidad, inscritos.length);

  const alInscribir = async (participante) => {
    try {
      const nueva = await inscribir(evento, participante);
      // Actualiza el estado local sin volver a pedir todo a la API.
      setDatos((d) => ({ ...d, inscritos: [...d.inscritos, { ...nueva, participante }] }));
      notificar(`${nombreCompleto(participante)} fue inscrito(a) en el evento.`);
      return true;
    } catch (e) {
      notificar(mensajeDeError(e), 'error');
      return false;
    }
  };

  const alConfirmar = async () => {
    setProcesando(true);
    try {
      if (confirmar.tipo === 'evento') {
        await eliminarEvento(evento.id);
        notificar('Evento eliminado.');
        navegar('/eventos');
        return;
      }
      await cancelarInscripcion(confirmar.inscripcion.id);
      setDatos((d) => ({ ...d, inscritos: d.inscritos.filter((i) => i.id !== confirmar.inscripcion.id) }));
      notificar('Inscripción cancelada.');
      setConfirmar(null);
    } catch (e) {
      notificar(mensajeDeError(e), 'error');
      setConfirmar(null);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <>
      <Breadcrumbs sx={{ mb: 2 }} aria-label="Ruta de navegación">
        <Link component={RouterLink} to="/eventos" underline="hover" color="inherit">Eventos</Link>
        <Typography color="text.primary" noWrap sx={{ maxWidth: 260 }}>{evento.titulo}</Typography>
      </Breadcrumbs>

      <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ maxWidth: 720 }}>
            <ChipTipoEvento tipo={evento.tipo} tamano="medium" />
            <Typography variant="h4" component="h1" sx={{ mt: 1.5 }}>{evento.titulo}</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>{evento.descripcion}</Typography>
          </Box>
          <Stack direction="row" spacing={1} sx={{ alignSelf: 'flex-start' }}>
            <Button component={RouterLink} to={`/eventos/${evento.id}/editar`} variant="outlined" startIcon={<EditOutlinedIcon />}>Editar</Button>
            <Button color="error" variant="outlined" startIcon={<DeleteOutlineIcon />} onClick={() => setConfirmar({ tipo: 'evento' })}>Eliminar</Button>
          </Stack>
        </Box>

        <Divider sx={{ my: 3 }} />

        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' } }}>
          <Dato icono={<EventIcon />} etiqueta="Fecha" valor={fechaLarga(evento.fecha)} />
          <Dato icono={<AccessTimeIcon />} etiqueta="Hora" valor={`${evento.hora} h`} />
          <Dato icono={<PlaceOutlinedIcon />} etiqueta="Lugar" valor={evento.lugar} />
          <Dato icono={<PersonOutlineIcon />} etiqueta="Ponente" valor={evento.ponente} />
          <Dato icono={<LaptopIcon />} etiqueta="Modalidad" valor={evento.modalidad} />
          <Dato icono={<GroupsOutlinedIcon />} etiqueta="Dirigido a" valor={evento.dirigidoA} />
        </Box>
        <Box sx={{ mt: 3, maxWidth: 480 }}>
          <BarraCupos capacidad={evento.capacidad} inscritos={inscritos.length} />
        </Box>
      </Paper>

      <Box sx={{ display: 'grid', gap: 2 }}>
        <FormularioInscripcion
          participantes={participantes}
          idsInscritos={inscritos.map((i) => Number(i.participanteId))}
          lleno={lleno}
          onInscribir={alInscribir}
        />
        <Typography variant="h6" component="h2">Participantes inscritos ({inscritos.length})</Typography>
        <TablaInscritos inscritos={inscritos} onCancelar={(inscripcion) => setConfirmar({ tipo: 'inscripcion', inscripcion })} />
      </Box>

      <DialogoConfirmacion
        abierto={Boolean(confirmar)}
        procesando={procesando}
        titulo={confirmar?.tipo === 'evento' ? '¿Eliminar este evento?' : '¿Cancelar la inscripción?'}
        mensaje={confirmar?.tipo === 'evento'
          ? `Se eliminará "${evento.titulo}" y sus ${inscritos.length} inscripciones. Esta acción no se puede deshacer.`
          : `Se retirará a ${nombreCompleto(confirmar?.inscripcion?.participante)} de este evento.`}
        textoConfirmar={confirmar?.tipo === 'evento' ? 'Eliminar evento' : 'Cancelar inscripción'}
        onConfirmar={alConfirmar}
        onCancelar={() => setConfirmar(null)}
      />
    </>
  );
}
