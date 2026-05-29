let intentos = 0;
let bloqueado = false;
let carrito = [];
let filtro = "Todos";
let temaOscuro = true;
let bannerActual = 0;

let productos = [];
async function cargarProductos() {
  const grilla = document.getElementById("grilla");
  
  // 1. Mostrar estado de carga en el DOM
  grilla.innerHTML = "<div class='vacio'><i class='fas fa-spinner fa-spin' style='font-size:40px; margin-bottom:10px; color: var(--color-primario);'></i><p>Cargando productos desde el servidor...</p></div>";

  try {
    const respuesta = await fetch('http://localhost:3000/api/productos');
    const datos = await respuesta.json();
    
    // 3. Guardar los datos en la variable y pintar
    productos = datos; 
    renderProductos();
    
  } catch (error) {
  
    grilla.innerHTML = "<div class='vacio' style='color: var(--color-error);'><i class='fas fa-exclamation-triangle' style='font-size:40px; margin-bottom:10px;'></i><p>Error al cargar los productos. Intenta más tarde.</p></div>";
  }
}
const banners = [
  { fondo:"linear-gradient(135deg,#ff6b35,#ff8c42,#ffd166)", titulo:"20% de descuento en comida para mascotas", texto:"Alimentos premium con precios especiales" },
  { fondo:"linear-gradient(135deg,#00b4d8,#0077b6,#48cae4)", titulo:"Envio gratis en compras mayores a $100.000", texto:"Lleva todo a la puerta de tu casa sin costo" },
  { fondo:"linear-gradient(135deg,#7b2ff7,#9d4edd,#c77dff)", titulo:"Nuevos accesorios para tu gato", texto:"Rascadores, areneros y juguetes que tu felino va a amar" }
];

function irALogin() {
  document.getElementById("pagina-inicial").style.display = "none";
  document.getElementById("login").style.display = "flex";
}

async function hacerLogin() {
  if (bloqueado) return;
  let u = document.getElementById("usuario").value;
  let c = document.getElementById("clave").value;
  let m = document.getElementById("msg-login");

  if (u === "" || c === "") { m.textContent = "Completa todos los campos"; return; }

  try {
    const respuesta = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ u: u, c: c })
    });
    const data = await respuesta.json();

    if (respuesta.ok) {
      sessionStorage.setItem("usuarioActivo", u); // Almacenamiento temporal
      m.textContent = "Iniciando sesión...";
      m.style.color = "var(--color-exito)";
      setTimeout(() => {
        document.getElementById("login").style.display = "none";
        document.getElementById("tienda").style.display = "block";
        document.getElementById("bienvenida").style.display = "block";
        document.getElementById("bienvenida").innerHTML = `<i class="fas fa-paw"></i> Bienvenido/a, ${u}`;
        iniciar();
      }, 600);
    } else {
      m.textContent = data.mensaje;
      m.style.color = "var(--color-error)";
      if (respuesta.status === 403) {
        bloqueado = true;
        document.getElementById("recuperar-contenedor").style.display = "block";
        document.querySelector(".caja-login button").disabled = true;
        document.querySelector(".caja-login button").style.opacity = "0.5";
      }
    }
  } catch (error) {
    m.textContent = "Error: El servidor está apagado.";
    m.style.color = "var(--color-error)";
  }
}

document.addEventListener("keydown", function(e) {
  if (e.key === "Enter" && document.getElementById("login").style.display !== "none") hacerLogin();
});


async function consumirAPIExterna() {
  const divMensaje = document.getElementById("mensaje-api");
  const divError = document.getElementById("error-api");
  const grillaApi = document.getElementById("grilla-api");

  divMensaje.style.display = "block";
  divError.style.display = "none";
  grillaApi.innerHTML = "";

  try {
    const respuesta = await fetch('https://dog.ceo/api/breeds/image/random/4');
    const datos = await respuesta.json();
    divMensaje.style.display = "none";

    datos.message.forEach(fotoUrl => {
      const tarjeta = document.createElement("div");
      tarjeta.className = "tarjeta";
      const divImg = document.createElement("div");
      divImg.className = "tarjeta-img";
      const img = document.createElement("img");
      img.src = fotoUrl;
      img.alt = "Perro en adopción";
      const info = document.createElement("div");
      info.className = "tarjeta-info";
      info.innerHTML = "<h3>Perro rescatado</h3><p>Disponible en El Mono</p>";
      divImg.appendChild(img);
      tarjeta.appendChild(divImg);
      tarjeta.appendChild(info);
      grillaApi.appendChild(tarjeta);
    });
  } catch (error) {
    divMensaje.style.display = "none";
    divError.style.display = "block";
    divError.innerHTML = "<i class='fas fa-exclamation-triangle'></i> No se pudieron cargar los datos. Intenta más tarde.";
  }
}

function iniciar() {
  cargarCarrito();
  cargarProductos();
  actualizarContador();
  iniciarBanner();
  consumirAPIExterna();
  if (localStorage.getItem("tema") === "claro") {
    temaOscuro = false;
    document.body.classList.add("tema-claro");
    document.getElementById("icono-tema").className = "fas fa-sun";
  }
}

function cambiarBanner(n) {
  bannerActual = n;
  let b = document.getElementById("banner");
  let t = document.getElementById("banner-texto");
  let p = document.querySelectorAll(".punto");
  b.style.background = banners[n].fondo;
  t.innerHTML = "<h2>" + banners[n].titulo + "</h2><p>" + banners[n].texto + "</p><button onclick=\"irA('productos')\">Ver productos</button>";
  for (let i = 0; i < p.length; i++) { p[i].classList.remove("activo"); }
  p[n].classList.add("activo");
}
function iniciarBanner() { setInterval(function() { cambiarBanner((bannerActual + 1) % 3); }, 4000); }

function cambiarTema() {
  temaOscuro = !temaOscuro;
  document.body.classList.toggle("tema-claro");
  document.getElementById("icono-tema").className = temaOscuro ? "fas fa-moon" : "fas fa-sun";
  localStorage.setItem("tema", temaOscuro ? "oscuro" : "claro");
}
function toggleMenu() {
  let n = document.getElementById("menu-nav");
  n.classList.toggle("abierto");
  document.getElementById("icono-menu").className = n.classList.contains("abierto") ? "fas fa-xmark" : "fas fa-bars";
}
function irA(id) {
  document.getElementById(id).scrollIntoView({ behavior: "smooth" });
  let n = document.getElementById("menu-nav");
  if (n.classList.contains("abierto")) { n.classList.remove("abierto"); document.getElementById("icono-menu").className = "fas fa-bars"; }
}

function renderProductos() {
  let g = document.getElementById("grilla"); g.innerHTML = "";
  for (let i = 0; i < productos.length; i++) {
    let p = productos[i];
    if (filtro !== "Todos" && p.categoria !== filtro) continue;
    let d = document.createElement("div"); d.className = "tarjeta";
    d.innerHTML = '<div class="tarjeta-img"><img src="' + p.imagen + '" alt="' + p.nombre + '"><span>' + p.categoria + '</span></div><div class="tarjeta-info"><h3>' + p.nombre + '</h3><p>' + p.descripcion + '</p><div class="precio">$' + p.precio.toLocaleString() + ' COP</div></div>';
    d.onclick = (function(prod) { return function() { verDetalle(prod); }; })(p);
    g.appendChild(d);
  }
}
function filtrar(cat) {
  filtro = cat;
  let btns = document.querySelectorAll(".btn-filtro");
  for (let i = 0; i < btns.length; i++) { btns[i].classList.remove("activo"); if (btns[i].textContent.indexOf(cat) !== -1) btns[i].classList.add("activo"); }
  renderProductos();
}
function verDetalle(p) {
  document.getElementById("modal-datos").innerHTML = '<div class="det-img"><img src="' + p.imagen + '"></div><div class="det-body"><span class="det-tag">' + p.categoria + '</span><h2>' + p.nombre + '</h2><div class="det-grid"><div><span>Marca</span><p>' + p.marca + '</p></div><div><span>Peso</span><p>' + p.peso + '</p></div></div><p class="desc">' + p.larga + '</p><div class="det-pie"><span class="det-precio">$' + p.precio.toLocaleString() + ' COP</span><button class="btn-agregar" onclick="agregar(' + p.id + ');cerrarModalProducto()"><i class="fas fa-cart-plus"></i> Agregar al carrito</button></div></div>';
  document.getElementById("modal").style.display = "flex";
  document.body.style.overflow = "hidden";
}

function cerrarModalProducto() {
  document.getElementById("modal").style.display = "none";
  document.body.style.overflow = "";
}
function abrirModalRecuperar() { document.getElementById('modalDesbloqueo').style.display = 'flex'; }
function cerrarModalRecuperar() { 
  document.getElementById('modalDesbloqueo').style.display = 'none';
  document.getElementById('recuperarUser').value = '';
  document.getElementById('nuevaPass').value = '';
  irPaso1(); 
}
function irPaso2() {
  if (!document.getElementById("recuperarUser").value) { alert("Escribe tu usuario"); return; }
  document.getElementById("paso1").style.display = "none";
  document.getElementById("paso2").style.display = "block";
}
function irPaso1() {
  document.getElementById("paso1").style.display = "block";
  document.getElementById("paso2").style.display = "none";
}
async function ejecutarDesbloqueo() {
  const nuevaPass = document.getElementById("nuevaPass").value;
  const user = document.getElementById("recuperarUser").value;
  if (!nuevaPass) { alert("Ingresa la nueva contraseña"); return; }
  try {
    const respuesta = await fetch('http://localhost:3000/api/recuperar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ u: user, nuevaPass: nuevaPass })
    });
    const datos = await respuesta.json();
    if (respuesta.ok) {
      alert(datos.mensaje);
      cerrarModalRecuperar();
      bloqueado = false;
      document.getElementById("msg-login").textContent = "";
      document.getElementById("recuperar-contenedor").style.display = "none";
      let btnIngresar = document.querySelector(".caja-login button");
      btnIngresar.disabled = false;
      btnIngresar.style.opacity = "1";
    } else {
      alert("Error: " + datos.mensaje);
    }
  } catch (error) { alert("Error de conexión con el servidor"); }
}

function agregar(id) {
  for (let i = 0; i < productos.length; i++) {
    if (products[i].id === id) { carrito.push(products[i]); guardarCarrito(); actualizarContador(); toast(products[i].nombre + " agregado"); break; }
  }
}
function eliminarDelCarrito(i) { carrito.splice(i, 1); guardarCarrito(); renderCarrito(); actualizarContador(); toast("Producto eliminado"); }
function actualizarContador() { document.getElementById("contador").textContent = carrito.length; }
function total() { let t = 0; for (let i = 0; i < carrito.length; i++) t += carrito[i].precio; return t; }
function abrirCarrito() { document.getElementById("carrito-sidebar").classList.add("open"); document.body.style.overflow = "hidden"; renderCarrito(); }
function cerrarCarrito() { document.getElementById("carrito-sidebar").classList.remove("open"); document.body.style.overflow = ""; }
function renderCarrito() {
  let l = document.getElementById("lista-carrito"); let r = document.getElementById("total-carrito"); let b = document.getElementById("botones-carrito"); l.innerHTML = "";
  if (carrito.length === 0) { l.innerHTML = '<div class="vacio"><i class="fas fa-cart-shopping"></i><p>Tu carrito esta vacio</p></div>'; r.innerHTML = ""; b.style.display = "none"; return; }
  for (let i = 0; i < carrito.length; i++) {
    let p = carrito[i]; let d = document.createElement("div"); d.className = "carrito-item";
    d.innerHTML = '<img src="' + p.imagen + '" alt="' + p.nombre + '"><div class="carrito-item-info"><h4>' + p.nombre + '</h4><p>$' + p.precio.toLocaleString() + ' COP</p></div><button onclick="eliminarDelCarrito(' + i + ')"><i class="fas fa-trash-can"></i></button>';
    l.appendChild(d);
  }
  r.innerHTML = '<div class="total-fila"><span>Productos:</span><span>' + carrito.length + '</span></div><div class="total-fila total-grande"><span>Total:</span><span>$' + total().toLocaleString() + ' COP</span></div>';
  b.style.display = "block";
}
function vaciarCarrito() { carrito = []; guardarCarrito(); renderCarrito(); actualizarContador(); toast("Carrito vaciado"); }
function pagar() { document.getElementById("seccion-direccion").style.display = "block"; document.getElementById("botones-carrito").style.display = "none"; }
async function finalizarPedido() {
  let dir = document.getElementById("input-direccion").value; let ciu = document.getElementById("input-ciudad").value;
  if (dir === "" || ciu === "") { toast("Por favor ingresa la dirección completa"); return; }
  await fetch('http://localhost:3000/api/direccion', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ direccion: dir, ciudad: ciu, total: total() }) });
  let msg = `Hola! Quiero pedir:\n`; carrito.forEach(p => msg += `- ${p.nombre}\n`); msg += `\nDirección: ${dir}, ${ciu}\nTotal: $${total().toLocaleString()} COP`;
  window.open("https://wa.me/573001234567?text=" + encodeURIComponent(msg), "_blank");
  vaciarCarrito(); cerrarCarrito();
}
function guardarCarrito() { let t = ""; for (let i = 0; i < carrito.length; i++) { t += carrito[i].id + "|" + carrito[i].nombre + "|" + carrito[i].precio + "|" + carrito[i].imagen; if (i < carrito.length - 1) t += "||"; } localStorage.setItem("carrito", t); }
function cargarCarrito() { let d = localStorage.getItem("carrito"); carrito = []; if (!d) return; let partes = d.split("||"); for (let i = 0; i < partes.length; i++) { let c = partes[i].split("|"); if (c.length >= 4) { carrito.push({ id: Number(c[0]), nombre: c[1], precio: Number(c[2]), imagen: c[3] }); } } }

function toast(txt) {
  let t = document.getElementById("toast"); t.textContent = txt; t.classList.add("mostrar");
  setTimeout(function() { t.classList.remove("mostrar"); }, 2200);
}