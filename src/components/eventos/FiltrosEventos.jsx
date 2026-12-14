import { Box, MenuItem, Paper, TextField } from '@mui/material';
import CampoBusqueda from '../comunes/CampoBusqueda';
import { MODALIDADES, TIPOS_EVENTO } from '../../utils/validaciones';

/** Filtros del listado de eventos: texto, tipo y modalidad. */
export default function FiltrosEventos({ filtros, onCambio }) {
  const cambiar = (campo) => (valor) => onCambio({ ...filtros, [campo]: valor });

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr' } }}>
        <CampoBusqueda valor={filtros.buscar} onCambio={cambiar('buscar')} etiqueta="Buscar eventos"
          placeholder="Título, ponente, lugar…" />
        <TextField select label="Tipo" value={filtros.tipo} onChange={(e) => cambiar('tipo')(e.target.value)}>
          <MenuItem value="">Todos los tipos</MenuItem>
          {TIPOS_EVENTO.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
        </TextField>
        <TextField select label="Modalidad" value={filtros.modalidad} onChange={(e) => cambiar('modalidad')(e.target.value)}>
          <MenuItem value="">Todas</MenuItem>
          {MODALIDADES.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
        </TextField>
      </Box>
    </Paper>
  );
}
