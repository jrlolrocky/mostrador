{
  // Contacto público de Mostrador (aprobado por el dueño): código de país sin el 0 inicial.
  const CONTACTO = "593999475897";
  const SALUDO = "Hola, vi Mostrador y quiero una web con catálogo para mi negocio:";
  document.querySelectorAll("[data-whatsapp]").forEach(a => {
    a.href = `https://wa.me/${CONTACTO}?text=${encodeURIComponent(SALUDO)}`;
    a.target = "_blank"; a.rel = "noopener noreferrer";
  });

  // Cinta de oficios (se duplica para que el giro no tenga cortes)
  const oficios = ["Panaderías", "Restaurantes", "Salones de belleza", "Ferreterías", "Barberías", "Tiendas de ropa",
                   "Farmacias", "Papelerías", "Licorerías", "Talleres", "Floristerías", "Cafeterías", "Picanterías", "Heladerías"];
  const cinta = document.getElementById("cinta");
  cinta.innerHTML = [...oficios, ...oficios].map(o => `<span>${o}</span>`).join("");

  // Demostración: se arma un pedido sola y luego el visitante puede seguir tocando
  const productos = [["Pan de yuca", .40], ["Empanada de viento", 1.00], ["Café pasado", .75]];
  const cant = productos.map(() => 0);
  const dinero = n => "$" + n.toFixed(2).replace(".", ",");
  const mini = document.getElementById("mini"), burbuja = document.getElementById("burbuja"), pista = document.getElementById("pista");
  const botones = productos.map(([nombre, precio], i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span><span class="nombre"></span><br><span class="precio">${dinero(precio)}</span></span><button aria-label="Agregar ${nombre}">+</button>`;
    li.querySelector(".nombre").textContent = nombre;
    const b = li.querySelector("button");
    b.addEventListener("click", () => { automatico = false; agregar(i); pista.textContent = "Toque + para agregar más"; });
    mini.append(li);
    return b;
  });
  function hora() { const d = new Date(); return d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function agregar(i) {
    cant[i]++;
    botones[i].classList.remove("pulsado"); void botones[i].offsetWidth; botones[i].classList.add("pulsado");
    const lineas = productos.flatMap(([n, p], j) => cant[j] ? [`${cant[j]} x ${n} — ${dinero(p * cant[j])}`] : []);
    const total = productos.reduce((s, [, p], j) => s + p * cant[j], 0);
    burbuja.innerHTML = "";
    burbuja.append(`Hola Panadería San Blas, quiero hacer este pedido:\n${lineas.join("\n")}\nTotal: ${dinero(total)}`);
    const h = document.createElement("span"); h.className = "hora"; h.textContent = hora() + " ✓✓"; burbuja.append(h);
  }
  let automatico = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const guion = [0, 0, 1, 2];
  guion.forEach((i, k) => setTimeout(() => { if (automatico) agregar(i); if (k === guion.length - 1) pista.textContent = "Pruébelo: toque +"; }, 1800 + k * 900));
  if (!automatico) { guion.forEach(i => agregar(i)); pista.textContent = "Pruébelo: toque +"; }
}
