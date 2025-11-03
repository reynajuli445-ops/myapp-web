const API_URL = "http://localhost:4002/pagos";
let pagos = [];

// Cargar pagos según filtro
async function cargarPagos(filtro = "pendientes") {
  try {
    let url = `${API_URL}/pendientes`;
    if (filtro === "completados") url = `${API_URL}/completados`;
    else if (filtro === "todos") url = `${API_URL}/todos`;

    const res = await fetch(url);
    if (!res.ok) throw new Error("Error al cargar pagos");
    pagos = await res.json();
    mostrarPagos(pagos);
  } catch (err) {
    console.error(err);
    alert("❌ No se pudieron cargar los pagos");
  }
}

// Mostrar pagos en la tabla
function mostrarPagos(lista) {
  const tbody = document.querySelector("#tablaPagos tbody");
  tbody.innerHTML = "";

  lista.forEach(pago => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${pago.id}</td>
      <td>${pago.pedido_id}</td>
      <td>${pago.metodo_pago}</td>
      <td>S/. ${pago.monto_total}</td>
      <td>${pago.estado}</td>
      <td>
        <button class="confirmar" onclick="confirmarPago(${pago.id}, '${pago.metodo_pago}')"
          ${pago.estado === "completado" || pago.metodo_pago.toLowerCase() === "efectivo" ? "disabled" : ""}>
          Confirmar
        </button>
      </td>
    `;
    tbody.appendChild(fila);
  });
}

// Confirmar pago solo para Yape
async function confirmarPago(id, metodo_pago) {
  if (metodo_pago.toLowerCase() === "efectivo") return;

  const confirmar = confirm("¿Deseas confirmar este pago?");
  if (!confirmar) return;

  try {
    const res = await fetch(`${API_URL}/confirmar/${id}`, { method: "PUT" });
    if (!res.ok) throw new Error("Error al confirmar pago");
    alert("✅ Pago confirmado");
    cargarPagos(); // refrescar lista
  } catch (err) {
    console.error(err);
    alert("❌ Error al confirmar el pago");
  }
}

// Auto-refresh cada 30 segundos
setInterval(() => cargarPagos(), 30000);

// Cargar pendientes al iniciar
cargarPagos("pendientes");

// ⚡ Exponer funciones globalmente para los botones inline
window.cargarPagos = cargarPagos;
window.confirmarPago = confirmarPago;
