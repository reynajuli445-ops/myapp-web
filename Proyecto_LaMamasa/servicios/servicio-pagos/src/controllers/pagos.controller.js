import { crearPago, listarPagosPendientes, listarPagosCompletados, listarTodosPagos, confirmarPago } from "../models/pagos.model.js";

export const crearPagoController = async (req, res) => {
  try {
    console.log("💳 Req.body recibido en microservicio:", req.body);
    const { pedido_id, metodo_pago, monto_total } = req.body;
    // Estado automático según método de pago
    const estado = metodo_pago.toLowerCase() === "efectivo" ? "completado" : "pendiente";
    const nuevoPago = await crearPago({ pedido_id, metodo_pago, monto_total, estado });
    res.json(nuevoPago);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const listarPendientesController = async (req, res) => {
  try { res.json(await listarPagosPendientes()); } 
  catch (err) { res.status(500).json({ error: err.message }); }
};

export const listarCompletadosController = async (req, res) => {
  try { res.json(await listarPagosCompletados()); } 
  catch (err) { res.status(500).json({ error: err.message }); }
};

export const listarTodosController = async (req, res) => {
  try { res.json(await listarTodosPagos()); } 
  catch (err) { res.status(500).json({ error: err.message }); }
};

export const confirmarPagoController = async (req, res) => {
  try {
    const pago = await confirmarPago(req.params.id);
    if (!pago) return res.status(404).json({ error: "Pago no encontrado" });
    res.json(pago);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
