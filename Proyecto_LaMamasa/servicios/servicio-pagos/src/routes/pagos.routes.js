import { Router } from "express";
import {
  crearPagoController,
  listarPendientesController,
  listarCompletadosController,
  listarTodosController,
  confirmarPagoController
} from "../controllers/pagos.controller.js";

const router = Router();

router.post("/crear", crearPagoController);
router.get("/pendientes", listarPendientesController);
router.get("/completados", listarCompletadosController);
router.get("/todos", listarTodosController);
router.put("/confirmar/:id", confirmarPagoController);

export default router;
