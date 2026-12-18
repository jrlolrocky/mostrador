{
  // Contacto público de Mostrador (aprobado por el dueño), con el servicio elegido en el mensaje.
  const CONTACTO = "593999475897";
  document.querySelectorAll("[data-whatsapp]").forEach(a => {
    const servicio = a.dataset.whatsapp;
    const texto = servicio
      ? `Hola, vi Mostrador y quiero ${servicio}. Mi negocio es:`
      : "Hola, vi los servicios de Mostrador. Mi negocio es:";
    a.href = `https://wa.me/${CONTACTO}?text=${encodeURIComponent(texto)}`;
    a.target = "_blank"; a.rel = "noopener noreferrer";
  });
}
