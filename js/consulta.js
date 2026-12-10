
// =========================================================
// FERIA CIENTÍFICA 2027
// Consulta pública de proyectos
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#project-query-form");
    const message = document.querySelector("#query-message");
    const result = document.querySelector("#query-result");

    if (!form) return;

    function showMessage(text, type = "error") {
        message.textContent = text;
        message.className = `form-message visible ${type}`;
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();

        const code = document.querySelector("#project-code")
            .value.trim();

        const email = document.querySelector("#query-email")
            .value.trim();

        result.hidden = true;
        result.replaceChildren();

        if (!code || !email) {
            showMessage(
                "Completa el código y el correo electrónico."
            );
            return;
        }

        if (!window.FeriaAPI?.isConfigured()) {
            showMessage(
                "La consulta estará disponible cuando se conecte " +
                "el servidor institucional.",
                "info"
            );
            return;
        }

        const button = form.querySelector('[type="submit"]');
        button.disabled = true;
        button.textContent = "Consultando...";

        try {
            const data = await window.FeriaAPI
                .consultarProyecto(code, email);

            const title = document.createElement("h3");
            title.textContent = data.title || "Proyecto registrado";

            const status = document.createElement("p");
            status.textContent =
                `Estado: ${data.status || "No disponible"}`;

            const projectCode = document.createElement("p");
            projectCode.textContent =
                `Código: ${data.code || code}`;

            result.append(title, projectCode, status);
            result.hidden = false;

            showMessage("Consulta completada.", "success");

        } catch (error) {
            showMessage(
                error.message || "No fue posible consultar el proyecto."
            );
        } finally {
            button.disabled = false;
            button.textContent = "Consultar estado";
        }
    });
});
