
(() => {
  "use strict";

  const form = document.getElementById("trackingForm");
  if (!form) return;

  const button = document.getElementById("trackingButton");
  const message = document.getElementById("trackingMessage");
  const result = document.getElementById("trackingResult");

  function addRow(container, label, value) {
    const paragraph = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = `${label}: `;
    paragraph.append(strong, value || "No disponible");
    container.appendChild(paragraph);
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const codigo = document.getElementById("trackingCode").value.trim();
    const correo = document.getElementById("trackingEmail").value.trim();

    if (!codigo || !correo) {
      message.textContent = "Completa ambos campos.";
      return;
    }

    if (!window.FeriaAPI || typeof FeriaAPI.consultarProyecto !== "function") {
      message.textContent = "El servicio de consulta todavía no está configurado.";
      return;
    }

    button.disabled = true;
    button.textContent = "Consultando...";
    message.textContent = "";
    result.hidden = true;

    try {
      const response = await FeriaAPI.consultarProyecto(codigo, correo);
      if (!response || response.success !== true) {
        throw new Error(response?.message || "No se encontró el proyecto.");
      }

      const project = response.proyecto || response.data || response;
      result.replaceChildren();

      const heading = document.createElement("h2");
      heading.textContent = "Información del proyecto";
      result.appendChild(heading);

      addRow(result, "Código", project.codigo || codigo);
      addRow(result, "Título", project.titulo || project.title);
      addRow(result, "Estado", project.estado || project.status);
      addRow(result, "Fecha de registro", project.fechaRegistro || project.createdAt);

      result.hidden = false;
      message.textContent = "Consulta completada.";
      message.className = "form-message success";
    } catch (error) {
      message.textContent = error.message || "No fue posible consultar el proyecto.";
      message.className = "form-message error";
    } finally {
      button.disabled = false;
      button.textContent = "Consultar estado";
    }
  });
})();
