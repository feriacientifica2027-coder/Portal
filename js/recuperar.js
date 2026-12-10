
document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formRecuperacion");
    const mensaje = document.getElementById("mensajeRecuperacion");
    const boton = formulario.querySelector("button[type='submit']");

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        const correo =
            document.getElementById("correo").value.trim();

        if (!correo) {
            mensaje.textContent = "Introduce tu correo electrónico.";
            return;
        }

        boton.disabled = true;
        mensaje.textContent = "Procesando solicitud...";

        try {
            await FeriaAPIExtendida.solicitarRecuperacion(correo);

            /*
             * Mensaje uniforme para evitar revelar si una cuenta existe.
             * El servidor debe generar y enviar un enlace temporal,
             * de un solo uso y con expiración.
             */
            mensaje.textContent =
                "Si el correo corresponde a una cuenta registrada, " +
                "recibirás instrucciones para continuar.";
            formulario.reset();
        } catch (error) {
            /*
             * No se muestran detalles internos del servidor.
             */
            mensaje.textContent =
                "No fue posible procesar la solicitud. Inténtalo más tarde.";
            console.error(error);
        } finally {
            boton.disabled = false;
        }
    });
});
