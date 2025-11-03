const API_PEDIDOS = "http://localhost:4001/api/pedidos";

async function cargarPedidos() {
  try {
    const res = await fetch(`${API_PEDIDOS}/listar`);
    if (!res.ok) throw new Error("Error al obtener pedidos");
    const pedidos = await res.json();

    const tbody = document.querySelector("#tabla-pedidos tbody");
    if (!pedidos.length) {
      tbody.innerHTML = `<tr><td colspan="7">No hay pedidos registrados</td></tr>`;
      return;
    }

    tbody.innerHTML = pedidos.map(p => {
      // 🔹 Estados según tipo de servicio
      const estados = p.tipo_servicio === "domicilio"
        ? ["pendiente", "en preparación", "en camino", "entregado"]
        : ["pendiente", "en preparación", "entregado"];

      const opcionesEstado = estados.map(e =>
        `<option value="${e}" ${p.estado === e ? "selected" : ""}>${e.charAt(0).toUpperCase() + e.slice(1)}</option>`
      ).join("");

      // 🔹 Nombre del cliente
      const nombreCliente =
        p.cliente_nombre ||
        (p.cliente && (p.cliente.nombre || p.cliente)) ||
        p.nombre_cliente ||
        "Cliente sin nombre";

      // 🔹 Fila resaltada si está entregado
      const claseFila = p.estado === "entregado" ? "entregado" : "";

      return `
        <tr class="${claseFila}">
          <td>${p.id_pedido}</td>
          <td>${nombreCliente}</td>
          <td>${p.tipo_servicio}</td>
          <td>${p.metodo_pago}</td>
          <td>S/. ${parseFloat(p.monto_total || p.total || 0).toFixed(2)}</td>
          <td>
            <select class="estado" data-id="${p.id_pedido}">
              ${opcionesEstado}
            </select>
          </td>
          <td>
            <button class="guardar" data-id="${p.id_pedido}">💾 Guardar</button>
          </td>
        </tr>
      `;
    }).join("");

    // ✅ Actualizar estado del pedido
    document.querySelectorAll(".guardar").forEach(btn => {
      btn.addEventListener("click", async (e) => {
        const id = e.target.dataset.id;
        const estado = document.querySelector(`select[data-id='${id}']`).value;

        try {
          const resp = await fetch(`${API_PEDIDOS}/actualizar/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ estado })
          });
          if (!resp.ok) throw new Error("Error al actualizar estado");
          alert("✅ Estado actualizado correctamente");
          cargarPedidos(); // recargar para aplicar color si cambió a entregado
        } catch (err) {
          console.error(err);
          alert("❌ Error al actualizar estado");
        }
      });
    });

  } catch (err) {
    console.error("Error al cargar pedidos:", err);
    const tbody = document.querySelector("#tabla-pedidos tbody");
    tbody.innerHTML = `<tr><td colspan="7">❌ Error al cargar pedidos</td></tr>`;
  }
}

document.addEventListener("DOMContentLoaded", cargarPedidos);
