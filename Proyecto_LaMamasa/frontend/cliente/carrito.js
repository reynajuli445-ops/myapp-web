// ===== MOSTRAR SECCIONES =====
function mostrarSeccion(id) {
  document.querySelectorAll('.contenido').forEach(sec => sec.classList.remove('visible'));
  document.getElementById(id).classList.add('visible');
}

// ===== MENU RESPONSIVE =====
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("show");
});

// ===== CARRITO =====
function obtenerCarrito() {
  return JSON.parse(localStorage.getItem("carrito")) || [];
}

function actualizarCarrito() {
  const lista = document.getElementById('listaCarrito');
  const total = document.getElementById('total');
  lista.innerHTML = '';
  let suma = 0;

  const carrito = obtenerCarrito();

  carrito.forEach(item => {
    const li = document.createElement('li');
    li.textContent = `${item.plato} - S/. ${item.precio.toFixed(2)}`;
    lista.appendChild(li);
    suma += item.precio;
  });

  total.textContent = `Total: S/. ${suma.toFixed(2)}`;
}

// Cargar carrito al abrir la página
window.addEventListener("DOMContentLoaded", () => {
  actualizarCarrito();
  mostrarSeccion("carrito");
});




// ===== MODAL DE PAGO CON MAPA Y MÉTODOS =====
const btnRealizarPago = document.getElementById("btnRealizarPago");

// Crear modal dinámico
const modalPagoContainer = document.createElement("div");
modalPagoContainer.classList.add("product-modal-overlay");
modalPagoContainer.innerHTML = `
  <div class="product-modal modal-pago" role="dialog" aria-modal="true">
    <div class="modal-header">
      <h3><i class="fa-solid fa-location-dot"></i> Elige una forma de entrega</h3>
      <button class="modal-close">&times;</button>
    </div>

    <div class="tabs">
      <button class="tab active" data-tab="delivery">Delivery</button>
      <button class="tab" data-tab="tienda">Recoger en tienda</button>
    </div>

    <div class="modal-body split">
      <!-- ===== DELIVERY ===== -->
      <div class="tab-content active" id="tab-delivery">
        <div class="opciones-entrega">
          <label for="distrito">Distrito</label>
          <input type="text" id="distrito" value="San Vicente de Cañete" readonly />
          <p class="info">Delivery disponible solo dentro de San Vicente de Cañete 🚚</p>
          <div id="mapContainer"></div>
          <p id="direccionSeleccionada">Selecciona tu ubicación dentro de Cañete.</p>
        </div>
      </div>

      <!-- ===== RECOGER EN TIENDA ===== -->
      <div class="tab-content" id="tab-tienda">
        <label for="distritoTienda">Distrito</label>
        <input type="text" id="distritoTienda" value="San Vicente de Cañete" readonly />
        <p>Encontramos 1 tienda cerca de ti:</p>
        <div class="tienda-card">
          <label>
            <input type="radio" name="sede" value="BK San Vicente de Cañete" checked />
            <strong>BK San Vicente de Cañete</strong><br>
            <span>Av. Libertadores 450</span><br>
            <small>Horario: Lunes a Domingo de 11:00 a 23:00</small><br>
          </label>
        </div>
      </div>
    </div>

    <div class="acciones">
      <button id="continuarPago">Continuar con el pago</button>
    </div>

    <!-- ===== MÉTODOS DE PAGO ===== -->
    <div class="opciones-pago" style="display:none;">
      <h3>Método de pago</h3>
      <label><input type="radio" name="pago" value="bcp" /> BCP</label>
      <label><input type="radio" name="pago" value="yape" /> Yape</label>
      <p id="detallePago"></p>
      <button id="confirmarPago">Confirmar Pago</button>
    </div>
  </div>
`;
document.body.appendChild(modalPagoContainer);

// ===== ELEMENTOS =====
const modalClose = modalPagoContainer.querySelector(".modal-close");
const tabs = modalPagoContainer.querySelectorAll(".tab");
const tabContents = modalPagoContainer.querySelectorAll(".tab-content");
const opcionesPagoDiv = modalPagoContainer.querySelector(".opciones-pago");
const detallePago = modalPagoContainer.querySelector("#detallePago");

// ===== ABRIR MODAL =====
btnRealizarPago.addEventListener("click", () => {
  const carrito = obtenerCarrito ? obtenerCarrito() : [];
  if (carrito.length === 0) {
    alert("El carrito está vacío.");
    return;
  }
  modalPagoContainer.classList.add("active");

  // Cargar mapa cuando se abre
  setTimeout(inicializarMapaCañete, 300);
});

// ===== CERRAR MODAL =====
function cerrarModal() {
  modalPagoContainer.classList.remove("active");
}
modalClose.addEventListener("click", cerrarModal);
modalPagoContainer.addEventListener("click", (e) => {
  if (e.target === modalPagoContainer) cerrarModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") cerrarModal();
});

// ===== TABS FUNCIONALES =====
tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    tabContents.forEach(content => content.classList.remove("active"));
    modalPagoContainer.querySelector(`#tab-${tab.dataset.tab}`).classList.add("active");
  });
});

// ===== CONTINUAR A MÉTODOS DE PAGO =====
const continuarBtn = modalPagoContainer.querySelector("#continuarPago");
continuarBtn.addEventListener("click", () => {
  modalPagoContainer.querySelector(".modal-body").style.display = "none";
  modalPagoContainer.querySelector(".acciones").style.display = "none";
  opcionesPagoDiv.style.display = "block";
});

// ===== MOSTRAR DETALLE DE PAGO =====
modalPagoContainer.querySelectorAll('input[name="pago"]').forEach(radio => {
  radio.addEventListener("change", () => {
    if (radio.value === "yape") {
      detallePago.textContent = "Número de Yape: 987 654 321 ";
    } else if (radio.value === "bcp") {
      detallePago.textContent = "Cuenta BCP: 123-456789-0-12 ";
    }
  });
});

// ===== CONFIRMAR PAGO =====
modalPagoContainer.querySelector("#confirmarPago").addEventListener("click", () => {
  const pagoSeleccionado = modalPagoContainer.querySelector('input[name="pago"]:checked');
  if (!pagoSeleccionado) {
    alert("Debes seleccionar un método de pago.");
    return;
  }
  alert(`✅ Pedido confirmado\nMétodo de pago: ${pagoSeleccionado.value.toUpperCase()}`);
  localStorage.removeItem("carrito");
  if (typeof actualizarCarrito === "function") actualizarCarrito();
  cerrarModal();
});

// ===== MAPA GOOGLE CENTRADO EN CAÑETE =====
function inicializarMapaCañete() {
  const mapDiv = document.getElementById("mapContainer");
  if (!mapDiv) return;

  // Limpia si ya hay un mapa previo
  mapDiv.innerHTML = "";

  // Si no tienes API de Google, se puede usar el iframe integrado:
  const iframe = document.createElement("iframe");
  iframe.src =
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15872.961624697306!2d-76.3875!3d-13.075!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x91105895e874c40f%3A0xd7b9341df65a778a!2sSan%20Vicente%20de%20Cañete!5e0!3m2!1ses-419!2spe!4v1728769800000!5m2!1ses-419!2spe";
  iframe.width = "100%";
  iframe.height = "250";
  iframe.style.border = "0";
  iframe.allowFullscreen = "";
  mapDiv.appendChild(iframe);
}


