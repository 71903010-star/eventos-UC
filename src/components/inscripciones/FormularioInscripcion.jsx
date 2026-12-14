import { useMemo, useState } from 'react';
import { Alert, Autocomplete, Box, Button, Paper, TextField, Typography } from '@mui/material';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import { nombreCompleto } from '../../utils/formato';

/**
 * Permite elegir un participante registrado e inscribirlo en el evento.
 * Los participantes ya inscritos no aparecen en la lista.
 */
export default function FormularioInscripcion({ participantes, idsInscritos = [], lleno = false, onInscribir }) {
  const [seleccionado, setSeleccionado] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const disponibles = useMemo(
    () => participantes.filter((p) => !idsInscritos.includes(Number(p.id))),
    [participantes, idsInscritos]
  );

  const enviar = async (e) => {
    e.preventDefault();
    if (!seleccionado) return;
    setEnviando(true);
    try {
      const ok = await onInscribir(seleccionado);
      if (ok) setSeleccionado(null);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2 }} component="form" onSubmit={enviar} aria-label="Inscribir participante">
      <Typography variant="h6" component="h2" gutterBottom>Inscribir participante</Typography>
      {lleno ? (
        <Alert severity="warning">El evento llegó a su capacidad máxima.</Alert>
      ) : (
        <Box sx={{ display: 'flex', gap: 1, flexDirection: { xs: 'column', sm: 'row' } }}>
          <Autocomplete
            sx={{ flexGrow: 1 }}
            options={disponibles}
            value={seleccionado}
            onChange={(_, valor) => setSeleccionado(valor)}
            getOptionLabel={(p) => `${nombreCompleto(p)} · DNI ${p.dni}`}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            noOptionsText="No hay participantes disponibles"
            renderInput={(params) => <TextField {...params} label="Buscar por nombre o DNI" />}
          />
          <Button type="submit" variant="contained" startIcon={<HowToRegIcon />} disabled={!seleccionado || enviando} sx={{ minWidth: 140 }}>
            {enviando ? 'Inscribiendo…' : 'Inscribir'}
          </Button>
        </Box>
      )}
    </Paper>
  );
}
