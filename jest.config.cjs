/** Configuración de Jest para probar componentes React en un navegador simulado (jsdom). */
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '\\.(css|less|scss)$': 'identity-obj-proxy',
    // Axios publica un build para navegador en formato ESM; en Jest usamos el de Node.
    '^axios$': 'axios/dist/node/axios.cjs',
  },
  testMatch: ['<rootDir>/src/__tests__/**/*.test.{js,jsx}'],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/main.jsx', '!src/__tests__/**'],
  coverageReporters: ['text', 'text-summary', 'html'],
  testTimeout: 15000,
};
