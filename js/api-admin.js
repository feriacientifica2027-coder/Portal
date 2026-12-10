
(() => {
  "use strict";

  const config = window.FERIA_CONFIG || {};

  async function request(action, payload = {}) {
    if (!config.backendUrl) {
      throw new Error("La conexión con el servidor todavía no está configurada.");
    }

    const response = await fetch(config.backendUrl, {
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
      throw new Error(`Error de conexión: ${response.status}`);
    }

    const result = await response.json();

    if (result.success !== true) {
      throw new Error(result.message || "La operación no pudo completarse.");
    }

    return result;
  }

  function getToken() {
    try {
      const session = JSON.parse(sessionStorage.getItem("feria_session") || "{}");
      return session.token || "";
    } catch {
      return "";
    }
  }

  function authenticatedPayload(data = {}) {
    return {
      ...data,
      token: getToken()
    };
  }

  window.FeriaAdminAPI = {
    listarProyectos: filtros =>
      request("admin_listarProyectos", authenticatedPayload(filtros)),

    actualizarProyecto: datos =>
      request("admin_actualizarProyecto", authenticatedPayload(datos)),

    listarEstudiantes: filtros =>
      request("admin_listarEstudiantes", authenticatedPayload(filtros)),

    actualizarEstudiante: datos =>
      request("admin_actualizarEstudiante", authenticatedPayload(datos)),

    listarUsuarios: filtros =>
      request("admin_listarUsuarios", authenticatedPayload(filtros)),

    guardarUsuario: datos =>
      request("admin_guardarUsuario", authenticatedPayload(datos)),

    cambiarEstadoUsuario: datos =>
      request("admin_cambiarEstadoUsuario", authenticatedPayload(datos)),

    listarAreas: () =>
      request("admin_listarAreas", authenticatedPayload()),

    guardarArea: datos =>
      request("admin_guardarArea", authenticatedPayload(datos)),

    cambiarEstadoArea: datos =>
      request("admin_cambiarEstadoArea", authenticatedPayload(datos)),

    listarCriterios: () =>
      request("admin_listarCriterios", authenticatedPayload()),

    guardarCriterio: datos =>
      request("admin_guardarCriterio", authenticatedPayload(datos)),

    obtenerReportes: filtros =>
      request("admin_obtenerReportes", authenticatedPayload(filtros))
  };
})();
