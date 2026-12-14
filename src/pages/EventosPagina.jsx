import { useCallback, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EncabezadoPagina from '../components/comunes/EncabezadoPagina';
import FiltrosEventos from '../components/eventos/FiltrosEventos';
import ListaEventos from '../components/eventos/ListaEventos';
import Cargando from '../components/comunes/Cargando';
import MensajeError from '../components/comunes/MensajeError';
import EstadoVacio from '../components/comunes/EstadoVacio';
import useDatos from '../hooks/useDatos';
import useDebounce from '../hooks/useDebounce';
import { listarEventos } from '../services/eventosService';
import { contarInscritosPorEvento } from '../services/inscripcionesService';

/** Listado de eventos con búsqueda y filtros. */
export default function EventosPagina() {
  const [filtros, setFiltros] = useState({ buscar: '', tipo: '', modalidad: '' });
  const buscar = useDebounce(filtros.buscar, 350);

  const cargar = useCallback(async () => {
    const [eventos, conteo] = await Promise.all([
      listarEventos({ buscar, tipo: filtros.tipo, modalidad: filtros.modalidad }),
      contarInscritosPorEvento(),
    ]);
    return { eventos, conteo };
  }, [buscar, filtros.tipo, filtros.modalidad]);

  const { datos, cargando, error, recargar } = useDatos(cargar, [cargar]);
  const hayFiltros = Boolean(filtros.buscar || filtros.tipo || filtros.modalidad);

  return (
    <>
      <EncabezadoPagina
        titulo="Eventos"
        subtitulo="Conferencias, talleres, seminarios y congresos"
        acciones={<Button component={RouterLink} to="/eventos/nuevo" variant="contained" startIcon={<AddIcon />}>Nuevo evento</Button>}
      />
      <FiltrosEventos filtros={filtros} onCambio={setFiltros} />

      {cargando && <Cargando texto="Buscando eventos…" />}
      {error && <MensajeError mensaje={error} onReintentar={recargar} />}
      {!cargando && !error && datos && (
        datos.eventos.length === 0 ? (
          <EstadoVacio
            titulo={hayFiltros ? 'No encontramos eventos con esos filtros' : 'Todavía no hay eventos'}
            descripcion={hayFiltros ? 'Prueba con otras palabras o quita los filtros.' : 'Registra el primer evento de la universidad.'}
            accion={hayFiltros
              ? <Button onClick={() => setFiltros({ buscar: '', tipo: '', modalidad: '' })}>Quitar filtros</Button>
              : <Button component={RouterLink} to="/eventos/nuevo" variant="contained">Registrar evento</Button>}
          />
        ) : (
          <>
            <Typography color="text.secondary" sx={{ mb: 2 }} aria-live="polite">
              {datos.eventos.length} {datos.eventos.length === 1 ? 'evento encontrado' : 'eventos encontrados'}
            </Typography>
            <ListaEventos eventos={datos.eventos} conteo={datos.conteo} />
          </>
        )
      )}
    </>
  );
}
