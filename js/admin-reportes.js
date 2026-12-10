
(() => {
  "use strict";

  const message = document.getElementById("reportMessage");

  function isAdmin() {
    try {
      const session = JSON.parse(sessionStorage.getItem("feria_session") || "{}");
      return ["admin", "administrador"].includes(session.role);
    } catch {
      return false;
    }
  }

  function setText(id, value) {
    document.getElementById(id).textContent = value ?? "0";
  }

  function renderList(containerId, entries, labelKey, valueKey) {
    const container = document.getElementById(containerId);
    container.replaceChildren();

    if (!Array.isArray(entries) || !entries.length) {
      const p = document.createElement("p");
      p.textContent = "No hay datos disponibles.";
      container.appendChild(p);
      return;
    }

    entries.forEach(entry => {
      const row = document.createElement("div");
      row.className = "report-row";

      const label = document.createElement("span");
      label.textContent = entry[labelKey] || "Sin categoría";

      const value = document.createElement("strong");
      value.textContent = String(entry[valueKey] ?? 0);

      row.append(label, value);
      container.appendChild(row);
    });
  }

  async function generateReport() {
    const start = document.getElementById("reportStart").value;
    const end = document.getElementById("reportEnd").value;

    if (start && end && start > end) {
      message.textContent = "La fecha inicial no puede ser posterior a la fecha final.";
      return;
    }

    message.textContent = "Generando reporte...";

    try {
      const result = await FeriaAdminAPI.obtenerReportes({
        fechaInicio: start,
        fechaFin: end
      });

      const data = result.reporte || result.data || {};

      setText("totalProjects", data.totalProyectos);
      setText("totalStudents", data.totalEstudiantes);
      setText("approvedProjects", data.proyectosAprobados);
      setText("pendingProjects", data.proyectosPendientes);

      renderList("statusReport", data.porEstado, "estado", "cantidad");
      renderList("areaReport", data.porArea, "area", "cantidad");

      document.getElementById("reportGeneratedAt").textContent =
        `Generado: ${new Date().toLocaleString("es-PA")}`;

      message.textContent = "Reporte actualizado.";
      message.className = "form-message success";
    } catch (error) {
      message.textContent = error.message;
      message.className = "form-message error";
    }
  }

  document.getElementById("generateReport").addEventListener("click", generateReport);
  document.getElementById("printReport").addEventListener("click", () => window.print());

  if (!isAdmin()) {
    document.body.innerHTML = "<main class='admin-page'><h1>Acceso restringido</h1><a href='acceso.html'>Iniciar sesión</a></main>";
    return;
  }

  generateReport();
})();
