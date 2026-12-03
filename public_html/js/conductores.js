document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "transaqp_conductores";

    // Referencias del DOM
    const recordsList = document.getElementById("records-list");
    const searchInput = document.getElementById("search-driver");
    const btnNewDriver = document.getElementById("btn-new-driver");

    // Resumen KPIs
    const countPage = document.getElementById("count-page");
    const totalDriversEl = document.getElementById("total-drivers");
    const availableDriversEl = document.getElementById("available-drivers");
    const onTripDriversEl = document.getElementById("on-trip-drivers");

    // Modal Formulario
    const modalDriver = document.getElementById("modal-driver");
    const modalTitle = document.getElementById("modal-title");
    const btnCloseModal = document.getElementById("btn-close-modal");
    const btnCancel = document.getElementById("btn-cancel");
    const driverForm = document.getElementById("driver-form");
    const formMessage = document.getElementById("form-message");

    // Campos Formulario
    const driverIdInput = document.getElementById("driver-id");
    const nombreInput = document.getElementById("nombre");
    const dniInput = document.getElementById("dni");
    const telefonoInput = document.getElementById("telefono");
    const licenciaNumInput = document.getElementById("licencia-num");
    const categoriaLicenciaInput = document.getElementById("categoria-licencia");
    const vencimientoLicenciaInput = document.getElementById("vencimiento-licencia");
    const vehiculoAsignadoInput = document.getElementById("vehiculo-asignado");
    const disponibilidadInput = document.getElementById("disponibilidad");
    const direccionInput = document.getElementById("direccion");

    // Modal Historial
    const modalHistory = document.getElementById("modal-history");
    const historyModalTitle = document.getElementById("history-modal-title");
    const historyDriverInfo = document.getElementById("history-driver-info");
    const historyList = document.getElementById("history-list");
    const btnCloseHistory = document.getElementById("btn-close-history");
    const btnCloseHistoryOk = document.getElementById("btn-close-history-ok");

    // Datos iniciales de ejemplo con historial de viajes y entregas
    const initialDrivers = [
        {
            id: "CND-301",
            nombre: "Carlos Mendoza Salas",
            dni: "44129870",
            telefono: "958 412 309",
            licenciaNum: "Q44129870",
            categoriaLicencia: "A-IIIc",
            vencimientoLicencia: "2028-09-15",
            vehiculoAsignado: "V1A-901 · Bus Interprovincial",
            disponibilidad: "En ruta",
            direccion: "Av. Jesús 420, Mariano Melgar, Arequipa",
            historial: [
                {
                    codigo: "VIA-882",
                    tipo: "Viaje Interprovincial",
                    ruta: "Arequipa → Lima",
                    fecha: "2026-12-03",
                    detalle: "38 pasajeros + 14 encomiendas",
                    estado: "En curso"
                },
                {
                    codigo: "ENT-519",
                    tipo: "Entrega de Carga",
                    ruta: "Arequipa → Camaná",
                    fecha: "2026-11-28",
                    detalle: "Entrega conforme en agencia Camaná (240 kg)",
                    estado: "Completado"
                }
            ]
        },
        {
            id: "CND-302",
            nombre: "Luis Quispe Condori",
            dni: "41982345",
            telefono: "974 221 890",
            licenciaNum: "Q41982345",
            categoriaLicencia: "A-IIIc",
            vencimientoLicencia: "2027-05-20",
            vehiculoAsignado: "V2B-452 · Bus Panorámico",
            disponibilidad: "Disponible",
            direccion: "Calle Bolívar 215, Cercado, Arequipa",
            historial: [
                {
                    codigo: "VIA-865",
                    tipo: "Viaje Interprovincial",
                    ruta: "Arequipa → Cusco",
                    fecha: "2026-11-29",
                    detalle: "42 pasajeros · Sin incidencias",
                    estado: "Completado"
                }
            ]
        },
        {
            id: "CND-303",
            nombre: "Jorge Mamani Apaza",
            dni: "46781209",
            telefono: "989 650 114",
            licenciaNum: "Q46781209",
            categoriaLicencia: "A-IIIb",
            vencimientoLicencia: "2027-11-10",
            vehiculoAsignado: "V3C-788 · Camión Furgón 10T",
            disponibilidad: "Disponible",
            direccion: "Urb. Tahuaycani Mz. D Lt. 8, Sachaca, Arequipa",
            historial: [
                {
                    codigo: "ENT-540",
                    tipo: "Entrega de Carga Pesada",
                    ruta: "Arequipa → Tacna",
                    fecha: "2026-12-01",
                    detalle: "8.4 toneladas de insumos industriales entregados",
                    estado: "Completado"
                }
            ]
        }
    ];

    let drivers = JSON.parse(localStorage.getItem(STORAGE_KEY)) || initialDrivers;

    function saveToStorage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(drivers));
    }

    function getAvailabilityBadgeClass(status) {
        switch (status) {
            case "Disponible": return "status-client";
            case "En ruta": return "status-transit";
            case "Descanso": return "status-pending";
            case "No disponible": return "status-inactive";
            default: return "status-pending";
        }
    }

    function updateSummary() {
        const total = drivers.length;
        const available = drivers.filter(d => d.disponibilidad === "Disponible").length;
        const onTrip = drivers.filter(d => d.disponibilidad === "En ruta").length;

        countPage.textContent = total;
        totalDriversEl.textContent = total;
        availableDriversEl.textContent = available;
        onTripDriversEl.textContent = onTrip;
    }

    function renderTable(filterText = "") {
        const query = filterText.toLowerCase().trim();
        const filtered = drivers.filter(d =>
            d.id.toLowerCase().includes(query) ||
            d.nombre.toLowerCase().includes(query) ||
            d.dni.toLowerCase().includes(query) ||
            d.licenciaNum.toLowerCase().includes(query) ||
            d.categoriaLicencia.toLowerCase().includes(query) ||
            d.vehiculoAsignado.toLowerCase().includes(query) ||
            d.disponibilidad.toLowerCase().includes(query)
        );

        recordsList.innerHTML = "";

        if (filtered.length === 0) {
            recordsList.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-message">
                        No se encontraron conductores registrados con ese criterio.
                    </td>
                </tr>
            `;
            return;
        }

        filtered.forEach(driver => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${driver.id}</strong></td>
                <td>
                    <div><strong>${driver.nombre}</strong></div>
                    <small style="color:#6b7280;">DNI: ${driver.dni}</small>
                </td>
                <td>
                    <div>${driver.telefono}</div>
                    <small style="color:#6b7280;">${driver.direccion || "Arequipa"}</small>
                </td>
                <td>
                    <span class="license-pill">${driver.categoriaLicencia}</span>
                    <div><small style="color:#6b7280;">N° ${driver.licenciaNum} · Vence: ${driver.vencimientoLicencia}</small></div>
                </td>
                <td>${driver.vehiculoAsignado || "Sin asignar"}</td>
                <td>
                    <span class="status-client ${getAvailabilityBadgeClass(driver.disponibilidad)}">
                        ${driver.disponibilidad}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-history" data-action="history" data-id="${driver.id}">📋 Historial</button>
                        <button class="btn-edit" data-action="edit" data-id="${driver.id}">Editar</button>
                        <button class="btn-delete" data-action="delete" data-id="${driver.id}">Eliminar</button>
                    </div>
                </td>
            `;
            recordsList.appendChild(tr);
        });
    }

    // Abrir modal para nuevo conductor
    btnNewDriver.addEventListener("click", () => {
        driverForm.reset();
        driverIdInput.value = "";
        formMessage.textContent = "";
        modalTitle.textContent = "Nuevo conductor";
        modalDriver.classList.add("active");
    });

    function closeDriverModal() {
        modalDriver.classList.remove("active");
    }

    btnCloseModal.addEventListener("click", closeDriverModal);
    btnCancel.addEventListener("click", closeDriverModal);

    // Guardar (Crear / Editar)
    driverForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const nombre = nombreInput.value.trim();
        const dni = dniInput.value.trim();
        const telefono = telefonoInput.value.trim();
        const licenciaNum = licenciaNumInput.value.trim();
        const categoriaLicencia = categoriaLicenciaInput.value;
        const vencimientoLicencia = vencimientoLicenciaInput.value;
        const vehiculoAsignado = vehiculoAsignadoInput.value;
        const disponibilidad = disponibilidadInput.value;
        const direccion = direccionInput.value.trim();

        if (!nombre || !dni || !telefono || !licenciaNum || !vencimientoLicencia) {
            formMessage.textContent = "Completa todos los campos obligatorios (*).";
            return;
        }

        const existingId = driverIdInput.value;

        if (existingId) {
            const idx = drivers.findIndex(d => d.id === existingId);
            if (idx !== -1) {
                drivers[idx] = {
                    ...drivers[idx],
                    nombre,
                    dni,
                    telefono,
                    licenciaNum,
                    categoriaLicencia,
                    vencimientoLicencia,
                    vehiculoAsignado,
                    disponibilidad,
                    direccion
                };
            }
        } else {
            const newId = "CND-" + Math.floor(100 + Math.random() * 900);
            drivers.unshift({
                id: newId,
                nombre,
                dni,
                telefono,
                licenciaNum,
                categoriaLicencia,
                vencimientoLicencia,
                vehiculoAsignado,
                disponibilidad,
                direccion,
                historial: [
                    {
                        codigo: "REG-" + Math.floor(100 + Math.random() * 900),
                        tipo: "Alta de Conductor",
                        ruta: "Base Arequipa",
                        fecha: new Date().toISOString().split("T")[0],
                        detalle: `Licencia ${categoriaLicencia} (${licenciaNum}) validada`,
                        estado: "Completado"
                    }
                ]
            });
        }

        saveToStorage();
        updateSummary();
        renderTable(searchInput.value);
        closeDriverModal();
    });

    // Acciones en tabla
    recordsList.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;

        const id = btn.dataset.id;
        const action = btn.dataset.action;
        const driver = drivers.find(d => d.id === id);
        if (!driver) return;

        if (action === "edit") {
            driverIdInput.value = driver.id;
            nombreInput.value = driver.nombre;
            dniInput.value = driver.dni;
            telefonoInput.value = driver.telefono;
            licenciaNumInput.value = driver.licenciaNum;
            categoriaLicenciaInput.value = driver.categoriaLicencia;
            vencimientoLicenciaInput.value = driver.vencimientoLicencia;
            vehiculoAsignadoInput.value = driver.vehiculoAsignado || "Sin asignar";
            disponibilidadInput.value = driver.disponibilidad;
            direccionInput.value = driver.direccion || "";
            formMessage.textContent = "";
            modalTitle.textContent = `Editar conductor ${driver.id}`;
            modalDriver.classList.add("active");
        }

        if (action === "delete") {
            if (confirm(`¿Seguro que deseas eliminar al conductor ${driver.nombre}?`)) {
                drivers = drivers.filter(d => d.id !== id);
                saveToStorage();
                updateSummary();
                renderTable(searchInput.value);
            }
        }

        if (action === "history") {
            openHistoryModal(driver);
        }
    });

    // Abrir modal historial de viajes y entregas
    function openHistoryModal(driver) {
        historyModalTitle.textContent = `Historial · ${driver.nombre}`;
        historyDriverInfo.innerHTML = `
            <div>
                <strong>DNI:</strong> ${driver.dni} · <strong>Licencia:</strong> ${driver.categoriaLicencia} (${driver.licenciaNum})
            </div>
            <div>
                <strong>Vehículo:</strong> ${driver.vehiculoAsignado}
            </div>
        `;

        const items = driver.historial || [];
        historyList.innerHTML = "";

        if (items.length === 0) {
            historyList.innerHTML = `<p style="color:#6b7280; padding:12px 0;">Aún no hay viajes ni entregas registradas para este conductor.</p>`;
        } else {
            items.forEach(h => {
                const div = document.createElement("div");
                div.className = "history-item";
                const badgeClass = h.estado === "Completado" ? "status-client" : "status-transit";
                div.innerHTML = `
                    <div>
                        <strong>${h.codigo} · ${h.tipo} (${h.ruta})</strong>
                        <small>Fecha: ${h.fecha} — ${h.detalle}</small>
                    </div>
                    <span class="status-client ${badgeClass}">${h.estado}</span>
                `;
                historyList.appendChild(div);
            });
        }

        modalHistory.classList.add("active");
    }

    function closeHistoryModal() {
        modalHistory.classList.remove("active");
    }

    btnCloseHistory.addEventListener("click", closeHistoryModal);
    btnCloseHistoryOk.addEventListener("click", closeHistoryModal);

    // Búsqueda en tiempo real
    searchInput.addEventListener("input", (e) => {
        renderTable(e.target.value);
    });

    // Sidebar móvil
    const menuToggle = document.querySelector("[data-menu-toggle]");
    const sidebar = document.getElementById("sidebar");
    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => sidebar.classList.toggle("active"));
    }

    // Inicializar
    updateSummary();
    renderTable();
});