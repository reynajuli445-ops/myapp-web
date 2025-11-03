const API_MENU = "http://localhost:4000/api/menu";
const API_PEDIDOS = "http://localhost:4001/api/pedidos";

const carritoDiv = document.getElementById("carrito");
const totalP = document.getElementById("total");

const secciones = {
  carrito: document.getElementById("carrito-servicio-section"),
  cliente: document.getElementById("cliente-section"),
  direccion: document.getElementById("direccion-section"),
  resumen: document.getElementById("resumen-section"),
  pago: document.getElementById("pago-section")
};

let carrito = [];
let pedido = {
  tipo_servicio: "",
  cliente: {},
  direccion: {},
  metodo_pago: "",
  productos: [],
  detalles: [],
  total: 0
};

// 🔹 Mostrar/Ocultar secciones
function mostrarSeccion(nombre) {
  Object.values(secciones).forEach(sec => sec.classList.add("oculto"));
  secciones[nombre].classList.remove("oculto");
}

// 🔹 Cargar carrito
async function cargarCarrito() {
  const res = await fetch(`${API_MENU}/carrito`);
  carrito = await res.json();
  mostrarCarrito();
}

// 🔹 Mostrar carrito
function mostrarCarrito() {
  if (!carrito.length) {
    carritoDiv.innerHTML = "<p>No hay productos en el carrito.</p>";
    totalP.textContent = "";
    return;
  }

  carritoDiv.innerHTML = carrito.map(p => `
    <div class="producto">
      <p>${p.nombre} <br><small>S/. ${p.precio}</small></p>
      <div class="controles">
        <button onclick="actualizarCantidad('${p._id}', -1)">➖</button>
        <span>${p.cantidad}</span>
        <button onclick="actualizarCantidad('${p._id}', 1)">➕</button>
        <button onclick="eliminarProducto('${p._id}')">🗑️</button>
      </div>
    </div>
  `).join("");

  const total = carrito.reduce((a, p) => a + p.precio * p.cantidad, 0);
  totalP.textContent = `Total: S/. ${total.toFixed(2)}`;

  pedido.productos = carrito;
  pedido.total = total;
}

// 🔹 Actualizar cantidad
async function actualizarCantidad(id, cambio) {
  const item = carrito.find(p => p._id === id);
  if (!item) return;

  const nuevaCantidad = item.cantidad + cambio;
  if (nuevaCantidad <= 0) {
    await eliminarProducto(id);
    return;
  }

  try {
    await fetch(`${API_MENU}/carrito/agregar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        producto_id: item.producto_id || item._id,
        cantidad: cambio
      })
    });
  } catch (err) {
    console.error("Error al actualizar cantidad:", err);
  }

  await cargarCarrito();
}

// 🔹 Eliminar producto
async function eliminarProducto(id) {
  await fetch(`${API_MENU}/carrito/${id}`, { method: "DELETE" });
  cargarCarrito();
}

// 🔹 Selección de servicio
document.querySelectorAll(".servicio-btn").forEach(btn => {
  btn.addEventListener("click", e => {
    pedido.tipo_servicio = e.target.dataset.tipo;
    if (pedido.tipo_servicio === "domicilio") {
      mostrarSeccion("cliente");
    } else {
      mostrarResumenPedido();
      mostrarSeccion("resumen");
    }
  });
});

// 🔹 Validar datos del cliente
const btnConfirmarDatos = document.getElementById("btn-confirmar-datos");
const nombreInput = document.getElementById("nombre");
const telefonoInput = document.getElementById("telefono");
btnConfirmarDatos.disabled = true;

function validarDatosCliente() {
  btnConfirmarDatos.disabled = !(nombreInput.value.trim() && telefonoInput.value.trim());
}
nombreInput.addEventListener("input", validarDatosCliente);
telefonoInput.addEventListener("input", validarDatosCliente);

// 🔹 Cliente
btnConfirmarDatos.addEventListener("click", () => {
  pedido.cliente = {
    nombre: nombreInput.value.trim(),
    telefono: telefonoInput.value.trim()
  };
  mostrarSeccion("direccion");
});
document.getElementById("btn-regresar-cliente").addEventListener("click", () => mostrarSeccion("carrito"));

// 🔹 Validar dirección
const btnConfirmarDireccion = document.getElementById("btn-confirmar-direccion");
const calleInput = document.getElementById("calle");
const referenciaInput = document.getElementById("referencia");
btnConfirmarDireccion.disabled = true;

function validarDireccion() {
  btnConfirmarDireccion.disabled = !(calleInput.value.trim() && referenciaInput.value.trim());
}
calleInput.addEventListener("input", validarDireccion);
referenciaInput.addEventListener("input", validarDireccion);

// 🔹 Dirección
btnConfirmarDireccion.addEventListener("click", () => {
  pedido.direccion = {
    calle_avenida: calleInput.value.trim(),
    calle: calleInput.value.trim(), // compatibilidad
    referencia: referenciaInput.value.trim()
  };
  mostrarResumenDatos();
  mostrarSeccion("resumen");
});
document.getElementById("btn-regresar-direccion").addEventListener("click", () => mostrarSeccion("cliente"));

// 🔹 Resumen de datos del cliente y dirección
function mostrarResumenDatos() {
  const resumenDiv = document.getElementById("resumen");
  resumenDiv.innerHTML = `
    <h3>Datos del Cliente</h3>
    <p><strong>Nombre:</strong> ${pedido.cliente.nombre}</p>
    <p><strong>Teléfono:</strong> ${pedido.cliente.telefono}</p>
    <h3>Dirección</h3>
    <p><strong>Calle:</strong> ${pedido.direccion.calle_avenida}</p>
    <p><strong>Referencia:</strong> ${pedido.direccion.referencia}</p>
    <div class="botones">
      <button id="editar-cliente">✏️ Editar Datos del Cliente</button>
      <button id="editar-direccion">✏️ Editar Dirección</button>
    </div>
    <br><button id="btn-ir-resumen" style="width:100%;">Continuar al Resumen del Pedido</button>
  `;

  document.getElementById("editar-cliente").addEventListener("click", () => mostrarSeccion("cliente"));
  document.getElementById("editar-direccion").addEventListener("click", () => mostrarSeccion("direccion"));
  document.getElementById("btn-ir-resumen").addEventListener("click", mostrarResumenPedido);
}

// 🔹 Resumen final
function mostrarResumenPedido() {
  const resumenDiv = document.getElementById("resumen");
  resumenDiv.innerHTML = `
    <h3>Productos:</h3>
    ${pedido.productos.map(p => `<p>${p.nombre} - ${p.cantidad} x S/. ${p.precio}</p>`).join("")}
    <p><strong>Total: S/. ${pedido.total.toFixed(2)}</strong></p>
    <div class="botones">
      <button id="btn-regresar-resumen">⬅ Regresar</button>
      <button id="btn-confirmar-pago">Ir a Pago</button>
    </div>
  `;

  document.getElementById("btn-regresar-resumen").addEventListener("click", () => {
    if (pedido.tipo_servicio === "domicilio") {
      mostrarResumenDatos();
    } else {
      mostrarSeccion("carrito");
    }
  });

  document.getElementById("btn-confirmar-pago").addEventListener("click", () => mostrarSeccion("pago"));
}

// 🔹 Pago
document.querySelectorAll(".pago-btn").forEach(btn => {
  btn.addEventListener("click", e => {
    pedido.metodo_pago = e.target.dataset.metodo;
    const pagoExtra = document.getElementById("pago-extra");
    pagoExtra.innerHTML = pedido.metodo_pago === "yape"
      ? `<p>Yape al número <strong>931 748 247</strong></p><img src="qr_yape.jpeg" width="300" height="300">`
      : `<input id="monto" type="number" placeholder="Monto con el que pagará">`;
  });
});

document.getElementById("btn-regresar-pago").addEventListener("click", () => mostrarSeccion("resumen"));

// 🔹 Enviar pedido
document.getElementById("btn-enviar-pedido").addEventListener("click", async () => {
  try {
    // 1️⃣ Leer monto si el método es efectivo
    const montoInput = document.getElementById("monto");
    if (montoInput) {
      const val = parseFloat(montoInput.value);
      if (!isNaN(val) && val > 0) {
        pedido.total = val;
      }
    }

    // 2️⃣ Construir detalles
    pedido.detalles = pedido.productos.map(p => ({
      id_producto_mongo: p._id || p.producto_id,
      nombre_producto: p.nombre,
      cantidad: p.cantidad,
      precio_unitario: p.precio,
      subtotal: p.precio * p.cantidad
    }));

    pedido.monto_total = pedido.total;

    // 3️⃣ Enviar pedido
    const res = await fetch(`${API_PEDIDOS}/crear`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pedido)
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Error al crear pedido");
    }

    const data = await res.json();
    alert(`✅ Pedido enviado correctamente\nMonto total: S/. ${data.monto_total}`);
    window.location.href = "/";
  } catch (err) {
    console.error(err);
    alert("❌ Error al enviar pedido: " + err.message);
  }
});

// Inicializar
document.addEventListener("DOMContentLoaded", cargarCarrito);

// 🔹 Botón regresar al menú
document.getElementById("btn-regresar-menu").addEventListener("click", () => {
  window.location.href = "http://localhost:4000/cliente/menu.html";
});
