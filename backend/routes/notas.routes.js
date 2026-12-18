import { Router } from "express";
import * as notasController from "../controllers/notas.controller.js";
import { upload } from "./upload.middleware.js";
import { validarNotaCompleta, validarNotaParcial } from "./validar-nota.middleware.js";

// Las convenciones REST de la Lección 18:
//   GET    /notas        → lista
//   GET    /notas/:id    → una nota
//   POST   /notas        → crear
//   PUT    /notas/:id    → reemplazo completo
//   PATCH  /notas/:id    → actualización parcial
//   DELETE /notas/:id    → eliminar
//   POST   /notas/:id/imagen → subir imagen (multipart/form-data)

const router = Router();

router.get("/", notasController.listarNotas);
router.get("/:id", notasController.obtenerNota);
router.post("/", validarNotaCompleta, notasController.crearNota);
router.put("/:id", validarNotaCompleta, notasController.reemplazarNota);
router.patch("/:id", validarNotaParcial, notasController.actualizarNotaParcial);
router.delete("/:id", notasController.eliminarNota);
router.post("/:id/imagen", upload.single("imagen"), notasController.subirImagen);

export default router;
