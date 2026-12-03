document.addEventListener("DOMContentLoaded", () => {
  const SHIPMENTS_STORAGE_KEY = "transaqp_envios";

  const form = document.getElementById("tracking-form");
  const input = document.getElementById("tracking-code-input");
  const errorEl = document.getElementById("tracking-error");
  const resultBox = document.getElementById("tracking-result");

  const resCodigo = document.getElementById("res-codigo");
  const resDestinatario = document.getElementById("res-destinatario");
  const resEstado = document.getElementById("res-estado");
  const resRuta = document.getElementById("res-ruta");
  const resFechaEstimada = document.getElementById("res-fecha-estimada");
  const resDetalle = document.getElementById("res-detalle");
  const resTimeline = document.getElementById("res-timeline");

  // Arreglo unidimensional de objetos con envíos de ejemplo
  const defaultTrackingList = [
    {
      codigo: "AQP-1001",
      destinatario: "María López",
      origen: "Arequipa",
      destino: "Lima",
      estado: "En tránsito",
      fechaEstimada: "2026-12-04 · 18:00",
      detalle: "2 cajas · 12.5 kg",
      eventos: [
        { fecha: "2026-12-03 · 08:15", titulo: "Recepción en agencia Arequipa", descripcion: "Paquete registrado y etiquetado.", completado: true },
        { fecha: "2026-12-03 · 10:40", titulo: "En ruta hacia destino", descripcion: "Unidad asignada en corredor sur.", completado: true },
        { fecha: "2026-12-04 · 18:00", titulo: "Entrega en agencia de destino", descripcion: "Entrega estimada a destinatario.", completado: false }
      ]
    },
    {
      codigo: "AQP-1002",
      destinatario: "Ferretería Sur SAC",
      origen: "Arequipa",
      destino: "Camaná",
      estado: "Entregado",
      fechaEstimada: "2026-12-02 · 15:30",
      detalle: "4 bultos · 85 kg",
      eventos: [
        { fecha: "2026-12-02 · 07:00", titulo: "Recepción en almacén Arequipa", descripcion: "Verificación de carga y guía.", completado: true },
        { fecha: "2026-12-02 · 10:15", titulo: "Despacho en unidad de carga", descripcion: "Salida programada desde Arequipa.", completado: true },
        { fecha: "2026-12-02 · 14:50", titulo: "Entregado conforme", descripcion: "Recibido en sucursal Camaná.", completado: true }
      ]
    },
    {
      codigo: "AQP-1003",
      destinatario: "Pedro Quispe",
      origen: "Arequipa",
      destino: "Cusco",
      estado: "Pendiente",
      fechaEstimada: "2026-12-05 · 12:00",
      detalle: "1 encomienda · 4.2 kg",
      eventos: [
        { fecha: "2026-12-03 · 11:20", titulo: "Orden registrada", descripcion: "Pendiente de embarque en terminal.", completado: true },
        { fecha: "2026-12-04 · 08:00", titulo: "Salida programada", descripcion: "Programado para próximo despacho.", completado: false },
        { fecha: "2026-12-05 · 12:00", titulo: "Llegada a destino", descripcion: "Disponible para recojo o entrega.", completado: false }
      ]
    }
  ];

  // Si existen envíos en localStorage, los normaliza al mismo formato de seguimiento
  function getShipmentsList() {
    const saved = JSON.parse(localStorage.getItem(SHIPMENTS_STORAGE_KEY));
    if (!Array.isArray(saved) || saved.length === 0) {
      return defaultTrackingList;
    }

    const mappedSaved = saved.map((item, idx) => {
      const codigo = (item.codigo || `AQP-${2000 + idx}`).toUpperCase();
      const estado = item.estado || "Pendiente";
      const origen = item.origen || "Arequipa";
      const destino = item.destino || "Destino por confirmar";
      const detalle = item.detalle || (item.precio ? `Tarifa: S/ ${Number(item.precio).toFixed(2)}` : "Carga registrada");

      return {
        codigo,
        destinatario: item.destinatario || "Cliente TransAQP",
        origen,
        destino,
        estado,
        fechaEstimada: item.fechaEstimada || "Por confirmar",
        detalle,
        eventos: Array.isArray(item.eventos) && item.eventos.length > 0
          ? item.eventos
          : [
              {
                fecha: item.fecha || "Registro reciente",
                titulo: "Envío registrado",
                descripcion: `Origen ${origen} hacia ${destino}.`,
                completado: true
              },
              {
                fecha: "En proceso",
                titulo: `Estado actual: ${estado}`,
                descripcion: "Actualización del estado del paquete.",
                completado: estado.toLowerCase() === "entregado" || estado.toLowerCase().includes("tránsito")
              }
            ]
      };
    });

    return [...mappedSaved, ...defaultTrackingList];
  }

  function applyBadgeClass(estado) {
    resEstado.className = "status-badge";
    const lower = (estado || "").toLowerCase();
    if (lower.includes("entregado")) {
      resEstado.classList.add("entregado");
    } else if (lower.includes("tránsito") || lower.includes("transito")) {
      resEstado.classList.add("en-transito");
    }
  }

  function renderTracking(shipment) {
    errorEl.textContent = "";
    resCodigo.textContent = shipment.codigo;
    resDestinatario.textContent = `Destinatario: ${shipment.destinatario}`;
    resEstado.textContent = shipment.estado;
    applyBadgeClass(shipment.estado);

    resRuta.textContent = `${shipment.origen} → ${shipment.destino}`;
    resFechaEstimada.textContent = shipment.fechaEstimada;
    resDetalle.textContent = shipment.detalle;

    resTimeline.innerHTML = "";
    shipment.eventos.forEach((ev) => {
      const li = document.createElement("li");
      li.className = `timeline-item ${ev.completado ? "" : "pending"}`.trim();
      li.innerHTML = `
        <span class="timeline-date">${ev.fecha}</span>
        <strong>${ev.titulo}</strong>
        <div style="color:#555; font-size:0.92rem;">${ev.descripcion}</div>
      `;
      resTimeline.appendChild(li);
    });

    resultBox.classList.add("active");
  }

  function searchCode(rawCode) {
    const code = (rawCode || "").trim().toUpperCase();
    if (!code) {
      resultBox.classList.remove("active");
      errorEl.textContent = "Ingresa un código de seguimiento para buscar.";
      return;
    }

    const list = getShipmentsList();
    const found = list.find((item) => String(item.codigo).toUpperCase() === code);

    if (!found) {
      resultBox.classList.remove("active");
      errorEl.textContent = `No se encontró ningún envío con el código "${code}". Prueba con AQP-1001, AQP-1002 o AQP-1003.`;
      return;
    }

    renderTracking(found);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    searchCode(input.value);
  });

  document.querySelectorAll("[data-sample]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const sample = chip.getAttribute("data-sample");
      input.value = sample;
      searchCode(sample);
    });
  });

  // Permitir consulta directa por URL (?codigo=AQP-1001)
  const params = new URLSearchParams(window.location.search);
  const initialCode = params.get("codigo");
  if (initialCode) {
    input.value = initialCode;
    searchCode(initialCode);
  }
});