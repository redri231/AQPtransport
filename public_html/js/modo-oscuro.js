document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "transaqp_tema_oscuro";
    const DARK_CLASS = "modo-oscuro";

    const styleTag = document.createElement("style");
    styleTag.id = "transaqp-estilos-modo-oscuro";
    styleTag.textContent = `
        body.${DARK_CLASS} {
            --beige: #181512;
            --panel: #221e1b;
            --dark: #f2ece1;
            --muted: #b5aba0;
            --line: #3d352e;
            --white: #221e1b;
            background: var(--beige);
            color: var(--dark);
        }

        /* Mantener sidebar y franja superior oscuros en modo oscuro */
        body.${DARK_CLASS} .top-strip,
        body.${DARK_CLASS} .sidebar {
            background: #14110f;
            color: #f7f1e8;
            border-color: var(--gold);
        }

        body.${DARK_CLASS} .side-label {
            color: #b5aba0;
        }

        body.${DARK_CLASS} .side-nav a {
            color: #ded5c9;
        }

        body.${DARK_CLASS} .side-nav a:hover,
        body.${DARK_CLASS} .side-nav a.active {
            background: #2c2622;
            border-color: #6b5544;
            color: #fffaf3;
        }

        body.${DARK_CLASS} .sidebar-bottom {
            border-top-color: #3a322c;
            color: #c7bdb1;
        }

        /* Superficies principales, tablas y formularios */
        body.${DARK_CLASS} .topbar {
            background: rgba(26, 22, 19, 0.92);
            border-bottom-color: #3d352e;
        }

        body.${DARK_CLASS} .summary-card,
        body.${DARK_CLASS} .chart-card,
        body.${DARK_CLASS} .form-panel,
        body.${DARK_CLASS} .record-card,
        body.${DARK_CLASS} .module-link,
        body.${DARK_CLASS} .login-card,
        body.${DARK_CLASS} .modal-box,
        body.${DARK_CLASS} .invoice-paper,
        body.${DARK_CLASS} .rate-chip,
        body.${DARK_CLASS} .history-item,
        body.${DARK_CLASS} .empty-state {
            background: var(--panel);
            border-color: var(--line);
            color: var(--dark);
        }

        body.${DARK_CLASS} .clients-table {
            background: var(--panel);
            color: var(--dark);
        }

        body.${DARK_CLASS} .clients-table th {
            background: #2b2622;
            color: var(--dark);
            border-bottom-color: var(--line);
        }

        body.${DARK_CLASS} .clients-table td {
            border-bottom-color: #332c27;
        }

        body.${DARK_CLASS} .clients-table tr:hover,
        body.${DARK_CLASS} .module-link:hover {
            background: #2c2622;
        }

        body.${DARK_CLASS} .field input,
        body.${DARK_CLASS} .field select,
        body.${DARK_CLASS} .field textarea,
        body.${DARK_CLASS} .form-stack input,
        body.${DARK_CLASS} .search-input {
            background: #181512;
            color: var(--dark);
            border-color: #52483f;
        }

        body.${DARK_CLASS} .notice {
            background: #26211d;
            color: var(--muted);
        }

        body.${DARK_CLASS} .state-tag,
        body.${DARK_CLASS} .btn-cancel,
        body.${DARK_CLASS} .btn-secondary-action {
            background: #2d2723;
            color: var(--dark);
            border-color: #52483f;
        }

        /* Botón de cambio oscuro / claro */
        .btn-cambio-tema {
            background: transparent;
            border: 1px solid currentColor;
            color: inherit;
            padding: 6px 12px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            margin-left: auto;
            margin-right: 10px;
        }

        .btn-cambio-tema:hover {
            background: var(--terracotta);
            border-color: var(--terracotta);
            color: #fffaf3;
        }
    `;
    document.head.appendChild(styleTag);

    let botonTema = document.querySelector("[data-theme-toggle]");
    const topbar = document.querySelector(".topbar");

    if (!botonTema && topbar) {
        botonTema = document.createElement("button");
        botonTema.type = "button";
        botonTema.className = "btn-cambio-tema";
        botonTema.setAttribute("data-theme-toggle", "");

        const chipAdmin = topbar.querySelector(".admin-chip");
        if (chipAdmin) {
            topbar.insertBefore(botonTema, chipAdmin);
        } else {
            topbar.appendChild(botonTema);
        }
    }

    function actualizarTema(esOscuro) {
        document.body.classList.toggle(DARK_CLASS, esOscuro);
        if (botonTema) {
            botonTema.textContent = esOscuro ? "☀ Modo claro" : "🌙 Modo oscuro";
            botonTema.setAttribute("aria-pressed", String(esOscuro));
        }
        window.dispatchEvent(new CustomEvent("transaqp:themechange", { detail: { dark: esOscuro } }));
    }

    const guardado = localStorage.getItem(STORAGE_KEY);
    const estadoInicial = guardado === null ? true : guardado === "true";
    actualizarTema(estadoInicial);

    if (botonTema) {
        botonTema.addEventListener("click", () => {
            const siguienteEstado = !document.body.classList.contains(DARK_CLASS);
            localStorage.setItem(STORAGE_KEY, String(siguienteEstado));
            actualizarTema(siguienteEstado);
        });
    }
});