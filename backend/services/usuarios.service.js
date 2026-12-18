import * as usuariosRepository from "../repositories/usuarios.repository.js";

// Capa de servicio para usuarios: hoy es una lectura simple, pero mantener la
// misma estructura que notas (routes → controller → service → repository)
// deja el sitio donde crecerá la lógica de negocio si hace falta.

export async function obtenerTodos() {
  return usuariosRepository.listar();
}
