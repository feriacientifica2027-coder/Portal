
(() => {
  "use strict";

  const form = document.getElementById("areaForm");
  const table = document.getElementById("areasTable");
  const message = document.getElementById("areasMessage");

  function isAdmin() {
    try {
      const session = JSON.parse(sessionStorage.getItem("feria_session") || "{}");
      return ["admin", "administrador"].includes(session.role);
    } catch {
      return false;
    }
  }

  function notify(text, success = false) {
    message.textContent = text;
    message.className = `form-message ${success ? "success" : "error"}`;
  }

  function resetForm() {
    form.reset();
    document.getElementById("areaId").value = "";
    document.getElementById("areaOrder").value = "1";
  }

  function editArea(area) {
    document.getElementById("areaId").value = area.id || area.areaId || "";
    document.getElementById("areaName").value = area.nombre || "";
    document.getElementById("areaDescription").value = area.descripcion || "";
    document.getElementById("areaOrder").value = area.orden || 1;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleArea(area) {
    const active = area.activa !== false;
    if (!confirm(`¿Deseas ${active ? "desactivar" : "activar"} esta área?`)) return;

    try {
      await FeriaAdminAPI.cambiarEstadoArea({
        areaId: area.id || area.areaId,
        activa: !active
      });
      notify("Estado actualizado.", true);
      await loadAreas();
    } catch (error) {
      notify(error.message);
    }
  }

  async function loadAreas() {
    try {
      const result = await FeriaAdminAPI.listarAreas();
      const areas = result.areas || result.data || [];
      table.replaceChildren();

      areas.forEach(area => {
        const row = document.createElement("tr");

        const values = [
          area.orden ?? "",
          area.nombre,
          area.descripcion,
          area.activa === false ? "Inactiva" : "Activa"
        ];

        values.forEach(value => {
          const td = document.createElement("td");
          td.textContent = value ?? "—";
          row.appendChild(td);
        });

        const actions = document.createElement("td");

        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "button-secondary";
        edit.textContent = "Editar";
        edit.addEventListener("click", () => editArea(area));

        const toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "button-secondary";
        toggle.textContent = area.activa === false ? "Activar" : "Desactivar";
        toggle.addEventListener("click", () => toggleArea(area));

        actions.append(edit, toggle);
        row.appendChild(actions);
        table.appendChild(row);
      });

      if (!areas.length) {
        table.innerHTML = "<tr><td colspan='5'>No hay áreas registradas.</td></tr>";
      }
    } catch (error) {
      notify(error.message);
    }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const data = {
      areaId: document.getElementById("areaId").value,
      nombre: document.getElementById("areaName").value.trim(),
      descripcion: document.getElementById("areaDescription").value.trim(),
      orden: Number(document.getElementById("areaOrder").value)
    };

    if (!data.nombre || !Number.isInteger(data.orden) || data.orden < 1) {
      notify("Revisa el nombre y el orden de presentación.");
      return;
    }

    try {
      await FeriaAdminAPI.guardarArea(data);
      notify("Área guardada correctamente.", true);
      resetForm();
      await loadAreas();
    } catch (error) {
      notify(error.message);
    }
  });

  document.getElementById("resetArea").addEventListener("click", resetForm);

  if (!isAdmin()) {
    document.body.innerHTML = "<main class='admin-page'><h1>Acceso restringido</h1><a href='acceso.html'>Iniciar sesión</a></main>";
    return;
  }

  loadAreas();
})();
