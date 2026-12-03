// ========================================
// CLASE DE DOMINIO Y MATRIZ DE TARIFAS
// ========================================

// Matriz bidimensional: [Destino, TarifaBase, RecargoPorKg]
const MATRIZ_TARIFAS = [
    ["Lima", 15, 2.5],
    ["Cusco", 12, 2.5],
    ["Puno", 10, 2.5],
    ["Tacna", 12, 2.5],
    ["Moquegua", 8, 2.5],
    ["Juliaca", 10, 2.5],
    ["Ilo", 9, 2.5]
];

class Pedido {
    constructor(codigo, remitente, destinatario, origen, destino, peso, precio, estado) {
        this.codigo = codigo;
        this.remitente = remitente;
        this.destinatario = destinatario;
        this.origen = origen;
        this.destino = destino;
        this.peso = Number(peso);
        this.precio = Number(precio);
        this.estado = estado;
    }

    static obtenerTarifaFila(ciudad) {
        for (let i = 0; i < MATRIZ_TARIFAS.length; i++) {
            if (MATRIZ_TARIFAS[i][0] === ciudad) {
                return MATRIZ_TARIFAS[i];
            }
        }
        return null;
    }

    static calcularPrecio(kg, ciudad) {
        const fila = Pedido.obtenerTarifaFila(ciudad);
        const pesoNum = Number(kg);
        if (!fila || !Number.isFinite(pesoNum) || pesoNum <= 0) {
            return 0;
        }
        const total = fila[1] + (pesoNum * fila[2]);
        return Number(total.toFixed(2));
    }

    toMatriz() {
        return [
            this.codigo,
            this.remitente,
            this.destinatario,
            this.origen,
            this.destino,
            this.peso,
            this.precio,
            this.estado
        ];
    }
}

// ========================================
// ESTADO Y ELEMENTOS DEL DOM
// ========================================

const STORAGE_KEY = "transaqp_pedidos_matriz";

const datosIniciales = [
    ["ENV001", "Juan Pérez", "María López", "Arequipa", "Lima", 5, 27.5, "En tránsito"],
    ["ENV002", "Carlos Torres", "Ana Flores", "Arequipa", "Cusco", 3, 19.5, "Pendiente"],
    ["ENV003", "Pedro Ramos", "Luis Díaz", "Arequipa", "Puno", 10, 35.0, "Entregado"],
    ["ENV004", "Lucía Vargas", "José Castro", "Arequipa", "Tacna", 2, 17.0, "Pendiente"]
];

function cargarPedidos() {
    try {
        const guardado = JSON.parse(localStorage.getItem(STORAGE_KEY));
        const base = Array.isArray(guardado) && guardado.length ? guardado : datosIniciales;
        return base.map(fila => new Pedido(...fila));
    } catch {
        return datosIniciales.map(fila => new Pedido(...fila));
    }
}

let pedidos = cargarPedidos();
let modoEdicion = false;
let ordenAscendente = true;

const modal = document.getElementById("modal-order");
const formulario = document.getElementById("order-form");
const tabla = document.getElementById("records-list");
const buscar = document.getElementById("search-order");

const campoId = document.getElementById("order-id");
const remitente = document.getElementById("remitente");
const destinatario = document.getElementById("destinatario");
const origen = document.getElementById("origen");
const destino = document.getElementById("destino");
const peso = document.getElementById("peso");
const estado = document.getElementById("estado");

const precioCalculado = document.getElementById("calculated-price");
const detallePrecio = document.getElementById("price-detail");
const mensajeForm = document.getElementById("form-message");

function guardarEnStorage() {
    const matriz = pedidos.map(p => p.toMatriz());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(matriz));
}

function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, car => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[car]);
}

// ========================================
// CÁLCULO DE PRECIO
// ========================================

function actualizarPrecio() {
    const ciudad = destino.value;
    const kg = peso.value;
    const fila = Pedido.obtenerTarifaFila(ciudad);
    const precio = Pedido.calcularPrecio(kg, ciudad);

    precioCalculado.textContent = "S/ " + precio.toFixed(2);

    if (fila) {
        detallePrecio.textContent =
            `Tarifa base: S/ ${Number(fila[1]).toFixed(2)} + S/ ${Number(fila[2]).toFixed(2)} por kg.`;
    } else {
        detallePrecio.textContent = "Selecciona un destino válido.";
    }
}

peso.addEventListener("input", actualizarPrecio);
destino.addEventListener("change", actualizarPrecio);
origen.addEventListener("change", () => {
    if (origen.value && origen.value === destino.value) {
        mensajeForm.textContent = "El origen y destino no pueden ser iguales.";
    } else {
        mensajeForm.textContent = "";
    }
});

// ========================================
// GENERAR CÓDIGO, MOSTRAR Y ORDENAR
// ========================================

function generarCodigo() {
    let numero = 1;
    let codigo;
    do {
        codigo = "ENV" + String(numero).padStart(3, "0");
        numero++;
    } while (pedidos.some(p => p.codigo === codigo));
    return codigo;
}

function mostrarPedidos(lista = pedidos) {
    tabla.innerHTML = "";
    document.getElementById("count-page").textContent = lista.length;

    if (lista.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="8" class="empty-message">
                    No se encontraron pedidos registrados.
                </td>
            </tr>
        `;
        return;
    }

    lista.forEach(pedido => {
        const fila = document.createElement("tr");

        let claseEstado = "status-pending";
        if (pedido.estado === "Entregado") claseEstado = "status-client";
        else if (pedido.estado === "En tránsito") claseEstado = "status-transit";

        fila.innerHTML = `
            <td><strong>${escaparHTML(pedido.codigo)}</strong></td>
            <td>${escaparHTML(pedido.remitente)}</td>
            <td>${escaparHTML(pedido.destinatario)}</td>
            <td>${escaparHTML(pedido.destino)}</td>
            <td>${pedido.peso.toFixed(1)} kg</td>
            <td>S/ ${pedido.precio.toFixed(2)}</td>
            <td><span class="${claseEstado}">${escaparHTML(pedido.estado)}</span></td>
            <td>
                <div class="action-buttons">
                    <button type="button" class="btn-edit" data-action="edit" data-id="${escaparHTML(pedido.codigo)}">
                        Editar
                    </button>
                    <button type="button" class="btn-delete" data-action="delete" data-id="${escaparHTML(pedido.codigo)}">
                        Eliminar
                    </button>
                </div>
            </td>
        `;
        tabla.appendChild(fila);
    });
}

function ordenarPedidos(campo = "codigo") {
    ordenAscendente = !ordenAscendente;
    const factor = ordenAscendente ? 1 : -1;

    pedidos.sort((a, b) => {
        if (campo === "peso" || campo === "precio") {
            return (a[campo] - b[campo]) * factor;
        }
        return String(a[campo]).localeCompare(String(b[campo]), "es") * factor;
    });

    guardarEnStorage();
    mostrarPedidos();
}

window.ordenarPedidos = ordenarPedidos;

function actualizarResumen() {
    const total = pedidos.length;
    const pendientes = pedidos.filter(p => p.estado === "Pendiente").length;
    const ingresos = pedidos.reduce((suma, p) => suma + p.precio, 0);

    document.getElementById("total-orders").textContent = total;
    document.getElementById("pending-orders").textContent = pendientes;
    document.getElementById("total-income").textContent = "S/ " + ingresos.toFixed(2);
    document.getElementById("count-page").textContent = total;
}

// ========================================
// MODAL
// ========================================

function abrirModal() {
    formulario.reset();
    campoId.value = "";
    modoEdicion = false;
    document.getElementById("modal-title").textContent = "Nuevo envío";
    document.getElementById("btn-save").textContent = "Guardar pedido ＋";
    mensajeForm.textContent = "";
    actualizarPrecio();
    modal.classList.add("active");
}

function cerrarModal() {
    modal.classList.remove("active");
    formulario.reset();
    mensajeForm.textContent = "";
    actualizarPrecio();
}

document.getElementById("btn-new-order")?.addEventListener("click", abrirModal);
document.getElementById("btn-close-modal")?.addEventListener("click", cerrarModal);
document.getElementById("btn-cancel")?.addEventListener("click", cerrarModal);

modal?.addEventListener("click", e => {
    if (e.target === modal) cerrarModal();
});

document.addEventListener("keydown", e => {
    if (e.key === "Escape" && modal?.classList.contains("active")) {
        cerrarModal();
    }
});

// ========================================
// CRUD: INSERTAR, EDITAR, ELIMINAR
// ========================================

formulario?.addEventListener("submit", e => {
    e.preventDefault();

    const nombreRemitente = remitente.value.trim();
    const nombreDestinatario = destinatario.value.trim();
    const ciudadOrigen = origen.value;
    const ciudadDestino = destino.value;
    const kg = Number(peso.value);
    const estadoPedido = estado.value;

    if (
        !nombreRemitente ||
        !nombreDestinatario ||
        !ciudadOrigen ||
        !ciudadDestino ||
        !Number.isFinite(kg) ||
        kg <= 0
    ) {
        mensajeForm.textContent = "Completa todos los campos correctamente.";
        return;
    }

    if (ciudadOrigen === ciudadDestino) {
        mensajeForm.textContent = "El origen y destino no pueden ser iguales.";
        return;
    }

    const precio = Pedido.calcularPrecio(kg, ciudadDestino);
    if (precio <= 0) {
        mensajeForm.textContent = "No se pudo calcular el precio del envío.";
        return;
    }

    if (modoEdicion) {
        const indice = pedidos.findIndex(p => p.codigo === campoId.value);
        if (indice !== -1) {
            pedidos[indice] = new Pedido(
                campoId.value,
                nombreRemitente,
                nombreDestinatario,
                ciudadOrigen,
                ciudadDestino,
                kg,
                precio,
                estadoPedido
            );
        }
    } else {
        const nuevoPedido = new Pedido(
            generarCodigo(),
            nombreRemitente,
            nombreDestinatario,
            ciudadOrigen,
            ciudadDestino,
            kg,
            precio,
            estadoPedido
        );
        pedidos.push(nuevoPedido);
    }

    guardarEnStorage();
    mostrarPedidos();
    actualizarResumen();
    cerrarModal();
});

function editarPedido(codigo) {
    const pedido = pedidos.find(p => p.codigo === codigo);
    if (!pedido) return;

    modoEdicion = true;
    campoId.value = pedido.codigo;
    remitente.value = pedido.remitente;
    destinatario.value = pedido.destinatario;
    origen.value = pedido.origen;
    destino.value = pedido.destino;
    peso.value = pedido.peso;
    estado.value = pedido.estado;

    document.getElementById("modal-title").textContent = "Editar pedido " + pedido.codigo;
    document.getElementById("btn-save").textContent = "Actualizar pedido";
    mensajeForm.textContent = "";

    actualizarPrecio();
    modal.classList.add("active");
}

function eliminarPedido(codigo) {
    if (!confirm("¿Estás seguro de eliminar el pedido " + codigo + "?")) return;

    const indice = pedidos.findIndex(p => p.codigo === codigo);
    if (indice !== -1) {
        pedidos.splice(indice, 1);
        guardarEnStorage();
        mostrarPedidos();
        actualizarResumen();
    }
}

// Delegación de eventos para botones de la tabla
tabla?.addEventListener("click", e => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const accion = btn.dataset.action;
    const codigo = btn.dataset.id;
    if (accion === "edit") editarPedido(codigo);
    if (accion === "delete") eliminarPedido(codigo);
});

// ========================================
// BUSCADOR
// ========================================

buscar?.addEventListener("input", () => {
    const texto = buscar.value.toLowerCase().trim();
    const resultados = pedidos.filter(p =>
        p.codigo.toLowerCase().includes(texto) ||
        p.remitente.toLowerCase().includes(texto) ||
        p.destinatario.toLowerCase().includes(texto) ||
        p.destino.toLowerCase().includes(texto) ||
        p.estado.toLowerCase().includes(texto)
    );
    mostrarPedidos(resultados);
});

// ========================================
// INICIALIZACIÓN
// ========================================

mostrarPedidos();
actualizarResumen();