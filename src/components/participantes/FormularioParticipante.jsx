import { useState } from 'react';
import { Box, Button, MenuItem, Paper, TextField } from '@mui/material';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import { esValido, TIPOS_PARTICIPANTE, validarParticipante } from '../../utils/validaciones';

export const PARTICIPANTE_VACIO = { nombres: '', apellidos: '', dni: '', correo: '', tipo: 'Estudiante', carrera: '' };

/**
 * Formulario reutilizable para registrar o editar participantes.
 * "erroresServidor" permite mostrar errores que detecta la API (por ejemplo, DNI duplicado).
 */
export default function FormularioParticipante({ valoresIniciales = PARTICIPANTE_VACIO, onGuardar, onCancelar, textoBoton = 'Registrar participante' }) {
  const [valores, setValores] = useState({ ...PARTICIPANTE_VACIO, ...valoresIniciales });
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);

  const cambiar = (e) => {
    const { name } = e.target;
    // El DNI solo admite números (máximo 8).
    const value = name === 'dni' ? e.target.value.replace(/\D/g, '').slice(0, 8) : e.target.value;
    setValores((v) => ({ ...v, [name]: value }));
    if (errores[name]) setErrores((er) => ({ ...er, [name]: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    const encontrados = validarParticipante(valores);
    setErrores(encontrados);
    if (!esValido(encontrados)) return;
    setGuardando(true);
    try {
      await onGuardar(valores);
    } catch (error) {
      if (error.erroresCampo) setErrores(error.erroresCampo); // errores detectados por la capa de servicios
      else throw error;
    } finally {
      setGuardando(false);
    }
  };

  const campo = (name, label, props = {}) => ({
    name, label, value: valores[name], onChange: cambiar,
    error: Boolean(errores[name]), helperText: errores[name] ?? ' ', ...props,
  });

  return (
    <Paper variant="outlined" component="form" onSubmit={enviar} noValidate sx={{ p: { xs: 2, md: 3 } }} aria-label="Formulario de participante">
      <Box sx={{ display: 'grid', gap: 1, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <TextField {...campo('nombres', 'Nombres', { required: true, autoComplete: 'given-name' })} />
        <TextField {...campo('apellidos', 'Apellidos', { required: true, autoComplete: 'family-name' })} />
        <TextField {...campo('dni', 'DNI', { required: true, slotProps: { htmlInput: { inputMode: 'numeric' } } })} />
        <TextField {...campo('correo', 'Correo institucional', { required: true, type: 'email', autoComplete: 'email' })} />
        <TextField select {...campo('tipo', 'Tipo de participante', { required: true })}>
          {TIPOS_PARTICIPANTE.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
        </TextField>
        <TextField {...campo('carrera', valores.tipo === 'Docente' ? 'Departamento académico' : 'Carrera', { required: true })} />
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
        {onCancelar && <Button onClick={onCancelar} disabled={guardando}>Cancelar</Button>}
        <Button type="submit" variant="contained" startIcon={<PersonAddAlt1Icon />} disabled={guardando}>
          {guardando ? 'Guardando…' : textoBoton}
        </Button>
      </Box>
    </Paper>
  );
}
