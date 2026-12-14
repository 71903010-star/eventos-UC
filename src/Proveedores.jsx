import { CssBaseline, ThemeProvider } from '@mui/material';
import tema from './tema';
import { NotificacionProvider } from './context/NotificacionContext';

/** Agrupa los proveedores globales (tema y notificaciones). Se reutiliza en main.jsx y en las pruebas. */
export default function Proveedores({ children }) {
  return (
    <ThemeProvider theme={tema}>
      <CssBaseline />
      <NotificacionProvider>{children}</NotificacionProvider>
    </ThemeProvider>
  );
}
