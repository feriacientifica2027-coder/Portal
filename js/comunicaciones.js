
document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formComunicacion");
    const tabla = document.getElementById("tablaComunicaciones");
    const estado = document.getElementById("mensajeEstado");

    let enviando = false;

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
        const nodo = document.createElement("span");
        nodo.textContent = String(valor ?? "");
        return nodo.innerHTML;
    };

    async function cargarHistorial() {
        try {
            const resultado =
                await FeriaOperacionesAPI.listarComunicaciones({});

            const datos = Array.isArray(resultado)
                ? resultado
                : resultado.comunicaciones || [];

            if (!datos.length) {
                tabla.innerHTML =
                    "<tr><td colspan='5'>No hay comunicaciones.</td></tr>";
                return;
            }

            tabla.innerHTML = datos.map(item => `
                <tr>
                    <td>${escapar(item.destinatario)}</td>
                    <td>${escapar(item.asunto)}</td>
                    <td>${escapar(item.tipo)}</td>
                    <td>${escapar(item.estado)}</td>
                    <td>${escapar(item.fecha || "—")}</td>
                </tr>
            `).join("");
        } catch (error) {
            tabla.innerHTML =
                "<tr><td colspan='5'>Error al cargar el historial.</td></tr>";
            console.error(error);
        }
    }

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        if (enviando || !verificarAdmin()) return;

        const datos = {
            destinatario:
                document.getElementById("destinatario").value.trim(),
            asunto:
                document.getElementById("asunto").value.trim(),
            tipo:
                document.getElementById("tipo").value,
            mensaje:
                document.getElementById("mensaje").value.trim()
        };

        if (!datos.destinatario || !datos.asunto ||
            !datos.tipo || !datos.mensaje) {
            estado.textContent = "Completa todos los campos.";
            return;
        }

        enviando = true;
        estado.textContent = "Procesando envío...";

        try {
            await FeriaOperacionesAPI.enviarComunicacion(datos);

            estado.textContent =
                "Solicitud de envío procesada correctamente.";
            formulario.reset();
            await cargarHistorial();
        } catch (error) {
            estado.textContent = error.message;
        } finally {
            enviando = false;
        }
    });

    if (verificarAdmin()) cargarHistorial();
});
