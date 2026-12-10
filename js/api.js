
// =========================================================
// FERIA CIENTÍFICA 2027
// Cliente de comunicación con el backend
// =========================================================

window.FeriaAPI = (() => {
    "use strict";

    const config = window.FERIA_CONFIG || {};
    const baseUrl = config.backendUrl || "";

    async function request(action, payload = {}) {
        if (!baseUrl) {
            throw new Error(
                "El sistema todavía no está conectado al servidor."
            );
        }

        const response = await fetch(baseUrl, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify({
                action,
                payload
            })
        });

        if (!response.ok) {
            throw new Error(
                `Error de comunicación: ${response.status}`
            );
        }

        const result = await response.json();

        if (!result || result.success !== true) {
            throw new Error(
                result?.message || "No se pudo completar la operación."
            );
        }

        return result.data;
    }

    return Object.freeze({
        isConfigured() {
            return Boolean(baseUrl);
        },

        async obtenerConfiguracion() {
            return request("obtenerConfiguracion");
        },

        async obtenerAreas() {
            return request("obtenerAreas");
        },

        async registrarProyecto(data) {
            return request("registrarProyecto", data);
        },

        async consultarProyecto(codigo, correo) {
            return request("consultarProyecto", {
                codigo,
                correo
            });
        },

        async iniciarSesion(email, password) {
            return request("iniciarSesion", {
                email,
                password
            });
        },

        async cerrarSesion(token) {
            return request("cerrarSesion", { token });
        },

        async obtenerPanel(token) {
            return request("obtenerPanel", { token });
        },

        async obtenerProyectos(token, filtros = {}) {
            return request("obtenerProyectos", {
                token,
                filtros
            });
        },

        async registrarEvaluacion(token, evaluacion) {
            return request("registrarEvaluacion", {
                token,
                evaluacion
            });
        },

        async registrarAsistencia(token, identificacion) {
            return request("registrarAsistencia", {
                token,
                identificacion
            });
        }
    });
})();
