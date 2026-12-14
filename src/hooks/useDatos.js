import { useCallback, useEffect, useState } from 'react';
import { mensajeDeError } from '../api/cliente';

/**
 * Hook genérico para cargar datos de la API.
 * Maneja los tres estados de toda petición: cargando, error y datos.
 *
 * @param {Function} cargar  función async que devuelve los datos
 * @param {Array} dependencias  valores que, al cambiar, vuelven a cargar
 */
export default function useDatos(cargar, dependencias = []) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ejecutar = useCallback(cargar, dependencias);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      setDatos(await ejecutar());
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setCargando(false);
    }
  }, [ejecutar]);

  useEffect(() => {
    let activo = true; // evita actualizar el estado si el componente ya se desmontó
    setCargando(true);
    setError('');
    ejecutar()
      .then((d) => activo && setDatos(d))
      .catch((e) => activo && setError(mensajeDeError(e)))
      .finally(() => activo && setCargando(false));
    return () => {
      activo = false;
    };
  }, [ejecutar]);

  return { datos, setDatos, cargando, error, recargar };
}
