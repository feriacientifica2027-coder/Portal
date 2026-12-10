
document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formExportacion");
    const mensaje = document.getElementById("mensajeExportacion");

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

    function escaparCSV(valor) {
        const texto = String(valor ?? "");
        return '"' + texto.replace(/"/g, '""') + '"';
    }

    function descargarCSV(datos, nombre) {
        if (!Array.isArray(datos) || datos.length === 0) {
            throw new Error("No hay registros para exportar.");
        }

        const columnas = [...new Set(
            datos.flatMap(registro => Object.keys(registro))
        )];

        const filas = [
            columnas.map(escaparCSV).join(","),
            ...datos.map(registro =>
                columnas.map(columna =>
                    escaparCSV(registro[columna])
                ).join(",")
            )
        ];

        const contenido = "\uFEFF" + filas.join("\r\n");
        const archivo = new Blob([contenido], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement("a");

        enlace.href = url;
        enlace.download = nombre;
        document.body.appendChild(enlace);
        enlace.click();
        enlace.remove();

        URL.revokeObjectURL(url);
    }

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        if (!verificarAdmin()) return;

        const filtros = {
            tipo: document.getElementById("tipoDatos").value,
            formato: document.getElementById("formato").value,
            estado: document.getElementById("estadoProyecto").value
        };

        mensaje.textContent = "Preparando exportación...";

        try {
            const resultado =
                await FeriaAPIExtendida.obtenerExportacion(filtros);

            const registros = Array.isArray(resultado)
                ? resultado
                : resultado.registros || [];

            const fecha = new Date().toISOString().slice(0, 10);
            const nombre = `feria-2027-${filtros.tipo}-${fecha}.csv`;

            descargarCSV(registros, nombre);

            mensaje.textContent =
                `Exportación generada: ${registros.length} registros.`;
        } catch (error) {
            mensaje.textContent = error.message;
        }
    });

    verificarAdmin();
});
