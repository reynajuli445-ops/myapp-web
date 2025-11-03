// ===== MOSTRAR SECCIONES =====
function mostrarSeccion(id) {
  // Ocultar todas las secciones principales
  document.querySelectorAll('.contenido').forEach(sec => sec.classList.remove('visible'));

  // Ocultar la sección de grill por defecto
  const grill = document.getElementById('grill-favoritos');
  grill.style.display = 'none';

  // Mostrar la sección seleccionada
  document.getElementById(id).classList.add('visible');

  // Mostrar grill solo si es Inicio
  if (id === 'inicio') {
    grill.style.display = 'block';
  }
}

// ===== MENU RESPONSIVE =====
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("show");
});

// ===== CARRITO =====
let carrito = [];

function agregarAlCarrito(plato, precio) {
  carrito.push({ plato, precio });
  actualizarCarrito();
}

function actualizarCarrito() {
  const lista = document.getElementById('listaCarrito');
  const total = document.getElementById('total');
  lista.innerHTML = '';
  let suma = 0;

  carrito.forEach(item => {
    const li = document.createElement('li');
    li.textContent = `${item.plato} - S/. ${item.precio}`;
    lista.appendChild(li);
    suma += item.precio;
  });

  total.textContent = `Total: S/. ${suma}`;
}

function realizarPago() {
  if (carrito.length === 0) {
    alert("El carrito está vacío.");
  } else {
    alert("Pago realizado con éxito. ¡Gracias por tu compra!");
    carrito = [];
    actualizarCarrito();
  }
}

// ===== RESERVAS =====
function guardarReserva(event) {
  event.preventDefault();
  const nombre = document.getElementById('nombreReserva').value;
  const fecha = document.getElementById('fechaReserva').value;
  const hora = document.getElementById('horaReserva').value;

  const lista = document.getElementById('listaReservas');
  const li = document.createElement('li');
  li.textContent = `${nombre} - ${fecha} a las ${hora}`;
  lista.appendChild(li);

  document.getElementById('formReserva').reset();
  alert("Reserva guardada con éxito.");
}

// ===== LOGIN Y REGISTRO =====
let usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
let usuarioActivo = null;

function login(event) {
  event.preventDefault();
  const email = document.getElementById('emailLogin').value;
  const password = document.getElementById('passwordLogin').value;
  const mensaje = document.getElementById('mensajeLogin');
  const bienvenida = document.getElementById('mensajeBienvenida');

  const usuarioEncontrado = usuarios.find(u => u.email === email && u.password === password);

  if (usuarioEncontrado) {
    usuarioActivo = usuarioEncontrado;
    localStorage.setItem('usuarioActivo', JSON.stringify(usuarioActivo));
    mensaje.textContent = `Bienvenido, ${usuarioEncontrado.nombre}`;
    bienvenida.textContent = `Has iniciado sesión como ${usuarioEncontrado.nombre}.`;
    alert("Inicio de sesión exitoso.");
    actualizarEstadoSesion(true);
    mostrarSeccion('inicio');
  } else {
    mensaje.textContent = "Credenciales incorrectas.";
  }
}

function mostrarRegistro() {
  document.getElementById("registroVentana").style.display = "flex";
}

function cerrarRegistro() {
  document.getElementById("registroVentana").style.display = "none";
}

function registrarUsuario(event) {
  event.preventDefault();
  const nombre = document.getElementById('nombreRegistro').value;
  const email = document.getElementById('emailRegistro').value;
  const password = document.getElementById('passwordRegistro').value;

  if (usuarios.some(u => u.email === email)) {
    alert("Ya existe una cuenta registrada con ese correo.");
    return;
  }

  usuarios.push({ nombre, email, password });
  localStorage.setItem('usuarios', JSON.stringify(usuarios));

  alert("Cuenta creada exitosamente. Ahora puedes iniciar sesión.");
  cerrarRegistro();
  document.getElementById('registroForm').reset();
}

// ===== BOTÓN FLOTANTE LOGIN =====
document.getElementById("btnLogin").addEventListener("click", () => {
  mostrarSeccion("login");
});

// ===== CERRAR SESIÓN =====
function cerrarSesion() {
  localStorage.removeItem('usuarioActivo');
  usuarioActivo = null;
  document.getElementById('mensajeBienvenida').textContent = '';
  alert("Has cerrado sesión correctamente.");
  actualizarEstadoSesion(false);
  mostrarSeccion('login');
}

// ===== ACTUALIZAR ESTADO SESIÓN =====
function actualizarEstadoSesion(estaActivo) {
  const nav = document.getElementById("mainNav");
  const loginLink = nav.querySelector('a[onclick="mostrarSeccion(\'login\')"]');
  let logoutLink = nav.querySelector('#logoutLink');

  if (estaActivo) {
    // Cambiar "Login" por "Salir"
    if (loginLink) loginLink.style.display = "none";
    if (!logoutLink) {
      logoutLink = document.createElement('a');
      logoutLink.id = "logoutLink";
      logoutLink.href = "#";
      logoutLink.textContent = "Salir";
      logoutLink.onclick = cerrarSesion;
      nav.appendChild(logoutLink);
    }
  } else {
    // Volver a mostrar "Login"
    if (loginLink) loginLink.style.display = "inline";
    if (logoutLink) logoutLink.remove();
  }
}

// ===== CARGAR USUARIO ACTIVO =====
window.addEventListener("DOMContentLoaded", () => {
  const guardado = localStorage.getItem('usuarioActivo');
  if (guardado) {
    usuarioActivo = JSON.parse(guardado);
    document.getElementById('mensajeBienvenida').textContent =
      `Has iniciado sesión como ${usuarioActivo.nombre}.`;
    actualizarEstadoSesion(true);
  }
});
// Acción del botón "Ver producto" en el showcase
const viewButtons = document.querySelectorAll(".view-product");

viewButtons.forEach(btn => {
  btn.addEventListener("click", (e) => {
    const card = e.target.closest(".product-card");
    const productName = card.dataset.name;
    const productPrice = card.dataset.price;
    alert(`Producto: ${productName}\nPrecio: S/ ${productPrice}`);
  });
});
