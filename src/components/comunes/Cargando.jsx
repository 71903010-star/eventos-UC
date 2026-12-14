import { Box, CircularProgress, Typography } from '@mui/material';

/** Indicador de carga reutilizable mientras se espera la respuesta de la API. */
export default function Cargando({ texto = 'Cargando…' }) {
  return (
    <Box role="status" aria-live="polite" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 6, gap: 2 }}>
      <CircularProgress />
      <Typography color="text.secondary">{texto}</Typography>
    </Box>
  );
}
