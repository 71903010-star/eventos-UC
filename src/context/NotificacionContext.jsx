import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';

/**
 * Contexto de notificaciones: cualquier componente puede mostrar un mensaje
 * de éxito o error con notificar('texto', 'success' | 'error' | 'info').
 */
const NotificacionContext = createContext({ notificar: () => {} });

export function NotificacionProvider({ children }) {
  const [aviso, setAviso] = useState(null);

  const notificar = useCallback((mensaje, tipo = 'success') => {
    setAviso({ mensaje, tipo, clave: Date.now() });
  }, []);

  const valor = useMemo(() => ({ notificar }), [notificar]);

  return (
    <NotificacionContext.Provider value={valor}>
      {children}
      <Snackbar
        key={aviso?.clave}
        open={Boolean(aviso)}
        autoHideDuration={4000}
        onClose={() => setAviso(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {aviso ? (
          <Alert onClose={() => setAviso(null)} severity={aviso.tipo} variant="filled" sx={{ width: '100%' }}>
            {aviso.mensaje}
          </Alert>
        ) : undefined}
      </Snackbar>
    </NotificacionContext.Provider>
  );
}

export const useNotificacion = () => useContext(NotificacionContext);
