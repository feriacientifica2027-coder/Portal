
// =========================================================
// FERIA CIENTÍFICA 2027
// Lectura QR y control de asistencia
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
    const video = document.querySelector("#qr-video");
    const placeholder = document.querySelector("#scanner-placeholder");

    const startButton = document.querySelector("#start-scanner");
    const stopButton = document.querySelector("#stop-scanner");

    const manualForm = document.querySelector("#manual-attendance-form");
    const manualInput = document.querySelector("#manual-identity");

    const resultBox = document.querySelector("#attendance-result");
    const confirmation = document.querySelector("#attendance-confirmation");
    const studentText = document.querySelector("#attendance-student");
    const projectText = document.querySelector("#attendance-project");
    const confirmButton = document.querySelector("#confirm-attendance");

    let stream = null;
    let detector = null;
    let scanning = false;
    let scanPending = false;
    let validatedRecord = null;

    const rawSession = sessionStorage.getItem("feria_session");

    function getSession() {
        try {
            return rawSession ? JSON.parse(rawSession) : null;
        } catch {
            return null;
        }
    }

    function showResult(text, type = "info") {
        if (!resultBox) return;

        resultBox.textContent = text;
        resultBox.className = `attendance-result ${type}`;
    }

    function stopCamera() {
        scanning = false;

        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }

        if (video) video.srcObject = null;

        if (startButton) startButton.disabled = false;
        if (stopButton) stopButton.disabled = true;

        if (placeholder) placeholder.hidden = false;
    }

    async function startCamera() {
        if (!navigator.mediaDevices?.getUserMedia) {
            showResult(
                "Este navegador no permite acceder a la cámara.",
                "error"
            );
            return;
        }

        if (!("BarcodeDetector" in window)) {
            showResult(
                "Este navegador no dispone de un lector QR integrado. " +
                "Utiliza un navegador compatible o el método manual.",
                "error"
            );
            return;
        }

        try {
            detector = new BarcodeDetector({
                formats: ["qr_code"]
            });

            stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: { ideal: "environment" }
                },
                audio: false
            });

            video.srcObject = stream;
            await video.play();

            scanning = true;
            startButton.disabled = true;
            stopButton.disabled = false;

            if (placeholder) placeholder.hidden = true;

            showResult("Escáner activo. Presenta el código QR.", "info");

            scanFrame();

        } catch (error) {
            stopCamera();

            showResult(
                error.message ||
                "No fue posible activar la cámara.",
                "error"
            );
        }
    }

    async function scanFrame() {
        if (!scanning || !video || scanPending) return;

        if (video.readyState >= 2) {
            try {
                const codes = await detector.detect(video);

                if (codes.length > 0 && codes[0].rawValue) {
                    scanPending = true;
                    stopCamera();

                    await validateIdentity(codes[0].rawValue);
                    scanPending = false;
                    return;
                }
            } catch (error) {
                console.error("Error al leer QR:", error);
            }
        }

        if (scanning) {
            requestAnimationFrame(scanFrame);
        }
    }

    async function validateIdentity(identifier) {
        confirmation.hidden = true;
        validatedRecord = null;

        if (!window.FeriaAPI?.isConfigured()) {
            showResult(
                "El servidor todavía no está configurado. " +
                "No se ha registrado ninguna asistencia.",
                "error"
            );
            return;
        }

        const session = getSession();

        if (!session?.token ||
            !["admin", "evaluator"].includes(session.role)) {
            showResult(
                "No tienes autorización para registrar asistencia.",
                "error"
            );
            window.location.replace("acceso.html");
            return;
        }

        showResult("Validando identificación...", "info");

        try {
            const response = await window.FeriaAPI.registrarAsistencia(
                session.token,
                {
                    identifier,
                    mode: "validate"
                }
            );

            if (!response?.valid) {
                showResult(
                    response?.message ||
                    "No se pudo validar la identificación.",
                    "error"
                );
                return;
            }

            validatedRecord = {
                validationId: response.validationId
            };

            studentText.textContent =
                `Estudiante: ${response.studentName || "Validado"}`;

            projectText.textContent =
                `Proyecto: ${response.projectTitle || "No asignado"}`;

            confirmation.hidden = false;

            showResult(
                "Identificación validada. Confirma el registro.",
                "success"
            );

        } catch (error) {
            showResult(
                error.message || "Error durante la validación.",
                "error"
            );
        }
    }

    async function confirmAttendance() {
        if (!validatedRecord) {
            showResult("Primero debes validar una identificación.", "error");
            return;
        }

        const session = getSession();

        if (!session?.token) {
            showResult("La sesión no es válida.", "error");
            return;
        }

        confirmButton.disabled = true;

        try {
            const response = await window.FeriaAPI.registrarAsistencia(
                session.token,
                {
                    validationId: validatedRecord.validationId,
                    mode: "confirm"
                }
            );

            showResult(
                response?.message || "Asistencia registrada.",
                "success"
            );

            confirmation.hidden = true;
            validatedRecord = null;

            if (manualInput) manualInput.value = "";

        } catch (error) {
            showResult(
                error.message || "No se pudo registrar la asistencia.",
                "error"
            );
        } finally {
            confirmButton.disabled = false;
        }
    }

    startButton?.addEventListener("click", startCamera);
    stopButton?.addEventListener("click", stopCamera);

    manualForm?.addEventListener("submit", event => {
        event.preventDefault();

        const value = manualInput.value.trim();

        if (!value) {
            showResult("Introduce un dato de identificación.", "error");
            return;
        }

        validateIdentity(value);
    });

    confirmButton?.addEventListener("click", confirmAttendance);

    window.addEventListener("pagehide", stopCamera);

    const session = getSession();

    if (!session?.token ||
        !["admin", "evaluator"].includes(session.role)) {
        showResult(
            "Inicia sesión con una cuenta autorizada para utilizar este módulo.",
            "error"
        );

        startButton.disabled = true;
        manualInput.disabled = true;
        return;
    }

    if (!window.FeriaAPI?.isConfigured()) {
        showResult(
            "El módulo está preparado, pero falta conectar el backend.",
            "info"
        );
    }
});
