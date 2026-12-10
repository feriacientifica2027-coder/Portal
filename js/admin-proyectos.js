
(() => {
  "use strict";

  const table = document.getElementById("projectsTable");
  const message = document.getElementById("projectsMessage");
  const dialog = document.getElementById("projectDialog");
  let projects = [];

  function sessionIsAdmin() {
    try {
      const session = JSON.parse(sessionStorage.getItem("feria_session") || "{}");
      return session.role === "admin" || session.role === "administrador";
    } catch {
      return false;
    }
  }

  function cell(row, value) {
    const td = document.createElement("td");
    td.textContent = value || "—";
    row.appendChild(td);
    return td;
  }

  function showMessage(text, type = "") {
    message.textContent = text;
    message.className = `form-message ${type}`;
  }

  function render(items) {
    table.replaceChildren();

    if (!items.length) {
      const row = document.createElement("tr");
      const td = cell(row, "No hay proyectos que mostrar.");
      td.colSpan = 6;
      table.appendChild(row);
      return;
    }

    items.forEach(project => {
      const row = document.createElement("tr");
      cell(row, project.codigo);
      cell(row, project.titulo);
      cell(row, project.area);
      cell(row, project.lider);
      cell(row, project.estado);

      const actionCell = document.createElement("td");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "button-secondary";
      button.textContent = "Editar";
      button.addEventListener("click", () => openEditor(project));
      actionCell.appendChild(button);
      row.appendChild(actionCell);
      table.appendChild(row);
    });
  }

  function openEditor(project) {
    document.getElementById("editProjectId").value = project.id || project.proyectoId || "";
    document.getElementById("editProjectTitle").value = project.titulo || "";
    document.getElementById("editProjectStatus").value = project.estado || "Recibido";
    dialog.showModal();
  }

  async function loadProjects() {
    showMessage("Cargando proyectos...");
    table.innerHTML = "<tr><td colspan='6'>Cargando...</td></tr>";

    try {
      const result = await FeriaAdminAPI.listarProyectos({
        busqueda: document.getElementById("projectSearch").value.trim(),
        estado: document.getElementById("projectStatus").value
      });

      projects = result.proyectos || result.data || [];
      render(projects);
      showMessage(`${projects.length} proyecto(s) encontrado(s).`, "success");
    } catch (error) {
      showMessage(error.message);
      table.innerHTML = "<tr><td colspan='6'>No fue posible cargar los proyectos.</td></tr>";
    }
  }

  document.getElementById("searchProjects").addEventListener("click", loadProjects);
  document.getElementById("closeProjectDialog").addEventListener("click", () => dialog.close());

  document.getElementById("projectEditForm").addEventListener("submit", async event => {
    event.preventDefault();

    const datos = {
      proyectoId: document.getElementById("editProjectId").value,
      titulo: document.getElementById("editProjectTitle").value.trim(),
      estado: document.getElementById("editProjectStatus").value
    };

    try {
      await FeriaAdminAPI.actualizarProyecto(datos);
      dialog.close();
      showMessage("Proyecto actualizado.", "success");
      await loadProjects();
    } catch (error) {
      showMessage(error.message);
    }
  });

  if (!sessionIsAdmin()) {
    document.body.innerHTML = "<main class='admin-page'><h1>Acceso restringido</h1><p>Esta sección requiere permisos de administración.</p><a href='acceso.html'>Iniciar sesión</a></main>";
    return;
  }

  loadProjects();
})();
