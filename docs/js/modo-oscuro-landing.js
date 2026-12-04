document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "transaqp_modo_oscuro";
    const DARK_CLASS = "dark-theme";

    const styleEl = document.createElement("style");
    styleEl.id = "transaqp-dark-theme-css";
    styleEl.textContent = `
        body.${DARK_CLASS} {
            color-scheme: dark;
            --color-bg: #171411;
            --color-bg-alt: #211d19;
            --color-panel: #24201c;
            --color-ink: #f3ede2;
            --color-ink-soft: #bfb4a6;
            --color-line: #3e362e;
            background: var(--color-bg);
            color: var(--color-ink);
        }

        body.${DARK_CLASS} .site-header {
            background: color-mix(in srgb, var(--color-bg) 92%, transparent);
            border-bottom-color: var(--color-line);
        }

        body.${DARK_CLASS} .ticker-bar {
            background: #110e0c;
            color: #f3ede2;
            border-bottom-color: var(--color-accent);
        }

        body.${DARK_CLASS} .top-strip,
        body.${DARK_CLASS} .sidebar {
            background: #120f0d;
            color: #f3ede2;
            border-color: var(--color-accent);
        }

        body.${DARK_CLASS} .side-nav a {
            color: #ded5c9;
        }

        body.${DARK_CLASS} .side-nav a:hover,
        body.${DARK_CLASS} .side-nav a.active {
            background: #2b2520;
            border-color: #6b5544;
            color: #fffaf3;
        }

        body.${DARK_CLASS} .signage,
        body.${DARK_CLASS} .media-block,
        body.${DARK_CLASS} form.card-form,
        body.${DARK_CLASS} .login-card,
        body.${DARK_CLASS} .summary-card,
        body.${DARK_CLASS} .chart-card,
        body.${DARK_CLASS} .form-panel,
        body.${DARK_CLASS} .record-card,
        body.${DARK_CLASS} .module-link,
        body.${DARK_CLASS} .modal-box,
        body.${DARK_CLASS} .tracking-box,
        body.${DARK_CLASS} .tracking-result,
        body.${DARK_CLASS} .meta-card {
            background: var(--color-panel);
            border-color: var(--color-line);
            color: var(--color-ink);
        }

        body.${DARK_CLASS} .stat-strip .stat {
            background: var(--color-bg-alt);
        }

        body.${DARK_CLASS} .stat-strip .stat:hover {
            background: var(--color-panel);
        }

        body.${DARK_CLASS} table.data-table,
        body.${DARK_CLASS} .clients-table {
            background: var(--color-panel);
            color: var(--color-ink);
        }

        body.${DARK_CLASS} table.data-table thead th,
        body.${DARK_CLASS} .clients-table th {
            background: #120f0d;
            color: #f3ede2;
            border-bottom-color: var(--color-line);
        }

        body.${DARK_CLASS} table.data-table tbody tr:nth-child(even) {
            background: color-mix(in srgb, var(--color-bg-alt) 65%, transparent);
        }

        body.${DARK_CLASS} table.data-table tbody tr:hover,
        body.${DARK_CLASS} .clients-table tr:hover,
        body.${DARK_CLASS} .module-link:hover {
            background: #2e2823;
        }

        body.${DARK_CLASS} .clients-table td {
            border-bottom-color: #352e27;
        }

        body.${DARK_CLASS} input:not([type="checkbox"]):not([type="radio"]),
        body.${DARK_CLASS} select,
        body.${DARK_CLASS} textarea,
        body.${DARK_CLASS} .search-input,
        body.${DARK_CLASS} .tracking-input {
            background: #171411;
            color: var(--color-ink);
            border-color: #52473d;
        }

        body.${DARK_CLASS} .btn-outline {
            border-color: var(--color-ink);
            color: var(--color-ink);
        }

        body.${DARK_CLASS} .btn-outline:hover {
            background: var(--color-ink);
            color: var(--color-bg);
        }

        body.${DARK_CLASS} .code-chip {
            background: #2c2621;
            color: var(--color-ink);
            border-color: #52473d;
        }

        body.${DARK_CLASS} .site-footer {
            background: #110e0c;
            border-top: 1px solid var(--color-line);
        }

        /* Botón delgado, discreto y alineado con el menú */
        .theme-switcher-btn {
            display: inline-flex;
            align-items: center;
            gap: 0.35rem;
            padding: 0.28rem 0.65rem;
            border: 1px solid color-mix(in srgb, var(--color-ink) 35%, transparent);
            border-radius: 999px;
            background: transparent;
            color: var(--color-ink);
            font-family: var(--font-body, sans-serif);
            font-size: 0.78rem;
            font-weight: 600;
            line-height: 1.2;
            white-space: nowrap;
            cursor: pointer;
            transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
        }

        .theme-switcher-btn:hover {
            background: var(--color-primary, #b5502f);
            border-color: var(--color-primary, #b5502f);
            color: #fff;
        }

        .main-nav .theme-li {
            display: inline-flex;
            align-items: center;
        }
    `;
    document.head.appendChild(styleEl);

    let toggleBtn = document.querySelector("[data-theme-toggle]");

    if (!toggleBtn) {
        toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "theme-switcher-btn";
        toggleBtn.setAttribute("data-theme-toggle", "");

        const navList = document.querySelector(".main-nav ul");
        const topbar = document.querySelector(".topbar");

        if (navList) {
            const li = document.createElement("li");
            li.className = "theme-li";
            li.appendChild(toggleBtn);
            navList.appendChild(li);
        } else if (topbar) {
            const adminChip = topbar.querySelector(".admin-chip");
            if (adminChip) {
                topbar.insertBefore(toggleBtn, adminChip);
            } else {
                topbar.appendChild(toggleBtn);
            }
        }
    }

    function applyDarkMode(isDark) {
        document.body.classList.toggle(DARK_CLASS, isDark);
        if (toggleBtn) {
            toggleBtn.textContent = isDark ? "☀ Claro" : "🌙 Oscuro";
            toggleBtn.setAttribute("aria-pressed", String(isDark));
        }
        window.dispatchEvent(new CustomEvent("transaqp:themechange", { detail: { dark: isDark } }));
    }

    const saved = localStorage.getItem(STORAGE_KEY);
    const startDark = saved === null ? false : saved === "true";
    applyDarkMode(startDark);

    if (toggleBtn) {
        toggleBtn.addEventListener("click", () => {
            const nextState = !document.body.classList.contains(DARK_CLASS);
            localStorage.setItem(STORAGE_KEY, String(nextState));
            applyDarkMode(nextState);
        });
    }
});