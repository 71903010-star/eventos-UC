import { Chip } from '@mui/material';
import MicIcon from '@mui/icons-material/Mic';
import BuildIcon from '@mui/icons-material/Build';
import SchoolIcon from '@mui/icons-material/School';
import GroupsIcon from '@mui/icons-material/Groups';

/** Cada tipo de evento tiene un color e ícono propio para reconocerlo de un vistazo. */
const ESTILOS = {
  Conferencia: { color: 'primary', icono: <MicIcon /> },
  Taller: { color: 'success', icono: <BuildIcon /> },
  Seminario: { color: 'info', icono: <SchoolIcon /> },
  Congreso: { color: 'warning', icono: <GroupsIcon /> },
};

export default function ChipTipoEvento({ tipo, tamano = 'small' }) {
  const estilo = ESTILOS[tipo] ?? { color: 'default', icono: null };
  return <Chip label={tipo} color={estilo.color} icon={estilo.icono} size={tamano} variant="outlined" />;
}
