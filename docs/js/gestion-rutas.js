document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "transaqp_rutas_viajes";

    // Coordenadas geográficas reales (Perú) para trazado en mapa y cálculo de distancias
    const LOCATIONS = {
        "Arequipa": { lat: -16.4090, lng: -71.5375 },
        "Camaná": { lat: -16.6238, lng: -72.7106 },
        "Mollendo": { lat: -17.0231, lng: -72.0147 },
        "Lima": { lat: -12.0464, lng: -77.0428 },
        "Cusco": { lat: -13.5320, lng: -71.9675 },
        "Puno": { lat: -15.8402, lng: -70.0219 },
        "Tacna": { lat: -18.0146, lng: -70.2536 },
        "Moquegua": { lat: -17.1933, lng: -70.9356 },
        "Juliaca": { lat: -15.4997, lng: -70.1297 },
        "Ilo": { lat: -17.6394, lng: -71.3375 },
        // Paradas intermedias
        "Yura": { lat: -16.2528, lng: -71.6797 },
        "Imata": { lat: -15.8394, lng: -71.0886 },
        "Sicuani": { lat: -14.2694, lng: -71.2261 },
        "La Joya": { lat: -16.5881, lng: -71.8153 },
        "El Pedregal (Majes)": { lat: -16.3264, lng: -72.1897 },
        "Atico": { lat: -16.2244, lng: -73.6119 },
        "Chala": { lat: -15.8586, lng: -74.2483 },
        "Nazca": { lat: -14.8310, lng: -74.9389 },
        "Ica": { lat: -14.0678, lng: -75.7286 }
    };

    // Referencias del DOM
    const recordsList = document.getElementById("records-list");
    const searchInput = document.getElementById("search-route");
    const btnNewRoute = document.getElementById("btn-new-route");

    // Resumen KPIs
    const countPage = document.getElementById("count-page");
    const totalRoutesEl = document.getElementById("total-routes");
    const activeTripsEl = document.getElementById("active-trips");
    const scheduledTripsEl = document.getElementById("scheduled-trips");

    // Modal Formulario
    const modalRoute = document.getElementById("modal-route");
    const modalTitle = document.getElementById("modal-title");
    const btnCloseModal = document.getElementById("btn-close-modal");
    const btnCancel = document.getElementById("btn-cancel");
    const routeForm = document.getElementById("route-form");
    const formMessage = document.getElementById("form-message");

    // Campos Formulario
    const routeIdInput = document.getElementById("route-id");
    const origenInput = document.getElementById("origen");
    const destinoInput = document.getElementById("destino");
    const conductorInput = document.getElementById("conductor");
    const vehiculoInput = document.getElementById("vehiculo");
    const fechaSalidaInput = document.getElementById("fecha-salida");
    const estadoInput = document.getElementById("estado");

    // Paradas
    const stopSelect = document.getElementById("stop-select");
    const btnAddStop = document.getElementById("btn-add-stop");
    const stopsListEl = document.getElementById("stops-list");
    const routeDistanceEl = document.getElementById("route-distance");
    const routeDurationEl = document.getElementById("route-duration");

    // Modal Mapa
    const modalMap = document.getElementById("modal-map");
    const btnCloseMap = document.getElementById("btn-close-map");
    const mapModalTitle = document.getElementById("map-modal-title");
    const mapRouteDetails = document.getElementById("map-route-details");
    const mapStopsDetails = document.getElementById("map-stops-details");

    let currentStops = [];
    let mapInstance = null;
    let mapLayerGroup = null;

    // Datos iniciales de ejemplo si localStorage está vacío
    const initialRoutes = [
        {
            id: "RUT-1001",
            origen: "Arequipa",
            destino: "Lima",
            paradas: ["Camaná", "Nazca", "Ica"],
            conductor: "Carlos Mendoza (Lic. A-IIIc)",
            vehiculo: "V1A-901 · Bus Interprovincial",
            fechaSalida: "2026-12-03T20:30",
            estado: "En curso"
        },
        {
            id: "RUT-1002",
            origen: "Arequipa",
            destino: "Cusco",
            paradas: ["Yura", "Imata", "Sicuani"],
            conductor: "Luis Quispe (Lic. A-IIIc)",
            vehiculo: "V2B-452 · Bus Panorámico",
            fechaSalida: "2026-12-04T08:00",
            estado: "Programado"
        },
        {
            id: "RUT-1003",
            origen: "Arequipa",
            destino: "Tacna",
            paradas: ["La Joya", "Moquegua"],
            conductor: "Jorge Mamani (Lic. A-IIIb)",
            vehiculo: "V3C-788 · Camión Furgón 10T",
            fechaSalida: "2026-12-02T14:00",
            estado: "Finalizado"
        }
    ];

    let routes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || initialRoutes;

    function saveToStorage() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(routes));
    }

    // Cálculo de distancia Haversine + factor carretera (x1.28 aprox en sierra/costa peruana)
    function calculateRouteMetrics(origen, destino, paradas) {
        if (!origen || !destino || !LOCATIONS[origen] || !LOCATIONS[destino]) {
            return { km: 0, hours: 0 };
        }

        const waypoints = [origen, ...paradas, destino]
            .map(name => LOCATIONS[name])
            .filter(Boolean);

        let totalKm = 0;
        for (let i = 0; i < waypoints.length - 1; i++) {
            totalKm += getHaversineKm(waypoints[i], waypoints[i + 1]);
        }

        const roadKm = Math.round(totalKm * 1.28);
        const estimatedHours = (roadKm / 62).toFixed(1); // Velocidad promedio 62 km/h

        return { km: roadKm, hours: estimatedHours };
    }

    function getHaversineKm(coord1, coord2) {
        const R = 6371;
        const dLat = (coord2.lat - coord1.lat) * Math.PI / 180;
        const dLon = (coord2.lng - coord1.lng) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(coord1.lat * Math.PI / 180) * Math.cos(coord2.lat * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    function updateMetricsPreview() {
        const { km, hours } = calculateRouteMetrics(
            origenInput.value,
            destinoInput.value,
            currentStops
        );

        routeDistanceEl.textContent = km > 0 ? `${km} km` : "0 km";
        routeDurationEl.textContent = km > 0 ? `${hours} hrs aprox.` : "-- hrs";
    }

    // Renderizar etiquetas de paradas en el modal
    function renderStopsTags() {
        stopsListEl.innerHTML = "";
        currentStops.forEach((stop, index) => {
            const tag = document.createElement("span");
            tag.className = "stop-tag";
            tag.innerHTML = `
                ${index + 1}. ${stop}
                <button type="button" data-index="${index}" title="Quitar parada">&times;</button>
            `;
            stopsListEl.appendChild(tag);
        });
        updateMetricsPreview();
    }

    btnAddStop.addEventListener("click", () => {
        const val = stopSelect.value;
        if (!val) return;
        if (val === origenInput.value || val === destinoInput.value) {
            formMessage.textContent = "La parada no puede ser igual al origen o destino.";
            return;
        }
        if (currentStops.includes(val)) {
            formMessage.textContent = "Esa parada ya fue agregada a la ruta.";
            return;
        }
        formMessage.textContent = "";
        currentStops.push(val);
        stopSelect.value = "";
        renderStopsTags();
    });

    stopsListEl.addEventListener("click", (e) => {
        if (e.target.tagName === "BUTTON") {
            const idx = Number(e.target.dataset.index);
            currentStops.splice(idx, 1);
            renderStopsTags();
        }
    });

    origenInput.addEventListener("change", updateMetricsPreview);
    destinoInput.addEventListener("change", updateMetricsPreview);

    // Clase CSS según estado del viaje
    function getStatusBadgeClass(estado) {
        switch (estado) {
            case "Finalizado": return "status-client";
            case "En curso": return "status-transit";
            case "Programado": return "status-pending";
            case "Cancelado": return "status-inactive";
            default: return "status-pending";
        }
    }

    function formatDateTime(dtStr) {
        if (!dtStr) return "-";
        const date = new Date(dtStr);
        return date.toLocaleString("es-PE", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    // Actualizar contadores superiores
    function updateSummary() {
        const total = routes.length;
        const active = routes.filter(r => r.estado === "En curso").length;
        const scheduled = routes.filter(r => r.estado === "Programado").length;

        countPage.textContent = total;
        totalRoutesEl.textContent = total;
        activeTripsEl.textContent = active;
        scheduledTripsEl.textContent = scheduled;
    }

    // Renderizar tabla principal
    function renderTable(filterText = "") {
        const query = filterText.toLowerCase().trim();
        const filtered = routes.filter(r =>
            r.id.toLowerCase().includes(query) ||
            r.origen.toLowerCase().includes(query) ||
            r.destino.toLowerCase().includes(query) ||
            r.conductor.toLowerCase().includes(query) ||
            r.vehiculo.toLowerCase().includes(query)
        );

        recordsList.innerHTML = "";

        if (filtered.length === 0) {
            recordsList.innerHTML = `
                <tr>
                    <td colspan="8" class="empty-message">
                        No se encontraron rutas o viajes registrados.
                    </td>
                </tr>
            `;
            return;
        }

        filtered.forEach(route => {
            const stopsText = route.paradas && route.paradas.length > 0
                ? `${route.paradas.length} parada(s): ${route.paradas.join(", ")}`
                : "Directo (sin paradas)";

            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td><strong>${route.id}</strong></td>
                <td>${route.origen} → <strong>${route.destino}</strong></td>
                <td><span class="stops-badge">${stopsText}</span></td>
                <td>${route.conductor}</td>
                <td>${route.vehiculo}</td>
                <td>${formatDateTime(route.fechaSalida)}</td>
                <td>
                    <span class="status-client ${getStatusBadgeClass(route.estado)}">
                        ${route.estado}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-map" data-action="map" data-id="${route.id}">🗺️ Mapa</button>
                        <button class="btn-edit" data-action="edit" data-id="${route.id}">Editar</button>
                        <button class="btn-delete" data-action="delete" data-id="${route.id}">Eliminar</button>
                    </div>
                </td>
            `;
            recordsList.appendChild(tr);
        });
    }

    // Abrir modal para crear
    btnNewRoute.addEventListener("click", () => {
        routeForm.reset();
        routeIdInput.value = "";
        currentStops = [];
        renderStopsTags();
        formMessage.textContent = "";
        modalTitle.textContent = "Nueva ruta y viaje";
        modalRoute.classList.add("active");
    });

    function closeRouteModal() {
        modalRoute.classList.remove("active");
    }

    btnCloseModal.addEventListener("click", closeRouteModal);
    btnCancel.addEventListener("click", closeRouteModal);

    // Guardar ruta (Crear / Editar)
    routeForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const origen = origenInput.value;
        const destino = destinoInput.value;
        const conductor = conductorInput.value;
        const vehiculo = vehiculoInput.value;
        const fechaSalida = fechaSalidaInput.value;
        const estado = estadoInput.value;

        if (!origen || !destino || !conductor || !vehiculo || !fechaSalida) {
            formMessage.textContent = "Por favor, completa todos los campos obligatorios (*).";
            return;
        }

        if (origen === destino) {
            formMessage.textContent = "La ciudad de origen y destino deben ser diferentes.";
            return;
        }

        const existingId = routeIdInput.value;

        if (existingId) {
            const index = routes.findIndex(r => r.id === existingId);
            if (index !== -1) {
                routes[index] = {
                    ...routes[index],
                    origen,
                    destino,
                    paradas: [...currentStops],
                    conductor,
                    vehiculo,
                    fechaSalida,
                    estado
                };
            }
        } else {
            const newId = "RUT-" + Math.floor(1000 + Math.random() * 9000);
            routes.unshift({
                id: newId,
                origen,
                destino,
                paradas: [...currentStops],
                conductor,
                vehiculo,
                fechaSalida,
                estado
            });
        }

        saveToStorage();
        updateSummary();
        renderTable(searchInput.value);
        closeRouteModal();
    });

    // Acciones de tabla (Mapa, Editar, Eliminar)
    recordsList.addEventListener("click", (e) => {
        const btn = e.target.closest("button");
        if (!btn) return;

        const id = btn.dataset.id;
        const action = btn.dataset.action;
        const route = routes.find(r => r.id === id);
        if (!route) return;

        if (action === "edit") {
            routeIdInput.value = route.id;
            origenInput.value = route.origen;
            destinoInput.value = route.destino;
            conductorInput.value = route.conductor;
            vehiculoInput.value = route.vehiculo;
            fechaSalidaInput.value = route.fechaSalida;
            estadoInput.value = route.estado;
            currentStops = [...(route.paradas || [])];
            renderStopsTags();
            formMessage.textContent = "";
            modalTitle.textContent = `Editar ruta ${route.id}`;
            modalRoute.classList.add("active");
        }

        if (action === "delete") {
            if (confirm(`¿Seguro que deseas eliminar la ruta ${route.id} (${route.origen} → ${route.destino})?`)) {
                routes = routes.filter(r => r.id !== id);
                saveToStorage();
                updateSummary();
                renderTable(searchInput.value);
            }
        }

        if (action === "map") {
            openMapModal(route);
        }
    });

    // Visualización de ruta en mapa con Leaflet
    function openMapModal(route) {
        modalMap.classList.add("active");
        mapModalTitle.textContent = `${route.id}: ${route.origen} → ${route.destino}`;

        const metrics = calculateRouteMetrics(route.origen, route.destino, route.paradas || []);
        mapRouteDetails.innerHTML = `<strong>Conductor:</strong> ${route.conductor} | <strong>Distancia:</strong> ${metrics.km} km (${metrics.hours} hrs)`;
        mapStopsDetails.innerHTML = `<strong>Paradas:</strong> ${route.paradas && route.paradas.length ? route.paradas.join(" → ") : "Ruta directa"}`;

        setTimeout(() => {
            if (!mapInstance) {
                mapInstance = L.map("route-map").setView([-15.5, -73.0], 6);
                L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                    attribution: "&copy; OpenStreetMap contributors"
                }).addTo(mapInstance);
                mapLayerGroup = L.layerGroup().addTo(mapInstance);
            } else {
                mapInstance.invalidateSize();
                mapLayerGroup.clearLayers();
            }

            const pointNames = [route.origen, ...(route.paradas || []), route.destino];
            const latLngs = [];

            pointNames.forEach((name, idx) => {
                const coords = LOCATIONS[name];
                if (!coords) return;

                const latLng = [coords.lat, coords.lng];
                latLngs.push(latLng);

                let roleLabel = "Parada intermedia";
                if (idx === 0) roleLabel = "🚩 Origen";
                else if (idx === pointNames.length - 1) roleLabel = "🏁 Destino";

                L.marker(latLng)
                    .addTo(mapLayerGroup)
                    .bindPopup(`<b>${name}</b><br>${roleLabel}`)
                    .openPopup();
            });

            if (latLngs.length > 1) {
                const polyline = L.polyline(latLngs, {
                    color: "#d97706",
                    weight: 4,
                    opacity: 0.85,
                    dashArray: route.estado === "Programado" ? "8, 8" : null
                }).addTo(mapLayerGroup);

                mapInstance.fitBounds(polyline.getBounds(), { padding: [40, 40] });
            }
        }, 120);
    }

    btnCloseMap.addEventListener("click", () => {
        modalMap.classList.remove("active");
    });

    // Búsqueda en tiempo real
    searchInput.addEventListener("input", (e) => {
        renderTable(e.target.value);
    });

    // Toggle sidebar móvil (compatibilidad con plantilla)
    const menuToggle = document.querySelector("[data-menu-toggle]");
    const sidebar = document.getElementById("sidebar");
    if (menuToggle && sidebar) {
        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("active");
        });
    }

    // Inicializar vista
    updateSummary();
    renderTable();
});