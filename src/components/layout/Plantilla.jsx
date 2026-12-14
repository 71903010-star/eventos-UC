import { Outlet } from 'react-router-dom';
import { Box, Container, Typography } from '@mui/material';
import BarraNavegacion from './BarraNavegacion';

/** Estructura común de todas las páginas: barra superior, contenido y pie de página. */
export default function Plantilla() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <BarraNavegacion />
      <Container component="main" maxWidth="lg" sx={{ py: { xs: 3, md: 4 }, flexGrow: 1 }}>
        <Outlet />
      </Container>
      <Box component="footer" sx={{ py: 2, textAlign: 'center', borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Typography variant="body2" color="text.secondary">
          EventosUC · Plataforma de eventos académicos · Desarrollo de Aplicaciones Web
        </Typography>
      </Box>
    </Box>
  );
}
