import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import Proveedores from './Proveedores';

// Punto de entrada: monta la aplicación React dentro de <div id="root">.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Proveedores>
        <App />
      </Proveedores>
    </BrowserRouter>
  </StrictMode>
);
