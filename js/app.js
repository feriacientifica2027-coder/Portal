
// =========================================================
// FERIA CIENTÍFICA 2027
// Lógica general de la interfaz
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const form = document.querySelector("#registration-form");

    if (!form) return;

    const steps = [...form.querySelectorAll(".form-step")];
    const indicators = [
        ...document.querySelectorAll("[data-step-indicator]")
    ];

    const previousButton = document.querySelector("#previous-step");
    const nextButton = document.querySelector("#next-step");
    const submitButton = document.querySelector("#submit-registration");
    const progressFill = document.querySelector("#progress-fill");
    const stepCounter = document.querySelector("#step-counter");
    const progressPercentage = document.querySelector("#progress-percentage");
    const message = document.querySelector("#form-message");

    const summary = document.querySelector("#project-summary");
    const wordCounter = document.querySelector("#word-counter");
    const email = document.querySelector("#leader-email");
    const emailConfirm = document.querySelector("#leader-email-confirm");

    const addMemberButton = document.querySelector("#add-member");
    const membersContainer = document.querySelector("#members-container");

    const fileInput = document.querySelector("#project-document");
    const fileName = document.querySelector("#file-name");
    const reviewButton = document.querySelector("#review-registration");

    let currentStep = 1;
    let memberCount = 1;

    const totalSteps = steps.length;

    function showMessage(text, type = "error") {
        if (!message) return;

        message.textContent = text;
        message.className = `form-message visible ${type}`;
    }

    function clearMessage() {
        if (!message) return;

        message.textContent = "";
        message.className = "form-message";
    }

    function updateProgress() {
        const percentage = Math.round(
            (currentStep / totalSteps) * 100
        );

        if (progressFill) {
            progressFill.style.width = `${percentage}%`;
        }

        if (stepCounter) {
            stepCounter.textContent =
                `Paso ${currentStep} de ${totalSteps}`;
        }

        if (progressPercentage) {
            progressPercentage.textContent = `${percentage}%`;
        }

        indicators.forEach(indicator => {
            const number = Number(
                indicator.dataset.stepIndicator
            );

            indicator.classList.toggle(
                "active",
                number === currentStep
            );

            indicator.classList.toggle(
                "completed",
                number < currentStep
            );
        });

        previousButton.disabled = currentStep === 1;

        nextButton.hidden = currentStep === totalSteps;
        submitButton.hidden = currentStep !== totalSteps;
    }

    function displayStep(number) {
        currentStep = Math.min(
            Math.max(number, 1),
            totalSteps
        );

        steps.forEach(step => {
            step.classList.toggle(
                "active",
                Number(step.dataset.step) === currentStep
            );
        });

        updateProgress();
        clearMessage();

        document.querySelector(".registration-main")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
    }

    function validateStep() {
        const activeStep = steps.find(
            step => Number(step.dataset.step) === currentStep
        );

        if (!activeStep) return true;

        const fields = [
            ...activeStep.querySelectorAll(
                "input, select, textarea"
            )
        ];

        for (const field of fields) {
            if (
                field.type === "file" ||
                field.type === "checkbox" && !field.required
            ) {
                continue;
            }

            if (!field.checkValidity()) {
                field.classList.add("invalid");
                field.reportValidity();
                field.focus();
                return false;
            }

            field.classList.remove("invalid");
        }

        if (currentStep === 2 && summary) {
            const words = countWords(summary.value);

            if (words > 250) {
                showMessage(
                    "El resumen no puede superar las 250 palabras."
                );
                summary.focus();
                return false;
            }
        }

        if (currentStep === 3 && email && emailConfirm) {
            if (
                email.value.trim().toLowerCase() !==
                emailConfirm.value.trim().toLowerCase()
            ) {
                emailConfirm.classList.add("invalid");

                showMessage(
                    "Los correos electrónicos no coinciden."
                );

                emailConfirm.focus();
                return false;
            }
        }

        return true;
    }

    function countWords(text) {
        const clean = text.trim();

        if (!clean) return 0;

        return clean.split(/\s+/).length;
    }

    function updateWordCounter() {
        if (!summary || !wordCounter) return;

        const count = countWords(summary.value);

        wordCounter.textContent = `${count} / 250 palabras`;

        wordCounter.style.color =
            count > 250 ? "#A53D35" : "";
    }

    nextButton?.addEventListener("click", () => {
        if (!validateStep()) return;

        displayStep(currentStep + 1);
    });

    previousButton?.addEventListener("click", () => {
        displayStep(currentStep - 1);
    });

    summary?.addEventListener("input", updateWordCounter);

    [email, emailConfirm].forEach(field => {
        field?.addEventListener("input", () => {
            field.classList.remove("invalid");
            clearMessage();
        });
    });

    function renumberMembers() {
        if (!membersContainer) return;

        const cards = [
            ...membersContainer.querySelectorAll(".member-card")
        ];

        cards.forEach((card, index) => {
            card.dataset.member = String(index + 1);

            const heading = card.querySelector(
                ".member-card-header strong"
            );

            if (heading) {
                heading.textContent = `Integrante ${index + 1}`;
            }

            card.querySelectorAll("[name]").forEach(field => {
                const fieldName = field.name.match(/\[([^\]]+)\]$/);

                if (fieldName) {
                    field.name =
                        `members[${index}][${fieldName[1]}]`;
                }
            });

            const removeButton = card.querySelector(".remove-member");

            if (removeButton) {
                removeButton.disabled = cards.length === 1;
            }
        });

        memberCount = cards.length;
    }

    function createMemberCard() {
        const card = document.createElement("div");

        card.className = "member-card";
        card.innerHTML = `
            <div class="member-card-header">
                <strong>Integrante</strong>
                <button type="button" class="remove-member">
                    Eliminar
                </button>
            </div>

            <div class="form-group">
                <label>Nombre completo <span>*</span></label>
                <input
                    type="text"
                    name="members[][name]"
                    placeholder="Nombre y apellidos"
                    required>
            </div>

            <div class="form-grid">
                <div class="form-group">
                    <label>Año académico <span>*</span></label>
                    <select name="members[][grade]" required>
                        <option value="">Selecciona</option>
                        <option value="4">4.º año</option>
                        <option value="5">5.º año</option>
                        <option value="6">6.º año</option>
                    </select>
                </div>

                <div class="form-group">
                    <label>Grupo o salón <span>*</span></label>
                    <input
                        type="text"
                        name="members[][classroom]"
                        placeholder="Grupo"
                        required>
                </div>
            </div>
        `;

        return card;
    }

    addMemberButton?.addEventListener("click", () => {
        if (!membersContainer) return;

        if (memberCount >= 20) {
            showMessage(
                "Se alcanzó el límite provisional de integrantes."
            );
            return;
        }

        membersContainer.appendChild(createMemberCard());
        renumberMembers();
        clearMessage();
    });

    membersContainer?.addEventListener("click", event => {
        const button = event.target.closest(".remove-member");

        if (!button || button.disabled) return;

        button.closest(".member-card")?.remove();
        renumberMembers();
    });

    fileInput?.addEventListener("change", () => {
        const file = fileInput.files?.[0];

        if (fileName) {
            fileName.textContent = file
                ? `Archivo seleccionado: ${file.name}`
                : "No se ha seleccionado ningún archivo.";
        }
    });

    function getFormData() {
        const data = new FormData(form);
        const result = {};

        data.forEach((value, key) => {
            if (key.startsWith("members[")) return;
            if (value instanceof File) return;

            result[key] = value;
        });

        result.members = [
            ...membersContainer.querySelectorAll(".member-card")
        ].map(card => ({
            name: card.querySelector('[name$="[name]"]')?.value || "",
            grade: card.querySelector('[name$="[grade]"]')?.value || "",
            classroom:
                card.querySelector('[name$="[classroom]"]')?.value || ""
        }));

        return result;
    }

    reviewButton?.addEventListener("click", () => {
        const data = getFormData();

        const review = [
            `Proyecto: ${data.projectTitle || "Sin completar"}`,
            `Área: ${data.scientificArea || "Sin seleccionar"}`,
            `Líder: ${data.leaderName || "Sin completar"}`,
            `Correo: ${data.leaderEmail || "Sin completar"}`,
            `Integrantes adicionales: ${data.members.length}`,
            `Asesor: ${data.advisorName || "Sin completar"}`
        ].join("\n");

        window.alert(review);
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!validateStep()) return;

        if (!form.checkValidity()) {
            showMessage(
                "Revisa los campos obligatorios antes de continuar."
            );
            form.reportValidity();
            return;
        }

        if (!window.FeriaAPI?.isConfigured()) {
            showMessage(
                "La inscripción todavía no puede enviarse. " +
                "El servidor institucional debe configurarse primero.",
                "info"
            );
            return;
        }

        showMessage(
            "El formulario está preparado. La integración final " +
            "con el servidor se habilitará al completar el backend.",
            "info"
        );
    });

    renumberMembers();
    updateWordCounter();
    displayStep(1);
});
