
document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formBuscarDocumentos");
    const tabla = document.getElementById("tablaDocumentos");
    const mensaje = document.getElementById("mensajeDocumentos");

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

    async function cargarDocumentos(codigo) {
        tabla.innerHTML =
            "<tr><td colspan='4'>Consultando...</td></tr>";

        try {
            const resultado =
                await FeriaAPIExtendida.listarDocumentos(codigo);

            const documentos = Array.isArray(resultado)
                ? resultado
                : resultado.documentos || [];

            if (!documentos.length) {
                tabla.innerHTML =
                    "<tr><td colspan='4'>No hay documentos registrados.</td></tr>";
                return;
            }

            tabla.innerHTML = documentos.map(documento => `
                <tr>
                    <td>${escapar(documento.nombre)}</td>
                    <td>${escapar(documento.tipo)}</td>
                    <td>${escapar(documento.fecha || "—")}</td>
                    <td>
                        <button type="button"
                            data-documento="${escapar(documento.id)}">
                            Consultar
                        </button>
                    </td>
                </tr>
            `).join("");
        } catch (error) {
            tabla.innerHTML =
                "<tr><td colspan='4'>No se pudieron consultar los documentos.</td></tr>";
            mensaje.textContent = error.message;
        }
    }

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();

        if (!verificarAdmin()) return;

        const codigo =
            document.getElementById("codigoProyecto").value.trim();

        if (codigo) cargarDocumentos(codigo);
    });

    tabla.addEventListener("click", async evento => {
        const boton = evento.target.closest("[data-documento]");
        if (!boton || !verificarAdmin()) return;

        boton.disabled = true;
        mensaje.textContent = "Validando acceso al documento...";

        try {
            const resultado =
                await FeriaAPIExtendida.obtenerDocumento(
                    boton.dataset.documento
                );

            if (!resultado.url) {
                throw new Error("El servidor no proporcionó un enlace válido.");
            }

            const url = new URL(resultado.url);

            if (url.protocol !== "https:") {
                throw new Error("El enlace del documento no es seguro.");
            }

            window.open(url.href, "_blank", "noopener,noreferrer");
            mensaje.textContent = "Documento autorizado.";
        } catch (error) {
            mensaje.textContent = error.message;
        } finally {
            boton.disabled = false;
        }
    });

    verificarAdmin();
});
