
(() => {
  "use strict";

  const form = document.getElementById("userForm");
  const table = document.getElementById("usersTable");
  const message = document.getElementById("usersMessage");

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
    document.getElementById("userId").value = "";
  }

  function editUser(user) {
    document.getElementById("userId").value = user.id || user.usuarioId || "";
    document.getElementById("userName").value = user.nombre || "";
    document.getElementById("userEmail").value = user.correo || "";
    document.getElementById("userRole").value = user.rol || "evaluador";
    document.getElementById("userActive").value = String(user.activo !== false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function loadUsers() {
    try {
      const result = await FeriaAdminAPI.listarUsuarios({});
      const users = result.usuarios || result.data || [];
      table.replaceChildren();

      users.forEach(user => {
        const row = document.createElement("tr");
        [user.nombre, user.correo, user.rol, user.activo ? "Activo" : "Inactivo"]
          .forEach(value => {
            const td = document.createElement("td");
            td.textContent = value || "—";
            row.appendChild(td);
          });

        const action = document.createElement("td");
        const edit = document.createElement("button");
        edit.type = "button";
        edit.className = "button-secondary";
        edit.textContent = "Editar";
        edit.addEventListener("click", () => editUser(user));
        action.appendChild(edit);
        row.appendChild(action);
        table.appendChild(row);
      });

      if (!users.length) {
        table.innerHTML = "<tr><td colspan='5'>No hay usuarios registrados.</td></tr>";
      }
    } catch (error) {
      notify(error.message);
    }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const data = {
      usuarioId: document.getElementById("userId").value,
      nombre: document.getElementById("userName").value.trim(),
      correo: document.getElementById("userEmail").value.trim(),
      rol: document.getElementById("userRole").value,
      activo: document.getElementById("userActive").value === "true"
    };

    try {
      await FeriaAdminAPI.guardarUsuario(data);
      notify("Usuario guardado correctamente.", true);
      resetForm();
      await loadUsers();
    } catch (error) {
      notify(error.message);
    }
  });

  if (!isAdmin()) {
    document.body.innerHTML = "<main class='admin-page'><h1>Acceso restringido</h1><a href='acceso.html'>Iniciar sesión</a></main>";
    return;
  }

  loadUsers();
})();
