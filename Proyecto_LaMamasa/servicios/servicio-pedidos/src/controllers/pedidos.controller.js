import { pool } from "../config/db.js";
import fetch from "node-fetch"; // para enviar los datos al microservicio de pagos

const crear = async (req, res) => {
  const {
    cliente = {},
    direccion = {},
    tipo_servicio,
    metodo_pago,
    monto_total,
    total,
    detalles = []
  } = req.body;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const calleAvenidaRecibida = direccion?.calle_avenida ?? direccion?.calle ?? "";
    const referenciaRecibida = direccion?.referencia ?? "";

    let id_cliente = null;
    let id_direccion = null;

    if (tipo_servicio === "domicilio") {
      const nombreCliente = cliente?.nombre ?? "Cliente Delivery";
      const telefonoCliente = cliente?.telefono ?? "Sin teléfono";

      const insertClienteQuery = `
        INSERT INTO clientes (nombre, telefono)
        VALUES ($1, $2)
        RETURNING id_cliente;
      `;
      const clienteRes = await client.query(insertClienteQuery, [nombreCliente, telefonoCliente]);
      id_cliente = clienteRes.rows[0].id_cliente;

      const calleToInsert = (calleAvenidaRecibida && calleAvenidaRecibida.trim() !== "")
        ? calleAvenidaRecibida
        : "Sin dirección";

      const insertDireccionQuery = `
        INSERT INTO direcciones (id_cliente, calle_avenida, referencia)
        VALUES ($1, $2, $3)
        RETURNING id_direccion;
      `;
      const direccionRes = await client.query(insertDireccionQuery, [id_cliente, calleToInsert, referenciaRecibida || ""]);
      id_direccion = direccionRes.rows[0].id_direccion;
    }

    // Calcular monto final
    let montoFinal = 0;
    const montoRecibido = (typeof monto_total !== "undefined" && monto_total !== null) ? monto_total : total;

    if (metodo_pago.toLowerCase() === "efectivo") {
      const parsed = parseFloat(montoRecibido);
      montoFinal = (!isNaN(parsed) && parsed > 0) ? parsed : detalles.reduce((acc, it) => acc + (parseFloat(it.subtotal) || 0), 0);
    } else {
      montoFinal = detalles.reduce((acc, it) => acc + (parseFloat(it.subtotal) || 0), 0);
    }

    if (isNaN(montoFinal)) montoFinal = 0;

    const insertPedidoQuery = `
      INSERT INTO pedidos (
        id_cliente,
        id_direccion,
        tipo_servicio,
        metodo_pago,
        monto_total,
        estado,
        fecha_pedido
      )
      VALUES ($1, $2, $3, $4, $5, $6, NOW())
      RETURNING id_pedido;
    `;
    const estadoInicial = "pendiente";
    const pedidoRes = await client.query(insertPedidoQuery, [id_cliente, id_direccion, tipo_servicio, metodo_pago, montoFinal, estadoInicial]);
    const id_pedido = pedidoRes.rows[0].id_pedido;

    // Insertar detalles de pedido
    if (Array.isArray(detalles) && detalles.length > 0) {
      const insertDetalleQuery = `
        INSERT INTO detalles_pedido (
          id_pedido,
          id_producto_mongo,
          nombre_producto,
          cantidad,
          precio_unitario,
          subtotal
        ) VALUES ($1, $2, $3, $4, $5, $6);
      `;
      for (const item of detalles) {
        await client.query(insertDetalleQuery, [
          id_pedido,
          item.id_producto_mongo || null,
          item.nombre_producto || "",
          item.cantidad || 0,
          item.precio_unitario || 0,
          item.subtotal || 0
        ]);
      }
    }

    await client.query("COMMIT");

    // 👉 Enviar al microservicio de pagos
    try {
      const estadoPago = metodo_pago.toLowerCase() === "efectivo" ? "completado" : "pendiente";

      const pagoBody = {
        pedido_id: id_pedido,
        metodo_pago,
        monto_total: Number(montoFinal).toFixed(2),
        estado: estadoPago
      };

      const resPago = await fetch("http://localhost:4002/pagos/crear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pagoBody)
      });

      if (!resPago.ok) throw new Error(`Error microservicio pagos: ${resPago.status}`);
      console.log(`💰 Pago creado para el pedido ${id_pedido} con estado: ${estadoPago}`);
    } catch (errorPago) {
      console.error("⚠️ No se pudo registrar el pago:", errorPago.message);
    }

    return res.status(201).json({ ok: true, id_pedido, monto_total: Number(montoFinal).toFixed(2) });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("❌ Error crear pedido:", error.message);
    return res.status(500).json({ ok: false, error: error.message });
  } finally {
    client.release();
  }
};

// Listar pedidos
const listar = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, c.nombre AS cliente_nombre, d.calle_avenida
      FROM pedidos p
      LEFT JOIN clientes c ON p.id_cliente = c.id_cliente
      LEFT JOIN direcciones d ON p.id_direccion = d.id_direccion
      ORDER BY p.id_pedido ASC;
    `);
    res.json(result.rows);
  } catch (error) {
    console.error("Error al listar pedidos:", error.message);
    res.status(500).json({ ok: false, error: error.message });
  }
};

// Actualizar pedido
const actualizar = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    await pool.query("UPDATE pedidos SET estado = $1 WHERE id_pedido = $2", [estado, id]);
    res.json({ ok: true, message: "Pedido actualizado" });
  } catch (error) {
    console.error("Error al actualizar pedido:", error.message);
    res.status(500).json({ ok: false, error: error.message });
  }
};

export const PedidoController = { crear, listar, actualizar };
