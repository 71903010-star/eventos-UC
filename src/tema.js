import { createTheme, responsiveFontSizes } from '@mui/material/styles';

/**
 * Tema visual de la aplicación (colores, tipografía y forma de los componentes).
 * Morado institucional como color principal y amarillo como acento.
 */
// responsiveFontSizes reduce el tamaño de los títulos en pantallas pequeñas.
const tema = responsiveFontSizes(createTheme({
  palette: {
    primary: { main: '#5b2a86', light: '#7e4fae', dark: '#3f1d5e', contrastText: '#ffffff' },
    secondary: { main: '#f5b700', contrastText: '#2b2b2b' },
    background: { default: '#f6f4f9', paper: '#ffffff' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Roboto", "Segoe UI", Arial, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { border: '1px solid #e7e2ef' } } },
    MuiPaper: { styleOverrides: { outlined: { borderColor: '#e7e2ef' } } },
    MuiTextField: { defaultProps: { fullWidth: true } },
  },
}));

export default tema;
