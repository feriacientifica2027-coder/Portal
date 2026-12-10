
// =========================================================
// FERIA CIENTÍFICA 2027
// Módulo del evaluador
// =========================================================

document.addEventListener("DOMContentLoaded", async () => {
    const table = document.querySelector("#evaluator-projects-table");
    const searchInput = document.querySelector("#evaluator-search");
    const searchButton = document.querySelector("#evaluator-search-button");

    const raw = sessionStorage.getItem("feria_session");

    function getSession() {
        try {
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }

    function showEmpty(text) {
        if (!table) return;

        const row = document.createElement("tr");
        const cell = document.createElement("td");
        const box = document.createElement("div");

        cell.colSpan = 4;
        box.className = "empty-state";
        box.textContent = text;

        cell.appendChild(box);
        row.appendChild(cell);
        table.replaceChildren(row);
    }

    function setStat(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value ?? "—";
    }

    function renderProjects(projects) {
        if (!table) return;

        table.replaceChildren();

        if (!Array.isArray(projects) || projects.length === 0) {
            showEmpty("No tienes proyectos asignados.");
            return;
        }

        projects.forEach(project => {
            const row = document.createElement("tr");

            [
                project.code,
                project.title,
                project.area,
                project.evaluationStatus
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "—";
                row.appendChild(cell);
            });

            table.appendChild(row);
        });
    }

    async function loadAssigned(session, search = "") {
        showEmpty("Cargando proyectos asignados...");

        try {
            const projects = await window.FeriaAPI.obtenerProyectos(
                session.token,
                { assignedToMe: true, search }
            );

            renderProjects(projects);

        } catch (error) {
            showEmpty(
                error.message || "No se pudieron cargar los proyectos."
            );
        }
    }

    const session = getSession();

    if (!session?.token || session.role !== "evaluator") {
        window.location.replace("acceso.html");
        return;
    }

    if (!window.FeriaAPI?.isConfigured()) {
        showEmpty("El panel requiere conexión con el servidor.");
        return;
    }

    searchButton?.addEventListener("click", () => {
        loadAssigned(session, searchInput?.value.trim() || "");
    });

    searchInput?.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            loadAssigned(session, searchInput.value.trim());
        }
    });

    try {
        const panel = await window.FeriaAPI.obtenerPanel(session.token);

        setStat("evaluator-assigned", panel.assigned);
        setStat("evaluator-pending", panel.pending);
        setStat("evaluator-completed", panel.completed);
        setStat("evaluator-revisions", panel.revisions);

    } catch (error) {
        console.error("No se pudo cargar el resumen:", error);
    }

    await loadAssigned(session);
});
