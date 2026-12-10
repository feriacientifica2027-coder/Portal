
document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formFiltros");
    const tabla = document.getElementById("tablaAuditoria");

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

    async function consultar(filtros = {}) {
        tabla.innerHTML =
            "<tr><td colspan='5'>Consultando...</td></tr>";

        try {
            const resultado =
                await FeriaOperacionesAPI.listarAuditoria(filtros);

            const registros = Array.isArray(resultado)
                ? resultado
                : resultado.registros || [];

            if (!registros.length) {
                tabla.innerHTML =
                    "<tr><td colspan='5'>No hay registros.</td></tr>";
                return;
            }

            tabla.innerHTML = registros.map(item => `
                <tr>
                    <td>${escapar(item.fecha)}</td>
                    <td>${escapar(item.usuario)}</td>
                    <td>${escapar(item.accion)}</td>
                    <td>${escapar(item.descripcion)}</td>
                    <td>${escapar(item.referencia || "—")}</td>
                </tr>
            `).join("");
        } catch (error) {
            tabla.innerHTML =
                "<tr><td colspan='5'>No se pudo consultar la auditoría.</td></tr>";
            console.error(error);
        }
    }

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();

        consultar({
            accion: document.getElementById("tipoAccion").value,
            desde: document.getElementById("fechaDesde").value,
            hasta: document.getElementById("fechaHasta").value
        });
    });

    if (verificarAdmin()) consultar();
});
