
// =========================================================
// FERIA CIENTÍFICA 2027
// Funciones comunes para paneles
// =========================================================

window.FeriaDashboard = (() => {
    "use strict";

    function setText(id, value, fallback = "—") {
        const element = document.getElementById(id);

        if (!element) return;

        element.textContent =
            value === undefined || value === null
                ? fallback
                : String(value);
    }

    function setLoading(element, text = "Cargando...") {
        if (!element) return;

        element.textContent = text;
        element.setAttribute("aria-busy", "true");
    }

    function clearLoading(element) {
        if (!element) return;

        element.removeAttribute("aria-busy");
    }

    function showEmpty(element, text) {
        if (!element) return;

        const box = document.createElement("div");
        box.className = "empty-state";
        box.textContent = text;

        element.replaceChildren(box);
        clearLoading(element);
    }

    function renderTableRows(tableBody, rows, columns) {
        if (!tableBody) return;

        tableBody.replaceChildren();

        if (!Array.isArray(rows) || rows.length === 0) {
            showEmpty(tableBody, "No hay registros disponibles.");
            return;
        }

        rows.forEach(rowData => {
            const row = document.createElement("tr");

            columns.forEach(column => {
                const cell = document.createElement("td");
                cell.textContent = rowData[column] ?? "—";
                row.appendChild(cell);
            });

            tableBody.appendChild(row);
        });

        clearLoading(tableBody);
    }

    function getSession() {
        try {
            const raw = sessionStorage.getItem("feria_session");
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    return Object.freeze({
        setText,
        setLoading,
        clearLoading,
        showEmpty,
        renderTableRows,
        getSession
    });
})();
