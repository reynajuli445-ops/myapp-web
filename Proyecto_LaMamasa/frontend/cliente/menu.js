// ===== MENÚ RESPONSIVE =====
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("show");
  });
}

// ===== BOTÓN FLOTANTE LOGIN =====
const btnLogin = document.getElementById("btnLogin");
if (btnLogin) {
  btnLogin.addEventListener("click", () => {
    window.location.href = "index.html#login";
  });
}

// ===== BOTÓN HACER PEDIDO =====
const btnPedir = document.getElementById("btn-pedir");
if (btnPedir) {
  btnPedir.addEventListener("click", () => {
    window.location.href = "index.html#menu";
  });
}

// ===== CARRUSEL DE PRODUCTOS (CON BUCLE) =====
const track = document.querySelector(".carousel-track");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

if (track && prevBtn && nextBtn) {
  const slides = Array.from(track.children);
  let currentIndex = 0;

  // Cantidad de movimientos permitidos (3 visibles → 3 movimientos)
  const maxMoves = 3;

  function updateCarousel() {
    const slideWidth = slides[0].offsetWidth + 18; // margen exacto
    track.style.transition = "transform 0.4s ease-in-out";
    track.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
  }

  nextBtn.addEventListener("click", () => {
    if (currentIndex >= maxMoves) {
      // volver al inicio sin dejar hueco
      track.style.transition = "none";
      currentIndex = 0;
      track.style.transform = `translateX(0px)`;
      setTimeout(() => {
        track.style.transition = "transform 0.4s ease-in-out";
      }, 50);
    } else {
      currentIndex++;
      updateCarousel();
    }
  });

  prevBtn.addEventListener("click", () => {
    if (currentIndex <= 0) {
      // volver al último grupo visible
      track.style.transition = "none";
      currentIndex = maxMoves;
      const slideWidth = slides[0].offsetWidth + 18;
      track.style.transform = `translateX(-${currentIndex * slideWidth}px)`;
      setTimeout(() => {
        track.style.transition = "transform 0.4s ease-in-out";
      }, 50);
    } else {
      currentIndex--;
      updateCarousel();
    }
  });


  // 🔁 Deslizamiento automático opcional (cada 5 segundos)
  // setInterval(() => {
  //   currentIndex = (currentIndex + 1) % slides.length;
  //   updateCarousel();
  // }, 5000);
}


// ===== MODAL DINÁMICO DE PRODUCTO =====
const addButtons = document.querySelectorAll(".btn-add");

// Crear modal dinámicamente (una sola vez)
const modalContainer = document.createElement("div");
modalContainer.classList.add("product-modal-overlay");
modalContainer.innerHTML = `
  <div class="product-modal">
    <button class="modal-close">&times;</button>
    <div class="modal-content">
      <img class="modal-img" src="" alt="Producto seleccionado">
      <h3 class="modal-title"></h3>
      <p class="modal-description"></p>
      <p class="modal-price"></p>
      <button class="modal-add-cart">Añadir al carrito</button>
    </div>
  </div>
`;
document.body.appendChild(modalContainer);

// Referencias a elementos del modal
const modalImg = modalContainer.querySelector(".modal-img");
const modalTitle = modalContainer.querySelector(".modal-title");
const modalDescription = modalContainer.querySelector(".modal-description");
const modalPrice = modalContainer.querySelector(".modal-price");
const modalClose = modalContainer.querySelector(".modal-close");
const modalAddCart = modalContainer.querySelector(".modal-add-cart");

// Función para obtener carrito del localStorage
function obtenerCarrito() {
  return JSON.parse(localStorage.getItem("carrito")) || [];
}

// Guardar carrito en localStorage
function guardarCarrito(carrito) {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

addButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.closest(".product-card");

    const imgSrc = card.querySelector("img").src;
    const title = card.querySelector(".product-title").textContent;
    const desc = card.querySelector(".product-description").textContent;
    const priceText = card.querySelector(".product-price").textContent;
    const price = parseFloat(priceText.replace("S/ ", "").replace(",", ".")); // convertir a número

    // Asignar datos al modal
    modalImg.src = imgSrc;
    modalTitle.textContent = title;
    modalDescription.textContent = desc;
    modalPrice.textContent = `S/. ${price.toFixed(2)}`;

    // Guardar información para agregar
    modalAddCart.dataset.title = title;
    modalAddCart.dataset.price = price;

    // Mostrar modal
    modalContainer.classList.add("active");
  });
});

// Cerrar modal
modalClose.addEventListener("click", () => modalContainer.classList.remove("active"));
modalContainer.addEventListener("click", (e) => {
  if (e.target === modalContainer) modalContainer.classList.remove("active");
});

// ===== AGREGAR AL CARRITO =====
modalAddCart.addEventListener("click", () => {
  const carrito = obtenerCarrito();

  carrito.push({
    plato: modalAddCart.dataset.title,
    precio: parseFloat(modalAddCart.dataset.price)
  });

  guardarCarrito(carrito);
  alert(`${modalAddCart.dataset.title} agregado al carrito.`);
  modalContainer.classList.remove("active");
});
