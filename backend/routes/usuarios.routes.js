import { Router } from "express";
import * as usuariosController from "../controllers/usuarios.controller.js";

const router = Router();

router.get("/", usuariosController.listarUsuarios);

export default router;
