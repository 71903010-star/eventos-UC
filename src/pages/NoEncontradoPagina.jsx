import { Link as RouterLink } from 'react-router-dom';
import { Box, Button, Typography } from '@mui/material';
import TravelExploreIcon from '@mui/icons-material/TravelExplore';

/** Página para rutas que no existen (error 404). */
export default function NoEncontradoPagina() {
  return (
    <Box sx={{ textAlign: 'center', py: 8 }}>
      <TravelExploreIcon sx={{ fontSize: 72, color: 'primary.light' }} />
      <Typography variant="h4" component="h1" sx={{ mt: 2 }}>Página no encontrada</Typography>
      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>La dirección que buscas no existe.</Typography>
      <Button component={RouterLink} to="/" variant="contained">Volver al inicio</Button>
    </Box>
  );
}
