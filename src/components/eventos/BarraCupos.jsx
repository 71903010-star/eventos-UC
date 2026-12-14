import { Box, LinearProgress, Typography } from '@mui/material';
import { cupos } from '../../utils/formato';

/** Barra que muestra cuántos cupos quedan en un evento. */
export default function BarraCupos({ capacidad, inscritos }) {
  const { disponibles, porcentaje, lleno } = cupos(capacidad, inscritos);
  const color = lleno ? 'error' : porcentaje >= 80 ? 'warning' : 'primary';

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
        <Typography variant="body2" color="text.secondary">{inscritos} de {capacidad} inscritos</Typography>
        <Typography variant="body2" sx={{ fontWeight: 600, color: lleno ? 'error.main' : 'text.primary' }}>
          {lleno ? 'Sin cupos' : `${disponibles} ${disponibles === 1 ? 'cupo libre' : 'cupos libres'}`}
        </Typography>
      </Box>
      <LinearProgress variant="determinate" value={porcentaje} color={color}
        aria-label={`Ocupación del evento: ${porcentaje}%`} sx={{ height: 8, borderRadius: 4 }} />
    </Box>
  );
}
