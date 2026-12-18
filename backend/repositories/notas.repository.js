import client from "../db/pool.js";

// Capa de repositorio: la única que conoce el SQL y la forma de las tablas.
// El resto de la aplicación habla en términos de "notas", no de "filas".
// Todas las queries usan parámetros ($1, $2...) — nunca interpolamos valores
// del usuario en el texto de la query: así se evita la inyección SQL.

export async function listar() {
  const { rows } = await client.query("SELECT * FROM notas ORDER BY creado_en DESC");
  return rows;
}

export async function obtenerPorId(id) {
  const { rows } = await client.query("SELECT * FROM notas WHERE id = $1", [id]);
  return rows[0] ?? null;
}

export async function crear({ usuarioId, titulo, contenido }) {
  const { rows } = await client.query(
    "INSERT INTO notas (usuario_id, titulo, contenido) VALUES ($1, $2, $3) RETURNING *",
    [usuarioId, titulo, contenido],
  );
  return rows[0];
}

export async function actualizar(id, { usuarioId, titulo, contenido }) {
  const { rows } = await client.query(
    `UPDATE notas
        SET usuario_id = $2, titulo = $3, contenido = $4, actualizado_en = now()
      WHERE id = $1
      RETURNING *`,
    [id, usuarioId, titulo, contenido],
  );
  return rows[0] ?? null;
}

// PATCH: solo cambia las columnas que llegan en el body. Las columnas se
// construyen a partir de la whitelist del servicio (nunca del body a secas),
// y los valores van siempre por parámetro.
export async function actualizarParcial(id, campos) {
  const columnas = Object.keys(campos);
  if (columnas.length === 0) return obtenerPorId(id);

  const asignaciones = columnas.map((columna, i) => `${columna} = $${i + 2}`).join(", ");
  const valores = columnas.map((columna) => campos[columna]);
  const { rows } = await client.query(
    `UPDATE notas SET ${asignaciones}, actualizado_en = now() WHERE id = $1 RETURNING *`,
    [id, ...valores],
  );
  return rows[0] ?? null;
}

export async function actualizarImagen(id, imagenUrl) {
  const { rows } = await client.query(
    "UPDATE notas SET imagen_url = $2, actualizado_en = now() WHERE id = $1 RETURNING *",
    [id, imagenUrl],
  );
  return rows[0] ?? null;
}

export async function eliminar(id) {
  const { rowCount } = await client.query("DELETE FROM notas WHERE id = $1", [id]);
  return rowCount > 0;
}
