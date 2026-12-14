import {
  Chip, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography,
} from '@mui/material';
import PersonRemoveOutlinedIcon from '@mui/icons-material/PersonRemoveOutlined';
import EstadoVacio from '../comunes/EstadoVacio';
import { nombreCompleto } from '../../utils/formato';

/** Lista de participantes inscritos en un evento, con opción de cancelar la inscripción. */
export default function TablaInscritos({ inscritos, onCancelar }) {
  if (inscritos.length === 0) {
    return (
      <Paper variant="outlined">
        <EstadoVacio titulo="Aún no hay inscritos" descripcion="Usa el formulario de arriba para inscribir al primer participante." />
      </Paper>
    );
  }

  return (
    <TableContainer component={Paper} variant="outlined">
      <Table aria-label="Participantes inscritos" size="small">
        <TableHead>
          <TableRow>
            <TableCell>#</TableCell>
            <TableCell>Participante</TableCell>
            <TableCell>DNI</TableCell>
            <TableCell>Tipo</TableCell>
            <TableCell>Fecha de inscripción</TableCell>
            <TableCell align="right">Acción</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {inscritos.map((ins, i) => (
            <TableRow key={ins.id} hover>
              <TableCell>{i + 1}</TableCell>
              <TableCell>
                <Typography sx={{ fontWeight: 600 }}>{nombreCompleto(ins.participante)}</Typography>
                <Typography variant="body2" color="text.secondary">{ins.participante.correo}</Typography>
              </TableCell>
              <TableCell>{ins.participante.dni}</TableCell>
              <TableCell><Chip size="small" label={ins.participante.tipo} /></TableCell>
              <TableCell>{new Date(ins.fechaInscripcion).toLocaleDateString('es-PE')}</TableCell>
              <TableCell align="right">
                <Tooltip title="Cancelar inscripción">
                  <IconButton color="error" onClick={() => onCancelar(ins)} aria-label={`Cancelar inscripción de ${nombreCompleto(ins.participante)}`}>
                    <PersonRemoveOutlinedIcon />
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
