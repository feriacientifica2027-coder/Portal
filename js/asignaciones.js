
document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formAsignacion");
    const tabla = document.getElementById("tablaAsignaciones");
    const mensaje = document.getElementById("mensajeAsignacion");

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

    const escapar = valor => {
        const elemento = document.createElement("span");
        elemento.textContent = String(valor ?? "");
        return elemento.innerHTML;
    };

    async function cargarAsignaciones() {
        tabla.innerHTML = "<tr><td colspan='4'>Cargando...</td></tr>";

        try {
            const resultado =
                await FeriaOperacionesAPI.listarAsignaciones();

            const datos = Array.isArray(resultado)
                ? resultado
                : resultado.asignaciones || [];

            if (!datos.length) {
                tabla.innerHTML =
                    "<tr><td colspan='4'>No hay asignaciones.</td></tr>";
                return;
            }

            tabla.innerHTML = datos.map(item => `
                <tr>
                    <td>${escapar(item.codigoProyecto)}</td>
                    <td>${escapar(item.evaluador)}</td>
                    <td>${escapar(item.estado || "Activa")}</td>
                    <td>${escapar(item.fecha || "—")}</td>
                </tr>
            `).join("");
        } catch (error) {
            tabla.innerHTML =
                "<tr><td colspan='4'>No se pudieron cargar los datos.</td></tr>";
            console.error(error);
        }
    }

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        if (!verificarAdmin()) return;

        const datos = {
            codigoProyecto:
                formulario.proyecto.value.trim(),
            evaluador:
                formulario.evaluador.value.trim(),
            observacion:
                formulario.observacion.value.trim()
        };

        if (!datos.codigoProyecto || !datos.evaluador) {
            mensaje.textContent = "Completa los campos obligatorios.";
            return;
        }

        mensaje.textContent = "Guardando asignación...";

        try {
            await FeriaOperacionesAPI.guardarAsignacion(datos);

            mensaje.textContent = "Asignación registrada correctamente.";
            formulario.reset();
            await cargarAsignaciones();
        } catch (error) {
            mensaje.textContent = error.message;
        }
    });

    if (verificarAdmin()) cargarAsignaciones();
});
