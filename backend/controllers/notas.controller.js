import * as notasService from "../services/notas.service.js";

// Capa de controlador: traduce HTTP a llamadas al servicio. Conoce req/res
// y los códigos de estado; no sabe nada de base de datos. La regla del 404
// vive aquí porque es una decisión de la interfaz HTTP, no del negocio.

export async function listarNotas(req, res) {
  const notas = await notasService.obtenerTodas();
  res.json(notas);
}

export async function obtenerNota(req, res) {
  const nota = await notasService.obtenerUna(req.params.id);
  if (!nota) return res.status(404).json({ error: "Nota no encontrada" });
  res.json(nota);
}

export async function crearNota(req, res) {
  const nota = await notasService.crearNota(req.body);
  res.status(201).json(nota);
}

export async function reemplazarNota(req, res) {
  const nota = await notasService.reemplazar(req.params.id, req.body);
  if (!nota) return res.status(404).json({ error: "Nota no encontrada" });
  res.json(nota);
}

export async function actualizarNotaParcial(req, res) {
  const nota = await notasService.actualizarParcial(req.params.id, req.body);
  if (!nota) return res.status(404).json({ error: "Nota no encontrada" });
  res.json(nota);
}

export async function eliminarNota(req, res) {
  const borrada = await notasService.borrar(req.params.id);
  if (!borrada) return res.status(404).json({ error: "Nota no encontrada" });
  res.status(204).send();
}

export async function subirImagen(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: "Falta el archivo de imagen" });
  }
  const nota = await notasService.adjuntarImagen(req.params.id, req.file);
  if (!nota) {
    return res.status(404).json({ error: "Nota no encontrada" });
  }
  res.json(nota);
}
