import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Proveedores from '../../Proveedores';
import App from '../../App';

/** Renderiza un componente con el tema, las notificaciones y el router. */
export function renderizar(ui, { ruta = '/', patron } = {}) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Proveedores>
        {patron ? <Routes><Route path={patron} element={ui} /><Route path="*" element={<div>otra página</div>} /></Routes> : ui}
      </Proveedores>
    </MemoryRouter>
  );
}

/** Renderiza la aplicación completa empezando en una ruta. */
export function renderizarApp(ruta = '/') {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <Proveedores>
        <App />
      </Proveedores>
    </MemoryRouter>
  );
}
