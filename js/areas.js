
// =========================================================
// FERIA CIENTÍFICA 2027
// Carga dinámica de áreas científicas
// =========================================================

document.addEventListener("DOMContentLoaded", async () => {
    const container = document.querySelector("#areas-container");

    if (!container) return;

    function createAreaCard(area, index) {
        const article = document.createElement("article");
        article.className = "card";

        const number = document.createElement("div");
        number.className = "card-icon";
        number.textContent = String(index + 1).padStart(2, "0");

        const title = document.createElement("h3");
        title.textContent = area.name || "Área científica";

        const description = document.createElement("p");
        description.textContent =
            area.description || "Sin descripción disponible.";

        article.append(number, title, description);

        return article;
    }

    function showFallback(text) {
        const article = document.createElement("article");
        article.className = "card";

        const title = document.createElement("h3");
        title.textContent = "Información no disponible";

        const description = document.createElement("p");
        description.textContent = text;

        article.append(title, description);
        container.replaceChildren(article);
    }

    if (!window.FeriaAPI?.isConfigured()) {
        showFallback(
            "Las áreas se mostrarán cuando se conecte la configuración institucional."
        );
        return;
    }

    try {
        const areas = await window.FeriaAPI.obtenerAreas();

        if (!Array.isArray(areas) || areas.length === 0) {
            showFallback(
                "La institución todavía no ha publicado las áreas disponibles."
            );
            return;
        }

        container.replaceChildren();

        areas.forEach((area, index) => {
            container.appendChild(createAreaCard(area, index));
        });

    } catch (error) {
        showFallback(
            error.message || "No fue posible cargar las áreas científicas."
        );
    }
});
