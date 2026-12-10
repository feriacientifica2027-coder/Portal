
(() => {
  "use strict";

  const table = document.getElementById("studentsTable");
  const message = document.getElementById("studentsMessage");

  function isAdmin() {
    try {
      const session = JSON.parse(sessionStorage.getItem("feria_session") || "{}");
      return ["admin", "administrador"].includes(session.role);
    } catch {
      return false;
    }
  }

  function addCell(row, value) {
    const td = document.createElement("td");
    td.textContent = value ?? "—";
    row.appendChild(td);
  }

  async function loadStudents() {
    message.textContent = "Consultando estudiantes...";
    table.replaceChildren();

    try {
      const result = await FeriaAdminAPI.listarEstudiantes({
        busqueda: document.getElementById("studentSearch").value.trim(),
        grado: document.getElementById("studentGrade").value.trim()
      });

      const students = result.estudiantes || result.data || [];

      if (!students.length) {
        const row = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 5;
        td.textContent = "No se encontraron estudiantes.";
        row.appendChild(td);
        table.appendChild(row);
      }

      students.forEach(student => {
        const row = document.createElement("tr");
        addCell(row, student.nombre || student.nombreCompleto);
        addCell(row, student.correo);
        addCell(row, student.grado);
        addCell(row, student.grupo);
        addCell(row, student.cantidadProyectos ?? 0);
        table.appendChild(row);
      });

      message.textContent = `${students.length} estudiante(s) encontrado(s).`;
    } catch (error) {
      message.textContent = error.message;
    }
  }

  document.getElementById("searchStudents").addEventListener("click", loadStudents);

  if (!isAdmin()) {
    document.body.innerHTML = "<main class='admin-page'><h1>Acceso restringido</h1><a href='acceso.html'>Iniciar sesión</a></main>";
    return;
  }

  loadStudents();
})();
