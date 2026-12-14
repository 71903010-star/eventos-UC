import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Paper, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import HowToRegOutlinedIcon from '@mui/icons-material/HowToRegOutlined';
import ListaEventos from '../components/eventos/ListaEventos';
import Cargando from '../components/comunes/Cargando';
import MensajeError from '../components/comunes/MensajeError';
import EstadoVacio from '../components/comunes/EstadoVacio';
import useDatos from '../hooks/useDatos';
import { listarEventos } from '../services/eventosService';
import { listarParticipantes } from '../services/participantesService';
import { contarInscritosPorEvento } from '../services/inscripcionesService';
import { hoyISO } from '../utils/validaciones';

/** Carga en paralelo todo lo que necesita el panel de inicio. */
async function cargarResumen() {
  const [eventos, participantes, conteo] = await Promise.all([listarEventos(), listarParticipantes(), contarInscritosPorEvento()]);
  const hoy = hoyISO();
  return {
    proximos: eventos.filter((e) => e.fecha >= hoy).slice(0, 3),
    totalEventos: eventos.length,
    totalParticipantes: participantes.length,
    totalInscripciones: Object.values(conteo).reduce((a, b) => a + b, 0),
    conteo,
  };
}

function Indicador({ icono, valor, texto }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 2 }}>
      <Box sx={{ bgcolor: 'primary.main', color: '#fff', borderRadius: 2, p: 1.25, display: 'flex' }}>{icono}</Box>
      <Box>
        <Typography variant="h5" component="p">{valor}</Typography>
        <Typography color="text.secondary" variant="body2">{texto}</Typography>
      </Box>
    </Paper>
  );
}

export default function InicioPagina() {
  const { datos, cargando, error, recargar } = useDatos(cargarResumen);

  return (
    <>
      <Paper sx={{ p: { xs: 3, md: 5 }, mb: 4, color: '#fff', background: 'linear-gradient(135deg, #5b2a86 0%, #7e4fae 100%)', borderRadius: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>Eventos académicos de la universidad</Typography>
        <Typography sx={{ opacity: 0.9, maxWidth: 640, mb: 3 }}>
          Publica conferencias, talleres y seminarios, registra a estudiantes y docentes, e inscríbelos en segundos.
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
          <Button component={RouterLink} to="/eventos/nuevo" variant="contained" color="secondary" startIcon={<AddIcon />}>Registrar evento</Button>
          <Button component={RouterLink} to="/eventos" variant="outlined" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.6)' }}>Ver todos los eventos</Button>
        </Box>
      </Paper>

      {cargando && <Cargando texto="Cargando resumen…" />}
      {error && <MensajeError mensaje={error} onReintentar={recargar} />}

      {datos && (
        <>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, mb: 4 }}>
            <Indicador icono={<CalendarMonthOutlinedIcon />} valor={datos.totalEventos} texto="Eventos registrados" />
            <Indicador icono={<PeopleAltOutlinedIcon />} valor={datos.totalParticipantes} texto="Participantes" />
            <Indicador icono={<HowToRegOutlinedIcon />} valor={datos.totalInscripciones} texto="Inscripciones" />
          </Box>

          <Typography variant="h5" component="h2" sx={{ mb: 2 }}>Próximos eventos</Typography>
          {datos.proximos.length === 0
            ? <EstadoVacio titulo="No hay eventos próximos" descripcion="Registra un evento para que aparezca aquí." />
            : <ListaEventos eventos={datos.proximos} conteo={datos.conteo} />}
        </>
      )}
    </>
  );
}
