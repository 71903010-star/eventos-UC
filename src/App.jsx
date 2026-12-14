import { Route, Routes } from 'react-router-dom';
import Plantilla from './components/layout/Plantilla';
import InicioPagina from './pages/InicioPagina';
import EventosPagina from './pages/EventosPagina';
import EventoDetallePagina from './pages/EventoDetallePagina';
import EventoFormPagina from './pages/EventoFormPagina';
import ParticipantesPagina from './pages/ParticipantesPagina';
import ParticipanteFormPagina from './pages/ParticipanteFormPagina';
import NoEncontradoPagina from './pages/NoEncontradoPagina';

/** Rutas de la aplicación (React Router). Todas comparten la misma plantilla. */
export default function App() {
  return (
    <Routes>
      <Route element={<Plantilla />}>
        <Route index element={<InicioPagina />} />
        <Route path="eventos" element={<EventosPagina />} />
        <Route path="eventos/nuevo" element={<EventoFormPagina />} />
        <Route path="eventos/:id" element={<EventoDetallePagina />} />
        <Route path="eventos/:id/editar" element={<EventoFormPagina />} />
        <Route path="participantes" element={<ParticipantesPagina />} />
        <Route path="participantes/nuevo" element={<ParticipanteFormPagina />} />
        <Route path="participantes/:id/editar" element={<ParticipanteFormPagina />} />
        <Route path="*" element={<NoEncontradoPagina />} />
      </Route>
    </Routes>
  );
}
