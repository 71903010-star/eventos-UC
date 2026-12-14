import { useEffect, useState } from 'react';

/**
 * Retrasa la actualización de un valor (por ejemplo, el texto de búsqueda)
 * para no enviar una petición a la API en cada tecla.
 */
export default function useDebounce(valor, retraso = 400) {
  const [valorRetrasado, setValorRetrasado] = useState(valor);

  useEffect(() => {
    const temporizador = setTimeout(() => setValorRetrasado(valor), retraso);
    return () => clearTimeout(temporizador);
  }, [valor, retraso]);

  return valorRetrasado;
}
