import { Link as RouterLink } from 'react-router-dom';
import {
  Avatar, Chip, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { iniciales, nombreCompleto } from '../../utils/formato';

/** Tabla de participantes. En pantallas pequeñas se desplaza horizontalmente. */
export default function TablaParticipantes({ participantes }) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table aria-label="Tabla de participantes" size="medium">
        <TableHead>
          <TableRow>
            <TableCell>Participante</TableCell>
            <TableCell>DNI</TableCell>
            <TableCell>Tipo</TableCell>
            <TableCell>Carrera / Departamento</TableCell>
            <TableCell align="right">Acciones</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {participantes.map((p) => (
            <TableRow key={p.id} hover>
              <TableCell>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                  <Avatar sx={{ bgcolor: p.tipo === 'Docente' ? 'secondary.main' : 'primary.light', color: p.tipo === 'Docente' ? 'secondary.contrastText' : '#fff', width: 36, height: 36, fontSize: 14 }}>
                    {iniciales(p)}
                  </Avatar>
                  <div>
                    <Typography sx={{ fontWeight: 600 }}>{nombreCompleto(p)}</Typography>
                    <Typography variant="body2" color="text.secondary">{p.correo}</Typography>
                  </div>
                </Stack>
              </TableCell>
              <TableCell>{p.dni}</TableCell>
              <TableCell><Chip size="small" label={p.tipo} color={p.tipo === 'Docente' ? 'secondary' : 'default'} /></TableCell>
              <TableCell>{p.carrera}</TableCell>
              <TableCell align="right">
                <Tooltip title="Editar">
                  <IconButton component={RouterLink} to={`/participantes/${p.id}/editar`} aria-label={`Editar a ${nombreCompleto(p)}`}>
                    <EditOutlinedIcon />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
