import * as usuariosService from "../services/usuarios.service.js";

// Capa de controlador: recibe (req, res) y ES responsable de enviar la
// respuesta. Aquí está la diferencia con un handler que solo `return`a datos:
// si nadie llama a res.json(), la petición se queda colgada para siempre.

export async function listarUsuarios(req, res) {
  const usuarios = await usuariosService.obtenerTodos();
  res.json(usuarios);
}
