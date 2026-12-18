// La URL base de la API. En desarrollo vale "" porque Vite proxia /notas,
// /usuarios y /uploads al backend (vite.config.ts). En producción, Netlify
// inyecta VITE_API_URL con la URL pública del backend en Railway.
//
// Todo lo que lleva prefijo VITE_ acaba en el bundle del navegador: aquí solo
// va una URL pública, nunca un secreto.
export const API_BASE = import.meta.env.VITE_API_URL ?? "";

/**
 * fetch no rechaza con 404/500: llega aquí como respuesta normal con
 * `ok: false`, así que hay que comprobarlo a mano. La API responde los
 * errores como { error: "mensaje" } — se extrae para mostrarlo en pantalla.
 */
export async function fetchJSON<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const respuesta = await fetch(`${API_BASE}${ruta}`, {
    headers: { "Content-Type": "application/json" },
    ...opciones,
  });

  if (!respuesta.ok) {
    const cuerpo = (await respuesta.json().catch(() => null)) as { error?: string } | null;
    throw new Error(cuerpo?.error ?? `Error HTTP ${respuesta.status}`);
  }

  // DELETE responde 204 sin cuerpo: no hay nada que parsear.
  if (respuesta.status === 204) return undefined as T;
  return respuesta.json() as Promise<T>;
}
