import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

/** Ventana de confirmación reutilizable para acciones que no se pueden deshacer. */
export default function DialogoConfirmacion({ abierto, titulo, mensaje, textoConfirmar = 'Eliminar', procesando = false, onConfirmar, onCancelar }) {
  return (
    <Dialog open={abierto} onClose={procesando ? undefined : onCancelar} aria-labelledby="dialogo-titulo">
      <DialogTitle id="dialogo-titulo">{titulo}</DialogTitle>
      <DialogContent>
        <DialogContentText>{mensaje}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancelar} disabled={procesando}>Cancelar</Button>
        <Button onClick={onConfirmar} color="error" variant="contained" disabled={procesando}>
          {procesando ? 'Procesando…' : textoConfirmar}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
