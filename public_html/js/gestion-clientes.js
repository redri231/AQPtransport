
"use strict";

// ==========================================
// 1. ARRAY DE CLIENTES SIMULADOS
// ==========================================

let clientes = [
    {
        id: 1,
        nombre: "Juan Pérez López",
        dni: "72456321",
        correo: "juan@gmail.com",
        telefono: "987654321",
        estado: "Activo"
    },
    {
        id: 2,
        nombre: "María Fernández Torres",
        dni: "71563248",
        correo: "maria@gmail.com",
        telefono: "956789123",
        estado: "Activo"
    },
    {
        id: 3,
        nombre: "Carlos Ramírez Díaz",
        dni: "70321456",
        correo: "carlos@gmail.com",
        telefono: "945678123",
        estado: "Inactivo"
    },
    {
        id: 4,
        nombre: "Ana Torres Mendoza",
        dni: "74859632",
        correo: "ana@gmail.com",
        telefono: "934567812",
        estado: "Activo"
    },
    {
        id: 5,
        nombre: "Pedro García Flores",
        dni: "71234589",
        correo: "pedro@gmail.com",
        telefono: "923456781",
        estado: "Activo"
    }
];


// ==========================================
// 2. ELEMENTOS DEL DOM
// ==========================================

const tabla = document.getElementById("records-list");
const contador = document.getElementById("count-page");

const modal = document.getElementById("modal-client");
const formulario = document.getElementById("client-form");

const tituloModal = document.getElementById("modal-title");
const mensaje = document.getElementById("form-message");

const buscador = document.getElementById("search-client");


// ==========================================
// 3. MOSTRAR CLIENTES
// ==========================================

function mostrarClientes(lista = clientes) {

    tabla.innerHTML = "";

    contador.textContent = clientes.length;

    if (lista.length === 0) {

        tabla.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No se encontraron clientes registrados.
                </td>
            </tr>
        `;

        return;
    }

    lista.forEach(cliente => {

        const fila = document.createElement("tr");

        // Datos del cliente
        const datos = [
            cliente.id,
            cliente.nombre,
            cliente.dni,
            cliente.correo,
            cliente.telefono
        ];

        datos.forEach(dato => {

            const td = document.createElement("td");
            td.textContent = dato;

            fila.appendChild(td);

        });


        // Estado
        const estadoTd = document.createElement("td");

        const estado = document.createElement("span");

        estado.className = cliente.estado === "Activo"
            ? "status-client"
            : "status-client status-inactive";

        estado.textContent = cliente.estado;

        estadoTd.appendChild(estado);
        fila.appendChild(estadoTd);


        // Acciones
        const accionesTd = document.createElement("td");

        const botones = document.createElement("div");
        botones.className = "action-buttons";


        // Botón editar
        const btnEditar = document.createElement("button");

        btnEditar.className = "btn-edit";
        btnEditar.textContent = "Editar";

        btnEditar.addEventListener("click", () => {
            editarCliente(cliente.id);
        });


        // Botón eliminar
        const btnEliminar = document.createElement("button");

        btnEliminar.className = "btn-delete";
        btnEliminar.textContent = "Eliminar";

        btnEliminar.addEventListener("click", () => {
            eliminarCliente(cliente.id);
        });


        botones.appendChild(btnEditar);
        botones.appendChild(btnEliminar);

        accionesTd.appendChild(botones);
        fila.appendChild(accionesTd);


        tabla.appendChild(fila);

    });

}


// ==========================================
// 4. ABRIR MODAL PARA NUEVO CLIENTE
// ==========================================

document.getElementById("btn-new-client").addEventListener("click", () => {

    formulario.reset();

    document.getElementById("client-id").value = "";

    tituloModal.textContent = "Nuevo cliente";

    document.getElementById("btn-save").textContent = "Guardar cliente ＋";

    mensaje.textContent = "";

    modal.classList.add("active");

});


// ==========================================
// 5. CERRAR MODAL
// ==========================================

function cerrarModal() {

    modal.classList.remove("active");

    formulario.reset();

    mensaje.textContent = "";

}

document.getElementById("btn-close-modal").addEventListener("click", cerrarModal);

document.getElementById("btn-cancel").addEventListener("click", cerrarModal);


// Cerrar al hacer clic fuera del modal
modal.addEventListener("click", (e) => {

    if (e.target === modal) {
        cerrarModal();
    }

});


// ==========================================
// 6. GUARDAR O ACTUALIZAR CLIENTE
// ==========================================

formulario.addEventListener("submit", (e) => {

    e.preventDefault();

    const id = document.getElementById("client-id").value;

    const nombre = document.getElementById("nombre").value.trim();

    const dni = document.getElementById("dni").value.trim();

    const correo = document.getElementById("correo").value.trim();

    const telefono = document.getElementById("telefono").value.trim();

    const estado = document.getElementById("estado").value;


    // Validaciones
    if (!nombre || !dni || !correo || !telefono) {

        mensaje.textContent = "Todos los campos son obligatorios.";

        return;
    }

    if (!/^\d{8}$/.test(dni)) {

        mensaje.textContent = "El DNI debe contener exactamente 8 dígitos.";

        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {

        mensaje.textContent = "Ingrese un correo electrónico válido.";

        return;
    }


    // Validar DNI duplicado
    const dniExiste = clientes.some(cliente =>
        cliente.dni === dni && cliente.id !== Number(id)
    );

    if (dniExiste) {

        mensaje.textContent = "Ya existe un cliente registrado con este DNI.";

        return;
    }


    // Objeto del cliente
    const datosCliente = {
        nombre,
        dni,
        correo,
        telefono,
        estado
    };


    if (id) {

        // ACTUALIZAR
        const indice = clientes.findIndex(cliente =>
            cliente.id === Number(id)
        );

        if (indice !== -1) {

            clientes[indice] = {
                id: Number(id),
                ...datosCliente
            };

            alert("Cliente actualizado correctamente.");

        }

    } else {

        // REGISTRAR
        const nuevoCliente = {
            id: clientes.length
                ? Math.max(...clientes.map(c => c.id)) + 1
                : 1,

            ...datosCliente
        };

        clientes.push(nuevoCliente);

        alert("Cliente registrado correctamente.");

    }


    // Actualizar tabla
    aplicarBusqueda();

    cerrarModal();

});


// ==========================================
// 7. EDITAR CLIENTE
// ==========================================

function editarCliente(id) {

    const cliente = clientes.find(c => c.id === id);

    if (!cliente) return;


    // Cargar información en el formulario
    document.getElementById("client-id").value = cliente.id;

    document.getElementById("nombre").value = cliente.nombre;

    document.getElementById("dni").value = cliente.dni;

    document.getElementById("correo").value = cliente.correo;

    document.getElementById("telefono").value = cliente.telefono;

    document.getElementById("estado").value = cliente.estado;


    tituloModal.textContent = "Editar cliente";

    document.getElementById("btn-save").textContent = "Actualizar cliente";

    mensaje.textContent = "";

    modal.classList.add("active");

}


// ==========================================
// 8. ELIMINAR CLIENTE
// ==========================================

function eliminarCliente(id) {

    const confirmar = confirm(
        "¿Está seguro de eliminar este cliente?"
    );

    if (!confirmar) return;


    clientes = clientes.filter(cliente => cliente.id !== id);


    // Actualizar tabla
    aplicarBusqueda();

    alert("Cliente eliminado correctamente.");

}


// ==========================================
// 9. BUSCADOR POR NOMBRE
// ==========================================

function aplicarBusqueda() {

    const texto = buscador.value.toLowerCase().trim();

    const resultados = clientes.filter(cliente =>

        cliente.nombre.toLowerCase().includes(texto)

    );

    mostrarClientes(resultados);

}


// Buscar mientras se escribe
buscador.addEventListener("input", aplicarBusqueda);


// ==========================================
// 10. INICIALIZAR MÓDULO
// ==========================================

mostrarClientes();
