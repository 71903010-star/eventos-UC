// Babel solo se usa para que Jest entienda JSX y módulos ES (Vite no lo necesita).
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};
