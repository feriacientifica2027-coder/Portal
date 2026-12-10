
(() => {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const code = params.get("codigo");
  const codeElement = document.getElementById("projectCode");
  const messageElement = document.getElementById("confirmationMessage");

  if (!code) {
    codeElement.textContent = "Código no disponible";
    messageElement.textContent =
      "No se recibió un código en el enlace. Revisa tu correo de confirmación o contacta a la organización.";
    return;
  }

  codeElement.textContent = code;
  messageElement.textContent =
    "Guarda este código. Será necesario para consultar el estado de tu proyecto.";
})();
