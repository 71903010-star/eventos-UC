import { useState } from 'react';
import { Box, Button, MenuItem, Paper, TextField } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { esValido, MODALIDADES, PUBLICOS, TIPOS_EVENTO, validarEvento } from '../../utils/validaciones';

export const EVENTO_VACIO = {
  titulo: '', descripcion: '', tipo: '', modalidad: '', dirigidoA: 'Todos',
  fecha: '', hora: '', lugar: '', ponente: '', capacidad: '',
};

/**
 * Formulario reutilizable para registrar y editar eventos.
 * Valida en el navegador antes de enviar y muestra los errores debajo de cada campo.
 */
export default function FormularioEvento({ valoresIniciales = EVENTO_VACIO, onGuardar, onCancelar, textoBoton = 'Guardar', esEdicion = false }) {
  const [valores, setValores] = useState({ ...EVENTO_VACIO, ...valoresIniciales });
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  const cambiar = (e) => {
    const { name, value } = e.target;
    setValores((v) => ({ ...v, [name]: value }));
    if (errores[name]) setErrores((er) => ({ ...er, [name]: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    const encontrados = validarEvento(valores, { permitirFechaPasada: esEdicion });
    setErrores(encontrados);
    if (!esValido(encontrados)) return;
    setGuardando(true);
    try {
      await onGuardar(valores);
    } finally {
      setGuardando(false);
    }
  };

  // Propiedades comunes de cada campo: valor, error y texto de ayuda.
  const campo = (name, label, extra = {}) => ({
    name, label, value: valores[name], onChange: cambiar,
    error: Boolean(errores[name]), helperText: errores[name] ?? extra.ayuda ?? ' ', ...extra.props,
  });

  return (
    <Paper variant="outlined" component="form" onSubmit={enviar} noValidate sx={{ p: { xs: 2, md: 3 } }} aria-label="Formulario de evento">
      <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', md: 'repeat(6, 1fr)' } }}>
        <Box sx={{ gridColumn: { md: 'span 6' } }}>
          <TextField {...campo('titulo', 'Título del evento', { props: { required: true, autoFocus: !esEdicion } })} />
        </Box>
        <Box sx={{ gridColumn: { md: 'span 6' } }}>
          <TextField {...campo('descripcion', 'Descripción', { props: { multiline: true, minRows: 3, required: true } })} />
        </Box>
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <TextField select {...campo('tipo', 'Tipo', { props: { required: true } })}>
            {TIPOS_EVENTO.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
          </TextField>
        </Box>
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <TextField select {...campo('modalidad', 'Modalidad', { props: { required: true } })}>
            {MODALIDADES.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
          </TextField>
        </Box>
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <TextField select {...campo('dirigidoA', 'Dirigido a', { props: { required: true } })}>
            {PUBLICOS.map((p) => <MenuItem key={p} value={p}>{p}</MenuItem>)}
          </TextField>
        </Box>
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <TextField type="date" {...campo('fecha', 'Fecha', { props: { required: true, slotProps: { inputLabel: { shrink: true } } } })} />
        </Box>
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <TextField type="time" {...campo('hora', 'Hora de inicio', { props: { required: true, slotProps: { inputLabel: { shrink: true } } } })} />
        </Box>
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <TextField type="number" {...campo('capacidad', 'Capacidad (cupos)', { props: { required: true, slotProps: { htmlInput: { min: 1, max: 1000 } } } })} />
        </Box>
        <Box sx={{ gridColumn: { md: 'span 3' } }}>
          <TextField {...campo('lugar', 'Lugar o enlace', { ayuda: 'Ej.: Auditorio principal o Zoom', props: { required: true } })} />
        </Box>
        <Box sx={{ gridColumn: { md: 'span 3' } }}>
          <TextField {...campo('ponente', 'Ponente', { props: { required: true } })} />
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
        {onCancelar && <Button onClick={onCancelar} disabled={guardando}>Cancelar</Button>}
        <Button type="submit" variant="contained" startIcon={<SaveIcon />} disabled={guardando}>
          {guardando ? 'Guardando…' : textoBoton}
        </Button>
      </Box>
    </Paper>
  );
}
