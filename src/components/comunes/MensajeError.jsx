import { Alert, AlertTitle, Button } from '@mui/material';

/** Muestra un error de la API con la opción de reintentar. */
export default function MensajeError({ mensaje, onReintentar }) {
  return (
    <Alert
      severity="error"
      sx={{ my: 2 }}
      action={onReintentar ? <Button color="inherit" size="small" onClick={onReintentar}>Reintentar</Button> : null}
    >
      <AlertTitle>No pudimos cargar la información</AlertTitle>
      {mensaje}
    </Alert>
  );
}
