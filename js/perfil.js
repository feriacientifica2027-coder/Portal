
document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formPerfil");
    const mensaje = document.getElementById("mensajePerfil");

    function obtenerSesion() {
        try {
            return JSON.parse(
                sessionStorage.getItem("feria_session") || "{}"
            );
        } catch {
            return {};
        }
    }

    const sesion = obtenerSesion();

    if (!sesion.token) {
        window.location.href = "acceso.html";
        return;
    }

    async function cargarPerfil() {
        try {
            const resultado =
                await FeriaAPIExtendida.obtenerPerfil();

            const perfil = resultado.perfil || resultado;

            formulario.nombre.value = perfil.nombre || "";
            formulario.correo.value = perfil.correo || "";
            formulario.rol.value = perfil.rol || "";
            formulario.telefono.value = perfil.telefono || "";
        } catch (error) {
            mensaje.textContent =
                "No se pudo cargar el perfil: " + error.message;
        }
    }

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        const datos = {
            nombre: formulario.nombre.value.trim(),
            telefono: formulario.telefono.value.trim()
        };

        if (!datos.nombre) {
            mensaje.textContent = "El nombre es obligatorio.";
            return;
        }

        mensaje.textContent = "Actualizando perfil...";

        try {
            await FeriaAPIExtendida.actualizarPerfil(datos);
            mensaje.textContent =
                "Perfil actualizado correctamente.";
        } catch (error) {
            mensaje.textContent = error.message;
        }
    });

    cargarPerfil();
});
