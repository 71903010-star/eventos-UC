import { useCallback, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Paper, Typography } from '@mui/material';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import EncabezadoPagina from '../components/comunes/EncabezadoPagina';
import CampoBusqueda from '../components/comunes/CampoBusqueda';
import TablaParticipantes from '../components/participantes/TablaParticipantes';
import Cargando from '../components/comunes/Cargando';
import MensajeError from '../components/comunes/MensajeError';
import EstadoVacio from '../components/comunes/EstadoVacio';
import useDatos from '../hooks/useDatos';
import useDebounce from '../hooks/useDebounce';
import { listarParticipantes } from '../services/participantesService';

/** Listado de participantes con búsqueda por nombre, DNI o correo. */
export default function ParticipantesPagina() {
  const [buscar, setBuscar] = useState('');
  const termino = useDebounce(buscar, 350);
  const cargar = useCallback(() => listarParticipantes({ buscar: termino }), [termino]);
  const { datos, cargando, error, recargar } = useDatos(cargar, [cargar]);

  return (
    <>
      <EncabezadoPagina
        titulo="Participantes"
        subtitulo="Estudiantes y docentes registrados"
        acciones={<Button component={RouterLink} to="/participantes/nuevo" variant="contained" startIcon={<PersonAddAlt1Icon />}>Nuevo participante</Button>}
      />
      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Box sx={{ maxWidth: 520 }}>
          <CampoBusqueda valor={buscar} onCambio={setBuscar} etiqueta="Buscar participantes" placeholder="Nombre, DNI o correo" />
        </Box>
      </Paper>

      {cargando && <Cargando texto="Cargando participantes…" />}
      {error && <MensajeError mensaje={error} onReintentar={recargar} />}
      {!cargando && !error && datos && (
        datos.length === 0
          ? <EstadoVacio titulo={buscar ? 'No hay coincidencias' : 'Aún no hay participantes'} descripcion={buscar ? 'Revisa el nombre o el DNI.' : 'Registra al primer participante.'} />
          : (
            <>
              <Typography color="text.secondary" sx={{ mb: 2 }} aria-live="polite">{datos.length} participantes</Typography>
              <TablaParticipantes participantes={datos} />
            </>
          )
      )}
    </>
  );
}
