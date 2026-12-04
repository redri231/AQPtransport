document.addEventListener("DOMContentLoaded", () => {
    const SHIPMENTS_KEY = "transaqp_envios";
    const BILLING_KEY = "transaqp_pagos_facturacion";
    const DRIVERS_KEY = "transaqp_conductores";
    const VEHICLES_KEY = "transaqp_vehiculos";

    // Datos por defecto si localStorage aún está vacío
    const defaultShipments = [
        { codigo: "ENV-101", destinatario: "María López", destino: "Lima", precio: 45.00, estado: "Entregado" },
        { codigo: "ENV-102", destinatario: "Pedro Quispe", destino: "Cusco", precio: 32.50, estado: "En tránsito" },
        { codigo: "ENV-103", destinatario: "Lucía Paredes", destino: "Tacna", precio: 28.00, estado: "Pendiente" },
        { codigo: "ENV-104", destinatario: "Ferretería Sur SAC", destino: "Puno", precio: 64.00, estado: "Entregado" },
        { codigo: "ENV-105", destinatario: "Jorge Mamani", destino: "Moquegua", precio: 22.00, estado: "En tránsito" },
        { codigo: "ENV-106", destinatario: "Claudia Huamán", destino: "Juliaca", precio: 35.00, estado: "Pendiente" }
    ];

    const defaultDrivers = [
        { id: "CND-301", nombre: "Carlos Mendoza Salas", disponibilidad: "En ruta" },
        { id: "CND-302", nombre: "Luis Quispe Condori", disponibilidad: "Disponible" },
        { id: "CND-303", nombre: "Jorge Mamani Apaza", disponibilidad: "Disponible" },
        { id: "CND-304", nombre: "Roberto Huamán Vera", disponibilidad: "Disponible" }
    ];

    const defaultVehicles = [
        { id: "VEH-01", placa: "V1A-901", estado: "Activo" },
        { id: "VEH-02", placa: "V2B-452", estado: "Activo" },
        { id: "VEH-03", placa: "V3C-788", estado: "Activo" },
        { id: "VEH-04", placa: "V4D-119", estado: "Mantenimiento" }
    ];

    const shipments = JSON.parse(localStorage.getItem(SHIPMENTS_KEY)) || defaultShipments;
    const billing = JSON.parse(localStorage.getItem(BILLING_KEY)) || null;
    const drivers = JSON.parse(localStorage.getItem(DRIVERS_KEY)) || defaultDrivers;
    const vehicles = JSON.parse(localStorage.getItem(VEHICLES_KEY)) || defaultVehicles;

    // Cálculos de envíos
    const totalShipments = shipments.length;
    const pendingCount = shipments.filter(s => (s.estado || "").toLowerCase() === "pendiente").length;
    const transitCount = shipments.filter(s => (s.estado || "").toLowerCase().includes("tránsito") || (s.estado || "").toLowerCase().includes("transito")).length;
    const deliveredCount = shipments.filter(s => (s.estado || "").toLowerCase() === "entregado").length;
    const deliveryRate = totalShipments > 0 ? Math.round((deliveredCount / totalShipments) * 100) : 0;

    // Cálculos de ingresos (día, semana, mes)
    const shipmentsSum = shipments.reduce((acc, s) => acc + Number(s.precio || 0), 0);
    const paidBillingSum = Array.isArray(billing)
        ? billing.filter(b => b.estadoPago === "Pagado").reduce((acc, b) => acc + Number(b.total || 0), 0)
        : 0;

    const baseTotal = paidBillingSum > 0 ? paidBillingSum : shipmentsSum;
    const incomeDay = Number((baseTotal * 0.28).toFixed(2));
    const incomeWeek = Number((baseTotal * 1.65).toFixed(2));
    const incomeMonth = Number((baseTotal * 5.80).toFixed(2));

    // Conductores disponibles y vehículos activos
    const availableDriversCount = drivers.filter(d => d.disponibilidad === "Disponible").length;
    const activeVehiclesCount = vehicles.filter(v => v.estado === "Activo" || v.estado === "En ruta").length;

    // Formato moneda
    function formatMoney(value) {
        return `S/ ${Number(value || 0).toFixed(2)}`;
    }

    // Poblar KPIs en DOM
    document.getElementById("current-date-label").textContent = new Date().toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

    document.getElementById("total-shipments").textContent = totalShipments;
    document.getElementById("pending-shipments").textContent = pendingCount;
    document.getElementById("transit-shipments").textContent = transitCount;
    document.getElementById("delivered-shipments").textContent = deliveredCount;

    document.getElementById("income-day").textContent = formatMoney(incomeDay);
    document.getElementById("income-week").textContent = formatMoney(incomeWeek);
    document.getElementById("income-month").textContent = formatMoney(incomeMonth);

    document.getElementById("drivers-available").textContent = availableDriversCount;
    document.getElementById("drivers-total-sub").textContent = `de ${drivers.length} registrados`;

    document.getElementById("vehicles-active").textContent = activeVehiclesCount;
    document.getElementById("vehicles-total-sub").textContent = `de ${vehicles.length} unidades en flota`;

    document.getElementById("delivery-rate").textContent = `${deliveryRate}%`;

    // Tabla de últimos envíos
    const recentTbody = document.getElementById("recent-shipments-list");
    recentTbody.innerHTML = "";

    shipments.slice(0, 5).forEach(s => {
        const estadoLower = (s.estado || "").toLowerCase();
        let badgeClass = "status-pending";
        if (estadoLower === "entregado") badgeClass = "status-client";
        else if (estadoLower.includes("tránsito") || estadoLower.includes("transito")) badgeClass = "status-transit";

        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td><strong>${s.codigo || "ENV-000"}</strong></td>
            <td>${s.destinatario || "-"}</td>
            <td>${s.destino || "-"}</td>
            <td><strong>${formatMoney(s.precio)}</strong></td>
            <td><span class="status-client ${badgeClass}">${s.estado || "Pendiente"}</span></td>
        `;
        recentTbody.appendChild(tr);
    });

    // Preparar canvas de alta resolución (DPR)
    function prepareCanvas(canvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(280, Math.floor(rect.width));
        const height = Math.max(220, Math.floor(rect.height));

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        const ctx = canvas.getContext("2d");
        ctx.scale(dpr, dpr);
        return { ctx, width, height };
    }

    // Gráfico 1: Barras de Ingresos (Día, Semana, Mes) y Envíos
    function drawBarChart() {
        const canvas = document.getElementById("bar-chart-canvas");
        if (!canvas) return;
        const { ctx, width, height } = prepareCanvas(canvas);
        ctx.clearRect(0, 0, width, height);

        const labels = ["Día", "Semana", "Mes"];
        const incomeValues = [incomeDay, incomeWeek, incomeMonth];
        const shipmentScaled = [
            Math.max(1, totalShipments) * 10,
            Math.max(1, totalShipments) * 45,
            Math.max(1, totalShipments) * 140
        ];

        const maxVal = Math.max(...incomeValues, ...shipmentScaled, 100) * 1.15;

        const padLeft = 52;
        const padRight = 20;
        const padTop = 24;
        const padBottom = 38;
        const chartW = width - padLeft - padRight;
        const chartH = height - padTop - padBottom;

        // Líneas horizontales de guía
        ctx.strokeStyle = "#ececec";
        ctx.lineWidth = 1;
        ctx.font = "11px sans-serif";
        ctx.fillStyle = "#777";
        ctx.textAlign = "right";

        const steps = 4;
        for (let i = 0; i <= steps; i++) {
            const ratio = i / steps;
            const y = padTop + chartH - ratio * chartH;
            const valLabel = Math.round(maxVal * ratio);

            ctx.beginPath();
            ctx.moveTo(padLeft, y);
            ctx.lineTo(width - padRight, y);
            ctx.stroke();

            ctx.fillText(`S/${valLabel}`, padLeft - 8, y + 4);
        }

        // Dibujar pares de barras
        const groupWidth = chartW / labels.length;
        const barWidth = Math.min(34, groupWidth * 0.26);
        const gap = 8;

        labels.forEach((label, idx) => {
            const centerX = padLeft + idx * groupWidth + groupWidth / 2;

            // Barra Ingresos
            const incH = (incomeValues[idx] / maxVal) * chartH;
            const incX = centerX - barWidth - gap / 2;
            const incY = padTop + chartH - incH;

            ctx.fillStyle = "#d97706";
            ctx.beginPath();
            ctx.roundRect(incX, incY, barWidth, incH, [4, 4, 0, 0]);
            ctx.fill();

            // Barra Envíos (escalada)
            const shpH = (shipmentScaled[idx] / maxVal) * chartH;
            const shpX = centerX + gap / 2;
            const shpY = padTop + chartH - shpH;

            ctx.fillStyle = "#1d4ed8";
            ctx.beginPath();
            ctx.roundRect(shpX, shpY, barWidth, shpH, [4, 4, 0, 0]);
            ctx.fill();

            // Etiqueta eje X
            ctx.fillStyle = "#333";
            ctx.font = "bold 12px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(label, centerX, height - 14);
        });
    }

    // Gráfico 2: Dona de Estado de Envíos
    function drawDonutChart() {
        const canvas = document.getElementById("donut-chart-canvas");
        const legendEl = document.getElementById("donut-legend");
        if (!canvas || !legendEl) return;

        const { ctx, width, height } = prepareCanvas(canvas);
        ctx.clearRect(0, 0, width, height);

        const slices = [
            { label: "Pendientes", value: pendingCount, color: "#f59e0b" },
            { label: "En tránsito", value: transitCount, color: "#2563eb" },
            { label: "Entregados", value: deliveredCount, color: "#16a34a" }
        ];

        const sum = slices.reduce((acc, s) => acc + s.value, 0);
        const cx = width / 2;
        const cy = height / 2;
        const radius = Math.min(cx, cy) - 22;
        const innerRadius = radius * 0.58;

        let startAngle = -Math.PI / 2;

        if (sum === 0) {
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2, true);
            ctx.fillStyle = "#e5e7eb";
            ctx.fill();
        } else {
            slices.forEach(slice => {
                const sliceAngle = (slice.value / sum) * Math.PI * 2;
                const endAngle = startAngle + sliceAngle;

                ctx.beginPath();
                ctx.arc(cx, cy, radius, startAngle, endAngle);
                ctx.arc(cx, cy, innerRadius, endAngle, startAngle, true);
                ctx.closePath();
                ctx.fillStyle = slice.color;
                ctx.fill();

                startAngle = endAngle;
            });
        }

        // Texto central
        ctx.fillStyle = "#222";
        ctx.font = "bold 20px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${sum}`, cx, cy - 6);

        ctx.fillStyle = "#777";
        ctx.font = "11px sans-serif";
        ctx.fillText("ENVÍOS", cx, cy + 13);

        // Leyenda
        legendEl.innerHTML = "";
        slices.forEach(slice => {
            const pct = sum > 0 ? Math.round((slice.value / sum) * 100) : 0;
            const span = document.createElement("span");
            span.className = "legend-item";
            span.innerHTML = `
                <span class="legend-dot" style="background:${slice.color};"></span>
                ${slice.label}: <strong>${slice.value}</strong> (${pct}%)
            `;
            legendEl.appendChild(span);
        });
    }

    function renderCharts() {
        drawBarChart();
        drawDonutChart();
    }

    renderCharts();
    window.addEventListener("resize", renderCharts);

    // Toggle sidebar móvil
    const menuToggle = document.querySelector("[data-menu-toggle]");
    const sidebar = document.getElementById("sidebar");
    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => sidebar.classList.toggle("active"));
    }
});