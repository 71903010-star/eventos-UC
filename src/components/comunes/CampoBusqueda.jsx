import { IconButton, InputAdornment, TextField } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';

/** Campo de búsqueda reutilizable con ícono y botón para limpiar. */
export default function CampoBusqueda({ valor, onCambio, etiqueta = 'Buscar', placeholder }) {
  return (
    <TextField
      label={etiqueta}
      placeholder={placeholder}
      value={valor}
      onChange={(e) => onCambio(e.target.value)}
      type="search"
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start"><SearchIcon /></InputAdornment>
          ),
          endAdornment: valor ? (
            <InputAdornment position="end">
              <IconButton aria-label="Limpiar búsqueda" onClick={() => onCambio('')} edge="end" size="small"><CloseIcon /></IconButton>
            </InputAdornment>
          ) : null,
        },
      }}
    />
  );
}
