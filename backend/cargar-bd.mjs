// Carga SQL en la base de datos leyéndolo de la entrada estándar.
//
// Uso (desde la carpeta backend/, con el servicio desplegado):
//   Get-Content ..\infraestructura\db\schema.sql, ..\infraestructura\db\seed.sql |
//     railway ssh --service api -- node cargar-bd.mjs
//
// En local es más directo pasar los ficheros a psql del contenedor Docker,
// pero Railway no expone el Postgres al exterior: este script ejecuta el SQL
// DENTRO del contenedor de la API, que sí tiene acceso privado a la BD.
//
// No acepta parámetros ni toca nada más: solo reenvía el SQL recibido a la
// base de datos configurada en DATABASE_URL.

import { Client } from "pg";

const client = new Client({ connectionString: process.env.DATABASE_URL });
await client.connect();

let sql = "";
for await (const chunk of process.stdin) sql += chunk;

if (!sql.trim()) {
  console.error("No ha llegado ningún SQL por la entrada estándar.");
  process.exit(1);
}

await client.query(sql);
console.log(`SQL ejecutado correctamente (${sql.length} caracteres).`);
await client.end();
