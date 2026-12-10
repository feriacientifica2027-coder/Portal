
// =========================================================
// FERIA CIENTÍFICA 2027
// Módulo del administrador
// =========================================================

document.addEventListener("DOMContentLoaded", async () => {
    const table = document.querySelector("#admin-projects-table");
    const searchInput = document.querySelector("#admin-project-search");
    const searchButton = document.querySelector("#admin-search-button");

    const sessionRaw = sessionStorage.getItem("feria_session");

    function renderMessage(text) {
        if (!table) return;

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;

        const message = document.createElement("div");
        message.className = "empty-state";
        message.textContent = text;

        cell.appendChild(message);
        row.appendChild(cell);

        table.replaceChildren(row);
    }

    function setStat(id, value) {
        const element = document.getElementById(id);
        if (element) element.textContent = value ?? "—";
    }

    function getSession() {
        if (!sessionRaw) return null;

        try {
            return JSON.parse(sessionRaw);
        } catch {
            return null;
        }
    }

    function requireAdmin(session) {
        if (!session?.token || session.role !== "admin") {
            window.location.replace("acceso.html");
            return false;
        }

        return true;
    }

    function renderProjects(projects) {
        if (!table) return;

        table.replaceChildren();

        if (!Array.isArray(projects) || projects.length === 0) {
            renderMessage("No se encontraron proyectos.");
            return;
        }

        projects.forEach(project => {
            const row = document.createElement("tr");

            const values = [
                project.code,
                project.title,
                project.area,
                project.status
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value || "—";
                row.appendChild(cell);
            });

            table.appendChild(row);
        });
    }

    async function loadDashboard(session) {
        renderMessage("Cargando información...");

        try {
            const data = await window.FeriaAPI.obtenerPanel(
                session.token
            );

            setStat("stat-projects", data.totalProjects);
            setStat("stat-review", data.inReview);
            setStat("stat-approved", data.approved);
            setStat("stat-attendance", data.attendance);

            renderProjects(data.recentProjects || []);

        } catch (error) {
            renderMessage(
                error.message || "No se pudo cargar el panel."
            );
        }
    }

    async function searchProjects(session) {
        const query = searchInput?.value.trim() || "";

        try {
            renderMessage("Buscando proyectos...");

            const projects = await window.FeriaAPI.obtenerProyectos(
                session.token,
                { search: query }
            );

            renderProjects(projects);

        } catch (error) {
            renderMessage(
                error.message || "No se pudo completar la búsqueda."
            );
        }
    }

    const session = getSession();

    if (!requireAdmin(session)) return;

    if (!window.FeriaAPI?.isConfigured()) {
        renderMessage(
            "El panel está preparado, pero falta conectar el servidor."
        );
        return;
    }

    searchButton?.addEventListener("click", () => {
        searchProjects(session);
    });

    searchInput?.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            searchProjects(session);
        }
    });

    await loadDashboard(session);
});
