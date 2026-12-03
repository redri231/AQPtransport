document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "transaqp_pagos_facturacion";
    const IGV_RATE = 0.18;

    // Tarifario base en Soles (S/)
    const RATES = {
        carga: { base: 12.00, perUnit: 2.50, label: "Carga / Encomienda" },
        flete_corto: { base: 180.00, perUnit: 0, label: "Flete Ruta Corta" },
        flete_medio: { base: 320.00, perUnit: 0, label: "Flete Ruta Media" },
        flete_largo: { base: 550.00, perUnit: 0, label: "Flete Ruta Larga" }
    };

    // Referencias DOM
    const recordsList = document.getElementById("records-list");
    const searchInput = document.getElementById("search-billing");
    const btnNewOperation = document.getElementById("btn-new-operation");
    const btnExportReport = document.getElementById("btn-export-report");

    // KPIs de ingresos
    const countPage = document.getElementById("count-page");
    const totalCollectedEl = document.getElementById("total-collected");
    const totalPendingEl = document.getElementById("total-pending");
    const totalQuotesEl = document.getElementById("total-quotes");
    const paidCountLabel = document.getElementById("paid-count-label");
    const pendingCountLabel = document.getElementById("pending-count-label");
    const quotesCountLabel = document.getElementById("quotes-count-label");

    // Modal Formulario
    const modalBilling = document.getElementById("modal-billing");
    const modalTitle = document.getElementById("modal-title");
    const btnCloseModal = document.getElementById("btn-close-modal");
    const btnCancel = document.getElementById("btn-cancel");
    const billingForm = document.getElementById("billing-form");
    const formMessage = document.getElementById("form-message");

    // Campos Formulario
    const billingIdInput = document.getElementById("billing-id");
    const clienteInput = document.getElementById("cliente");
    const docClienteInput = document.getElementById("documento-cliente");
    const tipoOperacionInput = document.getElementById("tipo-operacion");
    const modalidadTarifaInput = document.getElementById("modalidad-tarifa");
    const rutaServicioInput = document.getElementById("ruta-servicio");
    const cantidadPesoInput = document.getElementById("cantidad-peso");
    const tipoComprobanteInput = document.getElementById("tipo-comprobante");
    const estadoPagoInput = document.getElementById("estado-pago");
    const metodoPagoInput = document.getElementById("metodo-pago");
    const calculatedAmountEl = document.getElementById("calculated-amount");
    const amountBreakdownEl = document.getElementById("amount-breakdown");

    // Modal Comprobante
    const modalInvoice = document.getElementById("modal-invoice");
    const invoiceTitle = document.getElementById("invoice-title");
    const invoiceContent = document.getElementById("invoice-content");
    const btnCloseInvoice = document.getElementById("btn-close-invoice");
    const btnCloseInvoice2 = document.getElementById("btn-close-invoice-2");
    const btnPrintInvoice = document.getElementById("btn-print-invoice");

    // Modal Reporte
    const modalReport = document.getElementById("modal-report");
    const reportContent = document.getElementById("report-content");
    const btnCloseReport = document.getElementById("btn-close-report");
    const btnCloseReportOk = document.getElementById("btn-close-report-ok");

    const initialRecords = [
        {
            id: "PAG-2001",
            comprobanteNum: "F001-000148",
            cliente: "Minera Cerro Verde Prov.",
            documentoCliente: "20451239871",
            tipoOperacion: "Pago directo",
            modalidadTarifa: "flete_corto",
            rutaServicio: "Arequipa → Camaná",
            cantidadPeso: 1,
            tipoComprobante: "Factura Electrónica",
            estadoPago: "Pagado",
            metodoPago: "Transferencia / Yape / Plin",
            subtotal: 180.00,
            igv: 32.40,
            total: 212.40,
            fecha: "2026-12-03"
        },
        {
            id: "PAG-2002",
            comprobanteNum: "B001-000512",
            cliente: "Valeria Quispe Flores",
            documentoCliente: "45871236",
            tipoOperacion: "Pago directo",
            modalidadTarifa: "carga",
            rutaServicio: "Arequipa → Lima",
            cantidadPeso: 6,
            tipoComprobante: "Boleta Electrónica",
            estadoPago: "Pendiente",
            metodoPago: "Efectivo en agencia",
            subtotal: 27.00,
            igv: 4.86,
            total: 31.86,
            fecha: "2026-12-03"
        },
        {
            id: "PAG-2003",
            comprobanteNum: "COT-000089",
            cliente: "Distribuidora Arequipa Sur EIRL",
            documentoCliente: "20548963214",
            tipoOperacion: "Cotización",
            modalidadTarifa: "flete_medio",
            rutaServicio: "Arequipa → Cusco",
            cantidadPeso: 1,
            tipoComprobante: "Cotización Formal",
            estadoPago: "Cotizado",
            metodoPago: "Por definir",
            subtotal: 320.00,
            igv: 57.60,
            total: 377.60,
            fecha: "2026-12-02"
        }
    ];

    let records = JSON.parse(localStorage.getItem(STORAGE_KEY)) || initialRecords;
    let bubbleAsc = true;

    function saveToStorage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    }

    function formatMoney(num) {
        return `S/ ${Number(num || 0).toFixed(2)}`;
    }

    // ========================================
    // ORDENAMIENTO POR MÉTODO DE LA BURBUJA
    // ========================================
    // campo: "total" | "subtotal" | "cliente" | "fecha" | "id" | "comprobanteNum"
    function ordenarBurbujaFacturacion(lista, campo = "total", ascendente = true) {
        const n = lista.length;
        for (let i = 0; i < n - 1; i++) {
            let intercambio = false;
            for (let j = 0; j < n - 1 - i; j++) {
                const a = lista[j][campo];
                const b = lista[j + 1][campo];

                let debeCambiar = false;
                if (typeof a === "number" && typeof b === "number") {
                    debeCambiar = ascendente ? a > b : a < b;
                } else {
                    const cmp = String(a ?? "").localeCompare(String(b ?? ""), "es", { sensitivity: "base" });
                    debeCambiar = ascendente ? cmp > 0 : cmp < 0;
                }

                if (debeCambiar) {
                    const temp = lista[j];
                    lista[j] = lista[j + 1];
                    lista[j + 1] = temp;
                    intercambio = true;
                }
            }
            if (!intercambio) break;
        }
        return lista;
    }

    function aplicarOrdenBurbuja(campo = "total") {
        ordenarBurbujaFacturacion(records, campo, bubbleAsc);
        bubbleAsc = !bubbleAsc;
        saveToStorage();
        renderTable(searchInput.value);
    }

    // Exponer función útil para botones o consola
    window.ordenarFacturacionBurbuja = aplicarOrdenBurbuja;

    // Botón opcional en interfaz si existe un elemento con [data-sort-bubble]
    document.querySelectorAll("[data-sort-bubble]").forEach(btn => {
        btn.addEventListener("click", () => {
            const campo = btn.getAttribute("data-sort-bubble") || "total";
            aplicarOrdenBurbuja(campo);
        });
    });

    // ========================================
    // FUNCIONES DE CÁLCULO
    // ========================================
    function calculatePricing() {
        const mod = modalidadTarifaInput.value;
        const qty = Math.max(0, parseFloat(cantidadPesoInput.value) || 0);
        const rate = RATES[mod] || RATES.carga;

        let subtotal = rate.base;
        if (mod === "carga") {
            subtotal = rate.base + (qty * rate.perUnit);
        } else {
            subtotal = rate.base * Math.max(1, qty);
        }

        const igv = Number((subtotal * IGV_RATE).toFixed(2));
        const total = Number((subtotal + igv).toFixed(2));

        calculatedAmountEl.textContent = formatMoney(total);
        amountBreakdownEl.textContent = `Subtotal: ${formatMoney(subtotal)} · IGV (18%): ${formatMoney(igv)}`;

        return { subtotal: Number(subtotal.toFixed(2)), igv, total };
    }

    modalidadTarifaInput.addEventListener("change", calculatePricing);
    cantidadPesoInput.addEventListener("input", calculatePricing);

    tipoOperacionInput.addEventListener("change", () => {
        if (tipoOperacionInput.value === "Cotización") {
            estadoPagoInput.value = "Cotizado";
            tipoComprobanteInput.value = "Cotización Formal";
        } else if (estadoPagoInput.value === "Cotizado") {
            estadoPagoInput.value = "Pendiente";
            tipoComprobanteInput.value = "Boleta Electrónica";
        }
    });

    function generateDocumentNumber(tipoComprobante) {
        const prefix = tipoComprobante === "Factura Electrónica"
            ? "F001-"
            : tipoComprobante === "Boleta Electrónica"
                ? "B001-"
                : "COT-";

        let maxNum = 0;
        records.forEach(r => {
            if (typeof r.comprobanteNum === "string" && r.comprobanteNum.startsWith(prefix)) {
                const parteNum = parseInt(r.comprobanteNum.replace(prefix, ""), 10);
                if (!Number.isNaN(parteNum) && parteNum > maxNum) {
                    maxNum = parteNum;
                }
            }
        });

        return prefix + String(maxNum + 1).padStart(6, "0");
    }

    function getStatusClass(estado) {
        switch (estado) {
            case "Pagado": return "status-client";
            case "Pendiente": return "status-pending";
            case "Cotizado": return "status-transit";
            default: return "status-inactive";
        }
    }

    function updateSummary() {
        const paidItems = records.filter(r => r.estadoPago === "Pagado");
        const pendingItems = records.filter(r => r.estadoPago === "Pendiente");
        const quoteItems = records.filter(r => r.estadoPago === "Cotizado" || r.tipoOperacion === "Cotización");

        const collectedSum = paidItems.reduce((acc, r) => acc + Number(r.total || 0), 0);
        const pendingSum = pendingItems.reduce((acc, r) => acc + Number(r.total || 0), 0);
        const quotesSum = quoteItems.reduce((acc, r) => acc + Number(r.total || 0), 0);

        countPage.textContent = records.length;
        totalCollectedEl.textContent = formatMoney(collectedSum);
        totalPendingEl.textContent = formatMoney(pendingSum);
        totalQuotesEl.textContent = formatMoney(quotesSum);

        paidCountLabel.textContent = `${paidItems.length} pago(s) confirmado(s)`;
        pendingCountLabel.textContent = `${pendingItems.length} cobro(s) pendiente(s)`;
        quotesCountLabel.textContent = `${quoteItems.length} cotización(es) emitida(s)`;
    }

    function renderTable(filterText = "") {
        const query = filterText.toLowerCase().trim();
        const filtered = records.filter(r =>
            r.id.toLowerCase().includes(query) ||
            r.cliente.toLowerCase().includes(query) ||
            r.documentoCliente.toLowerCase().includes(query) ||
            r.comprobanteNum.toLowerCase().includes(query) ||
            r.rutaServicio.toLowerCase().includes(query) ||
            r.estadoPago.toLowerCase().includes(query)
        );

        recordsList.innerHTML = "";

        if (filtered.length === 0) {
            recordsList.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-message">
                        No se encontraron registros de pagos, cotizaciones o comprobantes.
                    </td>
                </tr>
            `;
            return;
        }

        filtered.forEach(item => {
            const tr = document.createElement("tr");
            const payButtonHtml = item.estadoPago !== "Pagado"
                ? `<button class="btn-pay" data-action="pay" data-id="${item.id}">✓ Registrar pago</button>`
                : "";

            tr.innerHTML = `
                <td><strong>${item.id}</strong></td>
                <td>
                    <div><strong>${item.cliente}</strong></div>
                    <small style="color:#6b7280;">Doc: ${item.documentoCliente}</small>
                </td>
                <td>${item.tipoOperacion}</td>
                <td>${item.rutaServicio}</td>
                <td><strong>${formatMoney(item.total)}</strong></td>
                <td>
                    <span class="doc-code">${item.comprobanteNum}</span>
                    <div><small style="color:#6b7280;">${item.tipoComprobante}</small></div>
                </td>
                <td>
                    <span class="status-client ${getStatusClass(item.estadoPago)}">
                        ${item.estadoPago}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        ${payButtonHtml}
                        <button class="btn-invoice" data-action="invoice" data-id="${item.id}">🧾 Comprobante</button>
                        <button class="btn-delete" data-action="delete" data-id="${item.id}">Eliminar</button>
                    </div>
                </td>
            `;
            recordsList.appendChild(tr);
        });
    }

    btnNewOperation.addEventListener("click", () => {
        billingForm.reset();
        billingIdInput.value = "";
        cantidadPesoInput.value = "1";
        formMessage.textContent = "";
        modalTitle.textContent = "Nueva cotización / registro de pago";
        calculatePricing();
        modalBilling.classList.add("active");
    });

    function closeBillingModal() {
        modalBilling.classList.remove("active");
    }

    btnCloseModal.addEventListener("click", closeBillingModal);
    btnCancel.addEventListener("click", closeBillingModal);

    billingForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const cliente = clienteInput.value.trim();
        const documentoCliente = docClienteInput.value.trim();
        const tipoOperacion = tipoOperacionInput.value;
        const modalidadTarifa = modalidadTarifaInput.value;
        const rutaServicio = rutaServicioInput.value;
        const cantidadPeso = parseFloat(cantidadPesoInput.value) || 1;
        const tipoComprobante = tipoComprobanteInput.value;
        const estadoPago = estadoPagoInput.value;
        const metodoPago = metodoPagoInput.value;

        if (!cliente || !documentoCliente || !rutaServicio) {
            formMessage.textContent = "Completa cliente, RUC/DNI y ruta o servicio (*).";
            return;
        }

        const pricing = calculatePricing();
        const newId = "PAG-" + String(records.length + 2001).padStart(4, "0");
        const comprobanteNum = generateDocumentNumber(tipoComprobante);
        const today = new Date().toISOString().split("T")[0];

        records.unshift({
            id: newId,
            comprobanteNum,
            cliente,
            documentoCliente,
            tipoOperacion,
            modalidadTarifa,
            rutaServicio,
            cantidadPeso,
            tipoComprobante,
            estadoPago,
            metodoPago,
            subtotal: pricing.subtotal,
            igv: pricing.igv,
            total: pricing.total,
            fecha: today
        });

        saveToStorage();
        updateSummary();
        renderTable(searchInput.value);
        closeBillingModal();
    });

    recordsList.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;

        const id = btn.dataset.id;
        const action = btn.dataset.action;
        const item = records.find(r => r.id === id);
        if (!item) return;

        if (action === "pay") {
            item.estadoPago = "Pagado";
            item.tipoOperacion = "Pago directo";
            if (item.tipoComprobante === "Cotización Formal") {
                item.tipoComprobante = "Boleta Electrónica";
                item.comprobanteNum = generateDocumentNumber("Boleta Electrónica");
            }
            if (item.metodoPago === "Por definir") {
                item.metodoPago = "Transferencia / Yape / Plin";
            }
            saveToStorage();
            updateSummary();
            renderTable(searchInput.value);
        }

        if (action === "invoice") {
            openInvoiceModal(item);
        }

        if (action === "delete") {
            if (confirm(`¿Eliminar el registro ${item.id} de ${item.cliente}?`)) {
                records = records.filter(r => r.id !== id);
                saveToStorage();
                updateSummary();
                renderTable(searchInput.value);
            }
        }
    });

    function openInvoiceModal(item) {
        invoiceTitle.textContent = `${item.tipoComprobante} · ${item.comprobanteNum}`;
        invoiceContent.innerHTML = `
            <div class="invoice-top">
                <div>
                    <strong>TRANSAQP S.A.C.</strong><br>
                    <small>Transporte de Pasajeros y Carga - Arequipa, Perú</small>
                </div>
                <div style="text-align:right;">
                    <strong>N° ${item.comprobanteNum}</strong><br>
                    <small>Fecha: ${item.fecha}</small>
                </div>
            </div>
            <div class="invoice-row">
                <span><strong>Cliente:</strong> ${item.cliente}</span>
                <span><strong>RUC / DNI:</strong> ${item.documentoCliente}</span>
            </div>
            <div class="invoice-row">
                <span><strong>Servicio / Ruta:</strong> ${item.rutaServicio}</span>
                <span><strong>Medio de pago:</strong> ${item.metodoPago}</span>
            </div>
            <div class="invoice-row">
                <span><strong>Estado:</strong> ${item.estadoPago}</span>
                <span><strong>Cantidad / Peso:</strong> ${item.cantidadPeso}</span>
            </div>
            <hr style="margin: 12px 0; border: 0; border-top: 1px solid #e5e7eb;">
            <div class="invoice-row">
                <span>Subtotal (Base imponible):</span>
                <span>${formatMoney(item.subtotal)}</span>
            </div>
            <div class="invoice-row">
                <span>IGV (18%):</span>
                <span>${formatMoney(item.igv)}</span>
            </div>
            <div class="invoice-total">
                <span>TOTAL A PAGAR:</span>
                <span>${formatMoney(item.total)}</span>
            </div>
        `;
        modalInvoice.classList.add("active");
    }

    function closeInvoiceModal() {
        modalInvoice.classList.remove("active");
    }

    btnCloseInvoice.addEventListener("click", closeInvoiceModal);
    btnCloseInvoice2.addEventListener("click", closeInvoiceModal);
    btnPrintInvoice.addEventListener("click", () => window.print());

    btnExportReport.addEventListener("click", () => {
        const paid = records.filter(r => r.estadoPago === "Pagado");
        const pending = records.filter(r => r.estadoPago === "Pendiente");
        const quotes = records.filter(r => r.estadoPago === "Cotizado" || r.tipoOperacion === "Cotización");

        const sumPaid = paid.reduce((a, b) => a + b.total, 0);
        const sumPending = pending.reduce((a, b) => a + b.total, 0);
        const sumQuotes = quotes.reduce((a, b) => a + b.total, 0);
        const igvCollected = paid.reduce((a, b) => a + b.igv, 0);

        reportContent.innerHTML = `
            <div class="invoice-top">
                <div>
                    <strong>REPORTE CONSOLIDADO DE INGRESOS</strong><br>
                    <small>Trans AQP · Gestión Financiera</small>
                </div>
                <div>
                    <small>Emitido: ${new Date().toLocaleDateString("es-PE")}</small>
                </div>
            </div>
            <div class="invoice-row">
                <span>Ingresos cobrados (${paid.length} comprobantes):</span>
                <strong>${formatMoney(sumPaid)}</strong>
            </div>
            <div class="invoice-row">
                <span>IGV recaudado en pagos confirmados:</span>
                <span>${formatMoney(igvCollected)}</span>
            </div>
            <div class="invoice-row">
                <span>Saldo pendiente de cobro (${pending.length} registros):</span>
                <strong>${formatMoney(sumPending)}</strong>
            </div>
            <div class="invoice-row">
                <span>Monto proyectado en cotizaciones (${quotes.length}):</span>
                <span>${formatMoney(sumQuotes)}</span>
            </div>
        `;
        modalReport.classList.add("active");
    });

    btnCloseReport.addEventListener("click", () => modalReport.classList.remove("active"));
    btnCloseReportOk.addEventListener("click", () => modalReport.classList.remove("active"));

    searchInput.addEventListener("input", (e) => renderTable(e.target.value));

    const menuToggle = document.querySelector("[data-menu-toggle]");
    const sidebar = document.getElementById("sidebar");
    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => sidebar.classList.toggle("active"));
    }

    calculatePricing();
    updateSummary();
    renderTable();
});