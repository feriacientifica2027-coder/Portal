
(() => {
  "use strict";

  const form = document.getElementById("criteriaForm");
  const table = document.getElementById("criteriaTable");
  const message = document.getElementById("criteriaMessage");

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

  function editCriterion(item) {
    document.getElementById("criteriaId").value = item.id || item.criterioId || "";
    document.getElementById("criteriaName").value = item.nombre || "";
    document.getElementById("criteriaDescription").value = item.descripcion || "";
    document.getElementById("criteriaMaximum").value = item.puntuacionMaxima ?? "";
    document.getElementById("criteriaOrder").value = item.orden || 1;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function loadCriteria() {
    try {
      const result = await FeriaAdminAPI.listarCriterios();
      const criteria = result.criterios || result.data || [];
      table.replaceChildren();

      criteria.forEach(item => {
        const row = document.createElement("tr");
        [
          item.orden,
          item.nombre,
          item.descripcion,
          item.puntuacionMaxima
        ].forEach(value => {
          const td = document.createElement("td");
          td.textContent = value ?? "—";
          row.appendChild(td);
        });

        const action = document.createElement("td");
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "button-secondary";
        edit.textContent = "Editar";
        edit.addEventListener("click", () => editCriterion(item));
        action.appendChild(edit);
        row.appendChild(action);
        table.appendChild(row);
      });

      if (!criteria.length) {
        table.innerHTML = "<tr><td colspan='5'>No hay criterios registrados.</td></tr>";
      }
    } catch (error) {
      notify(error.message);
    }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const data = {
      criterioId: document.getElementById("criteriaId").value,
      nombre: document.getElementById("criteriaName").value.trim(),
      descripcion: document.getElementById("criteriaDescription").value.trim(),
      puntuacionMaxima: Number(document.getElementById("criteriaMaximum").value),
      orden: Number(document.getElementById("criteriaOrder").value)
    };

    if (
      !data.nombre ||
      !Number.isFinite(data.puntuacionMaxima) ||
      data.puntuacionMaxima <= 0 ||
      !Number.isInteger(data.orden) ||
      data.orden < 1
    ) {
      notify("Verifica los datos y la puntuación máxima.");
      return;
    }

    try {
      await FeriaAdminAPI.guardarCriterio(data);
      notify("Criterio guardado. Verifica que coincida con el instrumento oficial.", true);
      form.reset();
      document.getElementById("criteriaId").value = "";
      document.getElementById("criteriaOrder").value = "1";
      await loadCriteria();
    } catch (error) {
      notify(error.message);
    }
  });

  if (!isAdmin()) {
    document.body.innerHTML = "<main class='admin-page'><h1>Acceso restringido</h1><a href='acceso.html'>Iniciar sesión</a></main>";
    return;
  }

  loadCriteria();
})();
