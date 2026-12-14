import { Link as RouterLink } from 'react-router-dom';
import { Box, Card, CardActionArea, CardContent, Stack, Typography } from '@mui/material';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import ChipTipoEvento from './ChipTipoEvento';
import BarraCupos from './BarraCupos';
import { fechaCorta } from '../../utils/formato';

/** Tarjeta resumen de un evento. Se reutiliza en la página de inicio y en el listado. */
export default function TarjetaEvento({ evento, inscritos = 0 }) {
  const { dia, mes } = fechaCorta(evento.fecha);

  return (
    <Card sx={{ height: '100%', transition: 'box-shadow .2s, transform .2s', '&:hover': { boxShadow: 4, transform: 'translateY(-2px)' } }}>
      <CardActionArea component={RouterLink} to={`/eventos/${evento.id}`} sx={{ height: '100%', alignItems: 'stretch' }}
        aria-label={`Ver detalle de ${evento.titulo}`}>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, height: '100%' }}>
          <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
            <Box sx={{ minWidth: 56, textAlign: 'center', borderRadius: 2, bgcolor: 'primary.main', color: 'primary.contrastText', py: 0.75 }}>
              <Typography variant="h6" sx={{ lineHeight: 1 }}>{dia}</Typography>
              <Typography variant="caption" sx={{ fontWeight: 700 }}>{mes}</Typography>
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Stack direction="row" spacing={1} sx={{ mb: 0.75, flexWrap: 'wrap' }}>
                <ChipTipoEvento tipo={evento.tipo} />
                <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>{evento.modalidad}</Typography>
              </Stack>
              <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 700, lineHeight: 1.3 }}>{evento.titulo}</Typography>
            </Box>
          </Stack>

          <Stack spacing={0.5} sx={{ color: 'text.secondary' }}>
            <Typography variant="body2" sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}><AccessTimeIcon fontSize="small" /> {evento.hora} h</Typography>
            <Typography variant="body2" sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}><PlaceOutlinedIcon fontSize="small" /> {evento.lugar}</Typography>
            <Typography variant="body2" sx={{ display: 'flex', gap: 0.75, alignItems: 'center' }}><PersonOutlineIcon fontSize="small" /> {evento.ponente}</Typography>
          </Stack>

          <Box sx={{ mt: 'auto' }}>
            <BarraCupos capacidad={evento.capacidad} inscritos={inscritos} />
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
