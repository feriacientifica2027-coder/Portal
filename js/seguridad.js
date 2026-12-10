
// =========================================================
// FERIA CIENTÍFICA 2027
// Utilidades de sesión y seguridad de interfaz
// =========================================================

window.FeriaSeguridad = (() => {
    "use strict";

    function obtenerSesion() {
        try {
            const raw = sessionStorage.getItem("feria_session");

            if (!raw) return null;

            const session = JSON.parse(raw);

            if (!session.token || !session.role) {
                return null;
            }

            return session;

        } catch {
            return null;
        }
    }

    function tieneRol(rolesPermitidos) {
        const session = obtenerSesion();

        if (!session) return false;

        return rolesPermitidos.includes(session.role);
    }

    function exigirRol(rolesPermitidos) {
        if (!tieneRol(rolesPermitidos)) {
            window.location.replace("acceso.html");
            return false;
        }

        return true;
    }

    function limpiarSesion() {
        sessionStorage.removeItem("feria_session");
    }

    function escaparHTML(value) {
        const element = document.createElement("span");
        element.textContent = String(value ?? "");

        return element.innerHTML;
    }

    function limpiarTexto(value, maximum = 500) {
        return String(value ?? "")
            .replace(/[\u0000-\u001F\u007F]/g, "")
            .trim()
            .slice(0, maximum);
    }

    return Object.freeze({
        obtenerSesion,
        tieneRol,
        exigirRol,
        limpiarSesion,
        escaparHTML,
        limpiarTexto
    });
})();
