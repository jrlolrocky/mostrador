{
// ===== Datos del negocio: lo único que cambia de un cliente a otro =====
const NEGOCIO = {
  demo: true,                       // true: muestra el mensaje en vez de abrir WhatsApp
  nombre: "Panadería San Blas",
  lema: "Pan caliente desde las 6 de la mañana.",
  whatsapp: "",                     // número del cliente con código de país, sin + (ej. 5939XXXXXXXX)
  direccion: "Ver en el mapa",
  mapa: "https://maps.google.com",
  horario: { 0: [6, 13], 1: [6, 20], 2: [6, 20], 3: [6, 20], 4: [6, 20], 5: [6, 20], 6: [6, 20] }, // 0 = domingo
  textoHorario: "Lun-Sáb 6:00-20:00 · Dom 6:00-13:00",
  productos: [
    { cat: "Panes", nombre: "Pan de yuca", detalle: "Recién horneado, con queso", precio: 0.40 },
    { cat: "Panes", nombre: "Pan de agua", detalle: "Crocante por fuera", precio: 0.20 },
    { cat: "Panes", nombre: "Cachos", detalle: "De mantequilla", precio: 0.30 },
    { cat: "Panes", nombre: "Enrollados", detalle: "Con azúcar y canela", precio: 0.35 },
    { cat: "Dulces y tortas", nombre: "Pristiños con miel", detalle: "Porción de 3", precio: 1.50 },
    { cat: "Dulces y tortas", nombre: "Rosca navideña", detalle: "Con frutas confitadas", precio: 6.50 },
    { cat: "Dulces y tortas", nombre: "Torta de naranja", detalle: "Entera, 12 porciones", precio: 9.00 },
    { cat: "Dulces y tortas", nombre: "Quimbolito", detalle: "Con pasas", precio: 0.80 },
    { cat: "Salados", nombre: "Empanada de viento", detalle: "Con queso y azúcar", precio: 1.00 },
    { cat: "Salados", nombre: "Humita", detalle: "De choclo tierno", precio: 1.00 },
    { cat: "Bebidas", nombre: "Café pasado", detalle: "Vaso de 8 oz", precio: 0.75 },
    { cat: "Bebidas", nombre: "Chocolate caliente", detalle: "Con leche", precio: 1.25 }
  ]
};
// ===== Fin de los datos =====

const $ = id => document.getElementById(id);
const dinero = n => "$" + n.toFixed(2).replace(".", ",");
const carrito = new Map();

document.title = NEGOCIO.nombre + " — catálogo y pedidos" + (NEGOCIO.demo ? " (ejemplo)" : "");
$("aviso-demo").hidden = !NEGOCIO.demo;
$("nombre").textContent = NEGOCIO.nombre;
$("lema").textContent = NEGOCIO.lema;
$("horario").textContent = NEGOCIO.textoHorario;
$("mapa").textContent = NEGOCIO.direccion; $("mapa").href = NEGOCIO.mapa;

// Abierto o cerrado según la hora de Ecuador
const ahora = new Date(new Date().toLocaleString("en-US", { timeZone: "America/Guayaquil" }));
const [abre, cierra] = NEGOCIO.horario[ahora.getDay()] || [0, 0];
const abierto = ahora.getHours() >= abre && ahora.getHours() < cierra;
$("estado").textContent = abierto ? "Abierto ahora" : "Cerrado ahora";
$("estado").classList.toggle("cerrado", !abierto);

const categorias = [...new Set(NEGOCIO.productos.map(p => p.cat))];
function pintar(filtro) {
  $("catalogo").innerHTML = "";
  for (const cat of categorias.filter(c => !filtro || c === filtro)) {
    const h2 = document.createElement("h2"); h2.textContent = cat; $("catalogo").append(h2);
    const ul = document.createElement("ul"); ul.className = "productos";
    NEGOCIO.productos.forEach((p, i) => {
      if (p.cat !== cat) return;
      const li = document.createElement("li"); li.className = "producto";
      li.innerHTML = (p.foto ? `<img src="${p.foto}" alt="">` : "") +
        `<div><div class="nombre"></div><div class="detalle"></div><div class="precio">${dinero(p.precio)}</div></div>
         <div class="cantidad"><button class="menos" aria-label="Quitar uno">−</button><output>${carrito.get(i) || 0}</output><button class="mas" aria-label="Agregar uno">+</button></div>`;
      li.querySelector(".nombre").textContent = p.nombre;
      li.querySelector(".detalle").textContent = p.detalle;
      li.querySelector(".mas").onclick = () => cambiar(i, 1, li);
      li.querySelector(".menos").onclick = () => cambiar(i, -1, li);
      ul.append(li);
    });
    $("catalogo").append(ul);
  }
}
function cambiar(i, d, li) {
  const n = Math.max(0, (carrito.get(i) || 0) + d);
  n ? carrito.set(i, n) : carrito.delete(i);
  li.querySelector("output").textContent = n;
  const total = [...carrito].reduce((s, [j, c]) => s + NEGOCIO.productos[j].precio * c, 0);
  $("total").textContent = dinero(total);
  $("pedir").disabled = carrito.size === 0;
}
function mensaje() {
  const lineas = [...carrito].map(([j, c]) => `${c} x ${NEGOCIO.productos[j].nombre} — ${dinero(NEGOCIO.productos[j].precio * c)}`);
  const total = [...carrito].reduce((s, [j, c]) => s + NEGOCIO.productos[j].precio * c, 0);
  return `Hola ${NEGOCIO.nombre}, quiero hacer este pedido:\n${lineas.join("\n")}\nTotal: ${dinero(total)}\n` +
         `Nombre: ${$("cliente").value || "—"}\nEntrega: ${$("entrega").value}`;
}
const botones = document.createDocumentFragment();
["Todo", ...categorias].forEach((c, k) => {
  const b = document.createElement("button"); b.textContent = c; b.setAttribute("aria-pressed", k === 0);
  b.onclick = () => { $("categorias").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); pintar(k ? c : null); };
  botones.append(b);
});
$("categorias").append(botones);
pintar(null);

$("pedir").onclick = () => { $("vista").textContent = mensaje(); $("hoja").showModal(); $("cliente").focus(); };
["cliente", "entrega"].forEach(id => $(id).addEventListener("input", () => $("vista").textContent = mensaje()));
$("formulario").addEventListener("submit", e => {
  if (e.submitter?.value !== "enviar") return;
  if (NEGOCIO.demo || !NEGOCIO.whatsapp) {
    e.preventDefault();
    $("vista").textContent = "Así le llegaría este mensaje al negocio:\n\n" + mensaje();
    return;
  }
  window.open(`https://wa.me/${NEGOCIO.whatsapp}?text=${encodeURIComponent(mensaje())}`, "_blank", "noopener");
});
}
