{
// ===== Datos del negocio: lo único que cambia de un cliente a otro =====
const NEGOCIO = {
  demo: true,
  nombre: "Picantería La Ría",
  lema: "Encebollado y mariscos frescos desde las 7 de la mañana.",
  whatsapp: "",
  direccion: "Ver en el mapa",
  mapa: "https://maps.google.com",
  horario: { 0: [7, 15], 1: [7, 16], 2: [7, 16], 3: [7, 16], 4: [7, 16], 5: [7, 16], 6: [7, 16] },
  textoHorario: "Lun-Sáb 7:00-16:00 · Dom 7:00-15:00",
  productos: [
    { cat: "Desayunos", nombre: "Bolón de verde", detalle: "Con queso o chicharrón", precio: 2.50 },
    { cat: "Desayunos", nombre: "Tigrillo", detalle: "Verde majado con huevo y queso", precio: 3.00 },
    { cat: "Desayunos", nombre: "Empanada de verde", detalle: "Rellena de queso", precio: 1.25 },
    { cat: "Platos fuertes", nombre: "Encebollado", detalle: "Con chifles y canguil", precio: 3.50 },
    { cat: "Platos fuertes", nombre: "Ceviche de camarón", detalle: "Con chifles", precio: 6.00 },
    { cat: "Platos fuertes", nombre: "Seco de pollo", detalle: "Con arroz, maduro y ensalada", precio: 4.50 },
    { cat: "Platos fuertes", nombre: "Arroz con menestra y carne asada", detalle: "Con patacones", precio: 5.00 },
    { cat: "Platos fuertes", nombre: "Encocado de pescado", detalle: "Con arroz y patacones", precio: 6.50 },
    { cat: "Bebidas", nombre: "Jugo natural", detalle: "Naranjilla, mora o maracuyá", precio: 1.50 },
    { cat: "Bebidas", nombre: "Colada morada", detalle: "Vaso de 12 oz", precio: 1.25 },
    { cat: "Bebidas", nombre: "Gaseosa personal", detalle: "Bien fría", precio: 1.00 }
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
