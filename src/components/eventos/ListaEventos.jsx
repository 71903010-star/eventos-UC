import { Box } from '@mui/material';
import TarjetaEvento from './TarjetaEvento';

/** Cuadrícula responsive de tarjetas: 1 columna en celular, 2 en tablet y 3 en computadora. */
export default function ListaEventos({ eventos, conteo = {} }) {
  return (
    <Box
      component="ul"
      aria-label="Lista de eventos"
      sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: '1fr 1fr 1fr' } }}
    >
      {eventos.map((evento) => (
        <li key={evento.id}>
          <TarjetaEvento evento={evento} inscritos={conteo[evento.id] ?? 0} />
        </li>
      ))}
    </Box>
  );
}
