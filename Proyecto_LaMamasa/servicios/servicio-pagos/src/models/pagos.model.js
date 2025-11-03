import { pool } from "../db.js";

// Crear pago con estado definido
export const crearPago = async ({ pedido_id, metodo_pago, monto_total, estado }) => {
  const result = await pool.query(
    `INSERT INTO pagos (pedido_id, metodo_pago, monto_total, estado, fecha_pago)
     VALUES ($1, $2, $3, $4, NOW()) RETURNING *`,
    [pedido_id, metodo_pago, monto_total, estado]
  );
  return result.rows[0];
};

// Listar pagos pendientes (orden ascendente por id)
export const listarPagosPendientes = async () => {
  const result = await pool.query(
    `SELECT * FROM pagos WHERE estado='pendiente' ORDER BY id ASC`
  );
  return result.rows;
};

// Listar pagos completados (orden ascendente por id)
export const listarPagosCompletados = async () => {
  const result = await pool.query(
    `SELECT * FROM pagos WHERE estado='completado' ORDER BY id ASC`
  );
  return result.rows;
};

// Listar todos los pagos (orden ascendente por id)
export const listarTodosPagos = async () => {
  const result = await pool.query(`SELECT * FROM pagos ORDER BY id ASC`);
  return result.rows;
};

// Confirmar pago (solo para Yape)
export const confirmarPago = async (id) => {
  const result = await pool.query(
    `UPDATE pagos SET estado='completado' WHERE id=$1 RETURNING *`,
    [id]
  );
  return result.rows[0];
};
