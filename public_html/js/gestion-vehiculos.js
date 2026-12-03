
/* ==========================================
   INVENTARIO BIDIMENSIONAL DE VEHICULOS
========================================== */

// Cada fila representa un vehículo.
// [0] Código
// [1] Placa
// [2] Marca
// [3] Modelo
// [4] Tipo
// [5] Estado

let vehiculos = [

    ["VEH001", "ABC-123", "Toyota", "Hiace",
        "Pasajeros", "Disponible"],

    ["VEH002", "BCD-456", "Volvo", "FH",
        "Carga", "En servicio"],

    ["VEH003", "CDE-789", "Mercedes", "Sprinter",
        "Mixto", "Mantenimiento"],

    ["VEH004", "DEF-321", "Hyundai", "County",
        "Pasajeros", "Disponible"]

];

// Variable para controlar si estamos editando.

let modoEdicion = false;


// ==========================================
// OBTENER ELEMENTOS DEL HTML
// ==========================================

const modal = document.getElementById("modal-vehicle");

const formulario = document.getElementById("vehiculo-form");

const tabla = document.getElementById("records-list");

const buscar = document.getElementById("search-vehicle");

const campoId = document.getElementById("vehicle-id");

const placa = document.getElementById("placa");

const marca = document.getElementById("marca");

const modelo = document.getElementById("modelo");

const tipo = document.getElementById("tipo");

const estado = document.getElementById("estado");


// ==========================================
// GENERAR CODIGO AUTOMATICO
// ESTRUCTURA: WHILE
// ==========================================

function generarCodigo() {

    let numero = 1;

    let codigo;

    do {

        codigo = "VEH" + String(numero).padStart(3, "0");

        numero++;

    } while (vehiculos.some(v => v[0] === codigo));

    return codigo;
}


// ==========================================
// CLASIFICAR ESTADO
// ESTRUCTURA: SWITCH - CASE
// ==========================================

function clasificarEstado(estadoVehiculo) {

    switch (estadoVehiculo) {

        case "Disponible":
            return "status-available";

        case "En servicio":
            return "status-service";

        case "Mantenimiento":
            return "status-maintenance";

        default:
            return "";
    }

}


// ==========================================
// MOSTRAR VEHICULOS
// ESTRUCTURA: FOREACH
// ==========================================

function mostrarVehiculos(lista = vehiculos) {

    tabla.innerHTML = "";

    document.getElementById("count-page").textContent =
        lista.length;

    if (lista.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No se encontraron vehículos registrados.
                </td>
            </tr>
        `;

        return;

    } else {

        lista.forEach(vehiculo => {

            const fila = document.createElement("tr");

            // Llamamos al SWITCH - CASE.

            const clase = clasificarEstado(vehiculo[5]);

            fila.innerHTML = `
                <td><strong>${escaparHTML(vehiculo[0])}</strong></td>
                <td>${escaparHTML(vehiculo[1])}</td>
                <td>${escaparHTML(vehiculo[2])}</td>
                <td>${escaparHTML(vehiculo[3])}</td>
                <td>${escaparHTML(vehiculo[4])}</td>

                <td>
                    <span class="status ${clase}">
                        ${escaparHTML(vehiculo[5])}
                    </span>
                </td>

                <td>
                    <div class="action-buttons">

                        <button class="btn-edit"
                            onclick="editarVehiculo('${vehiculo[0]}')">
                            Editar
                        </button>

                        <button class="btn-delete"
                            onclick="eliminarVehiculo('${vehiculo[0]}')">
                            Eliminar
                        </button>

                    </div>
                </td>
            `;

            tabla.appendChild(fila);

        });

    }

}


// ==========================================
// ESCAPAR TEXTO HTML
// ==========================================

function escaparHTML(texto) {

    return String(texto).replace(/[&<>"']/g, caracter => ({

        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"

    })[caracter]);

}


// ==========================================
// ABRIR MODAL
// ==========================================

function abrirModal() {

    formulario.reset();

    campoId.value = "";

    modoEdicion = false;

    document.getElementById("modal-title").textContent =
        "Nuevo vehículo";

    document.getElementById("btn-save").textContent =
        "Guardar vehículo ＋";

    document.getElementById("form-message").textContent = "";

    modal.classList.add("active");

}


// ==========================================
// CERRAR MODAL
// ==========================================

function cerrarModal() {

    modal.classList.remove("active");

    formulario.reset();

}


document.getElementById("btn-new-vehicle")
    .addEventListener("click", abrirModal);


document.getElementById("btn-close-modal")
    .addEventListener("click", cerrarModal);


document.getElementById("btn-cancel")
    .addEventListener("click", cerrarModal);


modal.addEventListener("click", function(e) {

    if (e.target === modal) {

        cerrarModal();

    }

});


document.addEventListener("keydown", function(e) {

    if (e.key === "Escape") {

        cerrarModal();

    }

});


// ==========================================
// CRUD: REGISTRAR Y ACTUALIZAR
// ESTRUCTURA: IF - ELSE
// ==========================================

formulario.addEventListener("submit", function(e) {

    e.preventDefault();

    const nuevaPlaca = placa.value.trim().toUpperCase();

    const nuevaMarca = marca.value.trim();

    const nuevoModelo = modelo.value.trim();

    const nuevoTipo = tipo.value;

    const nuevoEstado = estado.value;

    const mensaje = document.getElementById("form-message");


    // VALIDAR CAMPOS

    if (
        !nuevaPlaca ||
        !nuevaMarca ||
        !nuevoModelo
    ) {

        mensaje.textContent =
            "Completa todos los campos correctamente.";

        return;

    }


    // VALIDAR PLACA REPETIDA

    const placaRepetida = vehiculos.some(v =>

        v[1] === nuevaPlaca && v[0] !== campoId.value

    );

    if (placaRepetida) {

        mensaje.textContent =
            "Esta placa ya se encuentra registrada.";

        return;

    }


    // SI ESTA EDITANDO

    if (modoEdicion) {

        const indice = vehiculos.findIndex(v =>
            v[0] === campoId.value
        );

        if (indice !== -1) {

            vehiculos[indice] = [

                campoId.value,
                nuevaPlaca,
                nuevaMarca,
                nuevoModelo,
                nuevoTipo,
                nuevoEstado

            ];

        }

        alert("Vehículo actualizado correctamente.");

    }

    // SI ES UN NUEVO REGISTRO

    else {

        const nuevoVehiculo = [

            generarCodigo(),
            nuevaPlaca,
            nuevaMarca,
            nuevoModelo,
            nuevoTipo,
            nuevoEstado

        ];

        vehiculos.push(nuevoVehiculo);

        alert("Vehículo registrado correctamente.");

    }


    mostrarVehiculos();

    cerrarModal();

});


// ==========================================
// CRUD: EDITAR VEHICULO
// ==========================================

function editarVehiculo(codigo) {

    const vehiculo = vehiculos.find(v =>
        v[0] === codigo
    );

    if (!vehiculo) {

        alert("Vehículo no encontrado.");

        return;

    }

    modoEdicion = true;

    campoId.value = vehiculo[0];

    placa.value = vehiculo[1];

    marca.value = vehiculo[2];

    modelo.value = vehiculo[3];

    tipo.value = vehiculo[4];

    estado.value = vehiculo[5];


    document.getElementById("modal-title").textContent =
        "Editar vehículo " + vehiculo[0];

    document.getElementById("btn-save").textContent =
        "Actualizar vehículo";

    document.getElementById("form-message").textContent = "";

    modal.classList.add("active");

}


// ==========================================
// CRUD: ELIMINAR VEHICULO
// METODO: CONFIRM
// ==========================================

function eliminarVehiculo(codigo) {

    const confirmar = confirm(
        "¿Deseas eliminar el vehículo " + codigo + "?"
    );

    if (!confirmar) {

        return;

    } else {

        const indice = vehiculos.findIndex(v =>
            v[0] === codigo
        );

        if (indice !== -1) {

            vehiculos.splice(indice, 1);

            mostrarVehiculos();

            alert("Vehículo eliminado correctamente.");

        }

    }

}


// ==========================================
// BUSCAR VEHICULOS
// ==========================================

buscar.addEventListener("input", function() {

    const texto = buscar.value.toLowerCase().trim();

    const resultados = vehiculos.filter(vehiculo => {

        return (

            vehiculo[0].toLowerCase().includes(texto) ||

            vehiculo[1].toLowerCase().includes(texto) ||

            vehiculo[2].toLowerCase().includes(texto) ||

            vehiculo[3].toLowerCase().includes(texto) ||

            vehiculo[4].toLowerCase().includes(texto) ||

            vehiculo[5].toLowerCase().includes(texto)

        );

    });

    mostrarVehiculos(resultados);

});


// ==========================================
// CONSULTAR VEHICULO
// METODO: PROMPT
// ==========================================

function consultarVehiculo() {

    const codigo = prompt(
        "Ingrese la placa o código del vehículo:"
    );

    if (codigo === null || codigo.trim() === "") {

        alert("No ingresaste ningún dato.");

        return;

    }

    const busqueda = codigo.trim().toUpperCase();

    const vehiculo = vehiculos.find(v =>

        v[0] === busqueda || v[1] === busqueda

    );

    if (vehiculo) {

        alert(

            "INFORMACIÓN DEL VEHÍCULO\n\n" +

            "Código: " + vehiculo[0] + "\n" +

            "Placa: " + vehiculo[1] + "\n" +

            "Marca: " + vehiculo[2] + "\n" +

            "Modelo: " + vehiculo[3] + "\n" +

            "Tipo: " + vehiculo[4] + "\n" +

            "Estado: " + vehiculo[5]

        );

    } else {

        alert("No se encontró el vehículo.");

    }

}


// ==========================================
// RECORRER INVENTARIO
// ESTRUCTURA: FOR
// ==========================================

function contarDisponibles() {

    let disponibles = 0;

    for (let i = 0; i < vehiculos.length; i++) {

        if (vehiculos[i][5] === "Disponible") {

            disponibles++;

        }

    }

    return disponibles;

}


// ==========================================
// INICIAR SISTEMA
// ==========================================

mostrarVehiculos();

console.log("Inventario de vehículos:", vehiculos);

console.log(
    "Vehículos disponibles:",
    contarDisponibles()
);
