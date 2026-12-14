import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  AppBar, Box, Button, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import EventNoteIcon from '@mui/icons-material/EventNote';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';

/** Opciones del menú (se usan en la barra superior y en el menú lateral del celular). */
export const OPCIONES_MENU = [
  { texto: 'Inicio', ruta: '/', icono: <DashboardOutlinedIcon /> },
  { texto: 'Eventos', ruta: '/eventos', icono: <CalendarMonthOutlinedIcon /> },
  { texto: 'Participantes', ruta: '/participantes', icono: <PeopleAltOutlinedIcon /> },
];

/** Barra de navegación responsive: menú horizontal en computadora y lateral en celular. */
export default function BarraNavegacion() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  return (
    <>
      <AppBar position="sticky" color="primary">
        <Toolbar sx={{ gap: 1 }}>
          <IconButton
            color="inherit"
            edge="start"
            aria-label="Abrir menú"
            onClick={() => setMenuAbierto(true)}
            sx={{ display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <EventNoteIcon sx={{ display: { xs: 'none', sm: 'block' } }} />
          <Typography variant="h6" component={NavLink} to="/" sx={{ color: 'inherit', textDecoration: 'none', flexGrow: 1 }}>
            EventosUC
          </Typography>
          <Box component="nav" aria-label="Menú principal" sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5 }}>
            {OPCIONES_MENU.map((op) => (
              <Button
                key={op.ruta}
                component={NavLink}
                to={op.ruta}
                end={op.ruta === '/'}
                color="inherit"
                startIcon={op.icono}
                sx={{ opacity: 0.85, '&.active': { opacity: 1, bgcolor: 'rgba(255,255,255,0.15)' } }}
              >
                {op.texto}
              </Button>
            ))}
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer open={menuAbierto} onClose={() => setMenuAbierto(false)}>
        <Box sx={{ width: 260 }} role="presentation" onClick={() => setMenuAbierto(false)}>
          <Typography variant="h6" sx={{ p: 2, color: 'primary.main' }}>EventosUC</Typography>
          <Divider />
          <List>
            {OPCIONES_MENU.map((op) => (
              <ListItemButton key={op.ruta} component={NavLink} to={op.ruta} end={op.ruta === '/'}
                sx={{ '&.active': { bgcolor: 'action.selected' } }}>
                <ListItemIcon>{op.icono}</ListItemIcon>
                <ListItemText primary={op.texto} />
              </ListItemButton>
            ))}
          </List>
        </Box>
      </Drawer>
    </>
  );
}
