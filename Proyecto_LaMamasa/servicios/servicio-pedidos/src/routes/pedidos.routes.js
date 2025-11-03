import express from "express";
import { PedidoController } from "../controllers/pedidos.controller.js";

const router = express.Router();

router.post("/crear", PedidoController.crear);
router.get("/listar", PedidoController.listar);
router.get("/", PedidoController.listar);
router.put("/actualizar/:id", PedidoController.actualizar);

export default router;
