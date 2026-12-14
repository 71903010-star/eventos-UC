import { Box, Typography } from '@mui/material';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';

/** Mensaje amigable cuando una lista no tiene elementos. */
export default function EstadoVacio({ titulo, descripcion, accion }) {
  return (
    <Box sx={{ textAlign: 'center', py: 6, px: 2, color: 'text.secondary' }}>
      <InboxOutlinedIcon sx={{ fontSize: 56, color: 'primary.light', mb: 1 }} />
      <Typography variant="h6" color="text.primary">{titulo}</Typography>
      {descripcion && <Typography sx={{ mt: 0.5 }}>{descripcion}</Typography>}
      {accion && <Box sx={{ mt: 2 }}>{accion}</Box>}
    </Box>
  );
}
