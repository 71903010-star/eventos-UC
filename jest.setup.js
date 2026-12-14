// Matchers adicionales: toBeInTheDocument, toHaveValue, toBeDisabled, etc.
import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';

// React Router necesita TextEncoder, que jsdom no trae por defecto.
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// jsdom no implementa matchMedia (lo usa Material UI para el diseño responsive).
window.matchMedia = window.matchMedia || function matchMedia() {
  return { matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} };
};

// Mantiene limpia la consola de las pruebas.
afterEach(() => {
  jest.restoreAllMocks();
});
