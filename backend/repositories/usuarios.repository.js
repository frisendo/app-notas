import client from "../db/pool.js";

// Repositorio de usuarios. El frontend necesita la lista de usuarios para el
// selector del formulario (¿quién escribe la nota?); es una lectura simple,
// misma estructura que el repositorio de notas.

export async function listar() {
  const { rows } = await client.query("SELECT * FROM usuarios ORDER BY nombre");
  return rows;
}
