// Tipos que reflejan las filas que devuelve la API. Los nombres en
// snake_case son las columnas de Postgres tal cual llegan en el JSON:
// la API no traduce la forma de los datos (decisión del curso).

/** Una nota de la base de datos. */
export interface Nota {
  id: number;
  usuario_id: number;
  titulo: string;
  contenido: string;
  /** Ruta pública de la imagen subida (/uploads/...), si la tiene. */
  imagen_url: string | null;
  creado_en: string;
  actualizado_en: string;
}

/** Un autor de notas. */
export interface Usuario {
  id: number;
  nombre: string;
  email: string;
}
