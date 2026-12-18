// Lecciones 14-18: servidor Express con el CRUD REST completo.
//
// Este archivo solo ensambla: middlewares globales, las rutas y el manejador
// de errores. Nada de lógica de negocio — eso vive en services/, y el acceso
// a datos en repositories/.

import "dotenv/config";
import express from "express";
import cors from "cors";
import notasRoutes from "./routes/notas.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";

const app = express();

// El frontend desplegado (otro dominio) llama a esta API desde el navegador.
// CORS_ORIGIN admite varios orígenes separados por comas; vacío en desarrollo
// significa "aceptar cualquiera" para no estorbar mientras se programa.
const origenes = process.env.CORS_ORIGIN
  ?.split(",")
  .map((origen) => origen.trim())
  .filter(Boolean);

app.use(cors(origenes?.length ? { origin: origenes } : {}));
app.use(express.json());

// Las imágenes subidas se sirven como ficheros estáticos desde /uploads.
app.use("/uploads", express.static("uploads"));

app.use("/notas", notasRoutes);
app.use("/usuarios", usuariosRoutes);

// Manejador de errores central. El caso más habitual: un :id que no es un
// número llega al SQL y pg lanza el código 22P02 («invalid input syntax»).
// Sin esto, el cliente vería un 500 con pila de servidor; con esto, un 400
// claro. Express 5 captura los errores de los handlers async y los trae aquí.
app.use((error, req, res, next) => {
  if (error?.code === "22P02") {
    return res.status(400).json({ error: "El identificador no es válido" });
  }
  console.error(error);
  res.status(500).json({ error: "Error interno del servidor" });
});

const port = process.env.PORT || 3000;
app.listen(port, () =>
  console.log(`Servidor escuchando en http://localhost:${port}`),
);
