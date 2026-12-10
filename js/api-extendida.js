
/**
 * FERIA CIENTÍFICA 2027
 * Operaciones adicionales de la plataforma.
 */

window.FeriaAPIExtendida = (() => {
    function ejecutar(action, payload = {}) {
        if (!window.FeriaOperacionesAPI) {
            return Promise.reject(
                new Error("La API principal no está cargada.")
            );
        }

        return window.FeriaOperacionesAPI.ejecutar(action, payload);
    }

    return {
        listarDocumentos: codigo =>
            ejecutar("documentos_listar", { codigoProyecto: codigo }),

        obtenerDocumento: id =>
            ejecutar("documentos_obtener", { documentoId: id }),

        listarHistorial: filtros =>
            ejecutar("proyectos_listarHistorial", filtros),

        obtenerPerfil: () =>
            ejecutar("usuarios_obtenerPerfil"),

        actualizarPerfil: datos =>
            ejecutar("usuarios_actualizarPerfil", datos),

        solicitarRecuperacion: correo =>
            ejecutar("usuarios_solicitarRecuperacion", { correo }),

        confirmarRecuperacion: datos =>
            ejecutar("usuarios_confirmarRecuperacion", datos),

        obtenerExportacion: filtros =>
            ejecutar("admin_obtenerDatosExportacion", filtros)
    };
})();
