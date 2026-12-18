import * as notasRepository from "../repositories/notas.repository.js";

// Capa de servicio: la lógica de negocio. No conoce HTTP (eso es del
// controlador) ni SQL (eso es del repositorio). Aquí se decide QUÉ se puede
// hacer con una nota; el repositorio solo sabe CÓMO tocar la tabla.

// Traduce las claves camelCase del body a las columnas snake_case de la tabla.
const CAMPOS_EDITABLES = { usuarioId: "usuario_id", titulo: "titulo", contenido: "contenido" };

export async function obtenerTodas() {
  return notasRepository.listar();
}

export async function obtenerUna(id) {
  return notasRepository.obtenerPorId(id);
}

export async function crearNota({ usuarioId, titulo, contenido }) {
  return notasRepository.crear({ usuarioId, titulo, contenido });
}

export async function reemplazar(id, { usuarioId, titulo, contenido }) {
  return notasRepository.actualizar(id, { usuarioId, titulo, contenido });
}

export async function actualizarParcial(id, cambios) {
  // Whitelist: solo se aceptan las columnas editables, nunca claves
  // arbitrarias del body. Si un cliente manda `{ password: "x" }`, aquí muere.
  const campos = {};
  for (const [claveBody, columna] of Object.entries(CAMPOS_EDITABLES)) {
    if (cambios[claveBody] !== undefined) campos[columna] = cambios[claveBody];
  }
  return notasRepository.actualizarParcial(id, campos);
}

export async function adjuntarImagen(id, archivo) {
  const nota = await notasRepository.obtenerPorId(id);
  if (!nota) return null;
  // El nombre del fichero lo genera multer (upload.middleware.js); en la
  // tabla solo guardamos la ruta pública con la que el navegador lo pedirá.
  const imagenUrl = `/uploads/${archivo.filename}`;
  return notasRepository.actualizarImagen(id, imagenUrl);
}

export async function borrar(id) {
  return notasRepository.eliminar(id);
}
