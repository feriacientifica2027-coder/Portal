
/**
 * FERIA CIENTÍFICA 2027
 * API para operaciones administrativas y científicas.
 */

const FeriaOperacionesAPI = (() => {
    const obtenerToken = () => {
        try {
            const sesion = JSON.parse(
                sessionStorage.getItem("feria_session") || "{}"
            );

            return sesion.token || "";
        } catch {
            return "";
        }
    };

    async function ejecutar(action, payload = {}) {
        const config = window.FeriaConfig || {};
        const url = config.backendUrl;

        if (!url) {
            throw new Error("No se ha configurado la dirección del backend.");
        }

        const respuesta = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify({
                action,
                payload: {
                    ...payload,
                    token: obtenerToken()
                }
            })
        });

        if (!respuesta.ok) {
            throw new Error("Error de comunicación con el servidor.");
        }

        const resultado = await respuesta.json();

        if (!resultado.success) {
            throw new Error(
                resultado.message || "No se pudo completar la operación."
            );
        }

        return resultado.data ?? resultado;
    }

    return {
        ejecutar,

        listarAsignaciones: () =>
            ejecutar("admin_listarAsignaciones"),

        guardarAsignacion: datos =>
            ejecutar("admin_guardarAsignacion", datos),

        listarEvaluaciones: filtros =>
            ejecutar("admin_listarEvaluaciones", filtros),

        obtenerEvaluacion: codigo =>
            ejecutar("evaluador_obtenerEvaluacion", { codigo }),

        guardarEvaluacion: datos =>
            ejecutar("evaluador_guardarEvaluacion", datos),

        listarComunicaciones: filtros =>
            ejecutar("admin_listarComunicaciones", filtros),

        enviarComunicacion: datos =>
            ejecutar("admin_enviarComunicacion", datos),

        listarAuditoria: filtros =>
            ejecutar("admin_listarAuditoria", filtros),

        obtenerConfiguracion: () =>
            ejecutar("admin_obtenerConfiguracion"),

        guardarConfiguracion: datos =>
            ejecutar("admin_guardarConfiguracion", datos)
    };
})();
