
document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formConfiguracion");
    const mensaje = document.getElementById("mensajeConfiguracion");

    function verificarAdmin() {
        try {
            const sesion = JSON.parse(
                sessionStorage.getItem("feria_session") || "{}"
            );

            if (!sesion.token || sesion.rol !== "admin") {
                window.location.href = "acceso.html";
                return false;
            }

            return true;
        } catch {
            window.location.href = "acceso.html";
            return false;
        }
    }

    async function cargarConfiguracion() {
        try {
            const resultado =
                await FeriaOperacionesAPI.obtenerConfiguracion();

            const datos = resultado.configuracion || resultado;

            formulario.nombre.value = datos.nombre || "";
            formulario.institucion.value = datos.institucion || "";
            formulario.edicion.value = datos.edicion || "";
            formulario.correo.value = datos.correo || "";
            formulario.estado.value =
                datos.estado || "preparacion";
        } catch (error) {
            mensaje.textContent =
                "No se pudo cargar la configuración: " + error.message;
        }
    }

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        if (!verificarAdmin()) return;

        const datos = {
            nombre: formulario.nombre.value.trim(),
            institucion: formulario.institucion.value.trim(),
            edicion: formulario.edicion.value.trim(),
            correo: formulario.correo.value.trim(),
            estado: formulario.estado.value
        };

        if (!datos.nombre || !datos.institucion || !datos.edicion) {
            mensaje.textContent =
                "Completa los datos obligatorios.";
            return;
        }

        mensaje.textContent = "Guardando cambios...";

        try {
            await FeriaOperacionesAPI.guardarConfiguracion(datos);

            mensaje.textContent =
                "Configuración actualizada correctamente.";
        } catch (error) {
            mensaje.textContent = error.message;
        }
    });

    if (verificarAdmin()) cargarConfiguracion();
});
