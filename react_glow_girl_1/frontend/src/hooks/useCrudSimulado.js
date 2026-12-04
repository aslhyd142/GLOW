import { useEffect, useState } from 'react';

function leerLista(claveStorage, datosIniciales) {
  const guardado = localStorage.getItem(claveStorage);
  if (guardado === null) return datosIniciales;

  const datos = JSON.parse(guardado);
  if (!Array.isArray(datos)) {
    throw new Error(`Los datos guardados para "${claveStorage}" no son una lista válida.`);
  }
  return datos;
}

function useCrudSimulado(claveStorage, datosIniciales) {
  const [lista, setLista] = useState(() => leerLista(claveStorage, datosIniciales));

  useEffect(() => {
    localStorage.setItem(claveStorage, JSON.stringify(lista));
  }, [claveStorage, lista]);

  function agregar(datosNuevoRegistro) {
    setLista((listaActual) => {
      const nuevoId = listaActual.length
        ? Math.max(...listaActual.map((registro) => Number(registro.id) || 0)) + 1
        : 1;
      return [...listaActual, { id: nuevoId, activo: true, ...datosNuevoRegistro }];
    });
  }

  function actualizar(id, cambios) {
    setLista((listaActual) =>
      listaActual.map((registro) =>
        registro.id === id ? { ...registro, ...cambios } : registro
      )
    );
  }

  function alternarEstado(id) {
    setLista((listaActual) =>
      listaActual.map((registro) =>
        registro.id === id ? { ...registro, activo: !registro.activo } : registro
      )
    );
  }

  return { lista, agregar, actualizar, alternarEstado };
}

export default useCrudSimulado;
