
// =========================================================
// FERIA CIENTÍFICA 2027
// Autenticación de usuarios autorizados
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.querySelector("#login-form");
    const loginMessage = document.querySelector("#login-message");
    const logoutButton = document.querySelector("#logout-button");

    function showMessage(text, type = "error") {
        if (!loginMessage) return;

        loginMessage.textContent = text;
        loginMessage.className = `form-message visible ${type}`;
    }

    loginForm?.addEventListener("submit", async event => {
        event.preventDefault();

        const email = document.querySelector("#login-email")
            .value.trim();

        const password = document.querySelector("#login-password")
            .value;

        if (!email || !password) {
            showMessage("Completa todos los campos.");
            return;
        }

        if (!window.FeriaAPI?.isConfigured()) {
            showMessage(
                "El acceso estará disponible cuando se configure " +
                "el servidor institucional.",
                "info"
            );
            return;
        }

        const button = loginForm.querySelector('[type="submit"]');
        button.disabled = true;
        button.textContent = "Verificando...";

        try {
            const session = await window.FeriaAPI
                .iniciarSesion(email, password);

            if (!session?.token || !session?.role) {
                throw new Error(
                    "El servidor no devolvió una sesión válida."
                );
            }

            // El servidor debe validar los permisos en cada operación.
            // No se considera suficiente ocultar botones en el frontend.
            sessionStorage.setItem(
                "feria_session",
                JSON.stringify({
                    token: session.token,
                    role: session.role
                })
            );

            if (session.role === "admin") {
                window.location.href = "panel-admin.html";
            } else if (session.role === "evaluator") {
                window.location.href = "panel-evaluador.html";
            } else {
                sessionStorage.removeItem("feria_session");
                throw new Error("Tu cuenta no tiene un rol autorizado.");
            }

        } catch (error) {
            showMessage(
                error.message || "No fue posible iniciar sesión."
            );
        } finally {
            button.disabled = false;
            button.textContent = "Iniciar sesión";
        }
    });

    logoutButton?.addEventListener("click", async () => {
        const raw = sessionStorage.getItem("feria_session");

        if (raw) {
            try {
                const session = JSON.parse(raw);

                if (window.FeriaAPI?.isConfigured()) {
                    await window.FeriaAPI.cerrarSesion(session.token);
                }
            } catch (error) {
                console.error("Error al cerrar sesión:", error);
            }
        }

        sessionStorage.removeItem("feria_session");
        window.location.href = "acceso.html";
    });
});
