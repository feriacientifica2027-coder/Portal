
(() => {
  "use strict";

  const form = document.getElementById("registrationForm");
  if (!form) return;

  const steps = [...document.querySelectorAll(".form-step")];
  const previousButton = document.getElementById("previousButton");
  const nextButton = document.getElementById("nextButton");
  const submitButton = document.getElementById("submitButton");
  const progressBar = document.getElementById("progressBar");
  const stepLabel = document.getElementById("stepLabel");
  const progressPercent = document.getElementById("progressPercent");
  const message = document.getElementById("formMessage");
  const membersContainer = document.getElementById("membersContainer");
  const addMemberButton = document.getElementById("addMemberButton");
  const summary = document.getElementById("projectSummary");
  const wordCount = document.getElementById("wordCount");
  const review = document.getElementById("registrationReview");

  let currentStep = 1;
  let submitting = false;
  const totalSteps = steps.length;
  const maximumMembers = 20;

  function showMessage(text, type = "error") {
    message.textContent = text;
    message.className = `form-message ${type}`;
  }

  function updateProgress() {
    const percentage = Math.round((currentStep / totalSteps) * 100);
    steps.forEach((step, index) => {
      step.classList.toggle("active", index + 1 === currentStep);
    });

    stepLabel.textContent = `Etapa ${currentStep} de ${totalSteps}`;
    progressPercent.textContent = `${percentage} %`;
    progressBar.style.width = `${percentage}%`;

    previousButton.disabled = currentStep === 1;
    nextButton.hidden = currentStep === totalSteps;
    submitButton.hidden = currentStep !== totalSteps;
    message.textContent = "";

    if (currentStep === totalSteps) renderReview();
  }

  function countWords(value) {
    return value.trim() ? value.trim().split(/\s+/).length : 0;
  }

  function updateWordCount() {
    const count = countWords(summary.value);
    wordCount.textContent = count;
    wordCount.classList.toggle("invalid-count", count > 250);
  }

  function addMember() {
    if (membersContainer.children.length >= maximumMembers) {
      showMessage(`El máximo provisional es de ${maximumMembers} integrantes.`);
      return;
    }

    const index = membersContainer.children.length + 1;
    const card = document.createElement("div");
    card.className = "member-card";

    const heading = document.createElement("h3");
    heading.textContent = `Integrante ${index}`;

    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Nombre completo";
    const nameInput = document.createElement("input");
    nameInput.name = "memberName";
    nameInput.required = true;
    nameInput.maxLength = 150;

    const gradeLabel = document.createElement("label");
    gradeLabel.textContent = "Grado y grupo";
    const gradeInput = document.createElement("input");
    gradeInput.name = "memberGrade";
    gradeInput.required = true;
    gradeInput.maxLength = 60;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "button-remove";
    removeButton.textContent = "Eliminar integrante";
    removeButton.addEventListener("click", () => {
      card.remove();
      renumberMembers();
    });

    card.append(heading, nameLabel, nameInput, gradeLabel, gradeInput, removeButton);
    membersContainer.appendChild(card);
  }

  function renumberMembers() {
    [...membersContainer.children].forEach((card, index) => {
      card.querySelector("h3").textContent = `Integrante ${index + 1}`;
    });
  }

  function validateStep() {
    const active = steps[currentStep - 1];
    const fields = [...active.querySelectorAll("input, select, textarea")];

    for (const field of fields) {
      if (field.type === "file" || field.type === "checkbox") continue;
      if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }

    if (currentStep === 2 && countWords(summary.value) > 250) {
      showMessage("El resumen no puede superar las 250 palabras.");
      summary.focus();
      return false;
    }

    if (currentStep === 3) {
      const email = document.getElementById("leaderEmail").value.trim().toLowerCase();
      const confirmation = document.getElementById("leaderEmailConfirm").value.trim().toLowerCase();

      if (email !== confirmation) {
        showMessage("Los correos electrónicos no coinciden.");
        document.getElementById("leaderEmailConfirm").focus();
        return false;
      }
    }

    if (currentStep === 4) {
      const names = [...membersContainer.querySelectorAll('[name="memberName"]')];
      const grades = [...membersContainer.querySelectorAll('[name="memberGrade"]')];

      for (let i = 0; i < names.length; i++) {
        if (!names[i].value.trim() || !grades[i].value.trim()) {
          showMessage("Completa los datos de todos los integrantes o elimina los espacios vacíos.");
          return false;
        }
      }
    }

    return true;
  }

  function getMembers() {
    const names = [...membersContainer.querySelectorAll('[name="memberName"]')];
    const grades = [...membersContainer.querySelectorAll('[name="memberGrade"]')];

    return names.map((input, index) => ({
      nombre: input.value.trim(),
      gradoGrupo: grades[index].value.trim()
    }));
  }

  function renderReview() {
    const fields = [
      ["Proyecto", "projectTitle"],
      ["Área", "scientificArea"],
      ["Líder", "leaderName"],
      ["Correo", "leaderEmail"],
      ["Asesor", "advisorName"]
    ];

    review.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = "Resumen de inscripción";
    review.appendChild(heading);

    fields.forEach(([label, id]) => {
      const row = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = `${label}: `;
      row.append(strong, document.getElementById(id).value || "No especificado");
      review.appendChild(row);
    });

    const memberLine = document.createElement("p");
    memberLine.textContent = `Integrantes adicionales: ${membersContainer.children.length}`;
    review.appendChild(memberLine);

    const files = document.getElementById("projectDocuments").files;
    const fileLine = document.createElement("p");
    fileLine.textContent = `Documentos seleccionados: ${files.length}`;
    review.appendChild(fileLine);
  }

  function buildPayload() {
    return {
      areaId: document.getElementById("scientificArea").value,
      titulo: document.getElementById("projectTitle").value.trim(),
      tipo: document.getElementById("projectType").value,
      turno: document.getElementById("shift").value,
      laboratorio: document.getElementById("laboratory").value.trim(),
      resumen: summary.value.trim(),
      lider: {
        nombre: document.getElementById("leaderName").value.trim(),
        correo: document.getElementById("leaderEmail").value.trim(),
        grado: document.getElementById("leaderGrade").value.trim(),
        grupo: document.getElementById("leaderClassroom").value.trim()
      },
      integrantes: getMembers(),
      asesor: document.getElementById("advisorName").value.trim(),
      declaracionVeracidad: document.getElementById("truthDeclaration").checked,
      aceptaCondiciones: document.getElementById("rulesAcceptance").checked
    };
  }

  async function loadAreas() {
    const select = document.getElementById("scientificArea");
    try {
      if (!window.FeriaAPI || typeof FeriaAPI.obtenerAreas !== "function") return;
      const response = await FeriaAPI.obtenerAreas();

      const areas = Array.isArray(response.areas)
        ? response.areas
        : Array.isArray(response.data)
          ? response.data
          : [];

      areas.forEach(area => {
        const option = document.createElement("option");
        option.value = area.id || area.areaId || area.nombre;
        option.textContent = area.nombre || area.name || "Área";
        select.appendChild(option);
      });
    } catch (error) {
      console.warn("No fue posible cargar las áreas:", error);
    }
  }

  previousButton.addEventListener("click", () => {
    if (currentStep > 1) {
      currentStep--;
      updateProgress();
    }
  });

  nextButton.addEventListener("click", () => {
    if (!validateStep()) return;
    if (currentStep < totalSteps) {
      currentStep++;
      updateProgress();
    }
  });

  addMemberButton.addEventListener("click", addMember);
  summary.addEventListener("input", updateWordCount);

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submitting || !validateStep()) return;

    if (!document.getElementById("truthDeclaration").checked ||
        !document.getElementById("rulesAcceptance").checked) {
      showMessage("Debes aceptar ambas declaraciones para continuar.");
      return;
    }

    if (!window.FeriaAPI || typeof FeriaAPI.registrarProyecto !== "function") {
      showMessage("El servicio de inscripción todavía no está disponible.");
      return;
    }

    submitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Enviando...";

    try {
      const payload = buildPayload();
      const result = await FeriaAPI.registrarProyecto(payload);

      if (!result || result.success !== true) {
        throw new Error(result?.message || "No se pudo completar la inscripción.");
      }

      const code = result.codigo || result.projectCode || result.data?.codigo || "";
      const destination = new URL("confirmacion.html", window.location.href);
      if (code) destination.searchParams.set("codigo", code);
      window.location.href = destination.toString();
    } catch (error) {
      showMessage(error.message || "Ocurrió un error al enviar la inscripción.");
      submitting = false;
      submitButton.disabled = false;
      submitButton.textContent = "Enviar inscripción";
    }
  });

  updateProgress();
  updateWordCount();
  loadAreas();
})();

