
document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById("formHistorial");
    const lista = document.getElementById("listaHistorial");
    const mensaje = document.getElementById("mensajeHistorial");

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

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        if (!verificarAdmin()) return;

        const filtros = {
            codigoProyecto:
                document.getElementById("codigoProyecto").value.trim(),
            tipo:
                document.getElementById("tipoEvento").value
        };

        if (!filtros.codigoProyecto) {
            mensaje.textContent = "Introduce un código válido.";
            return;
        }

        lista.textContent = "Consultando historial...";
        mensaje.textContent = "";

        try {
            const resultado =
                await FeriaAPIExtendida.listarHistorial(filtros);

            const eventos = Array.isArray(resultado)
                ? resultado
                : resultado.eventos || [];

            if (!eventos.length) {
                lista.textContent =
                    "No se encontraron eventos para este proyecto.";
                return;
            }

            lista.innerHTML = eventos.map(evento => `
                <article class="historial-evento">
                    <div class="historial-fecha">
                        ${escapar(evento.fecha)}
                    </div>
                    <div>
                        <h3>${escapar(evento.tipo)}</h3>
                        <p>${escapar(evento.descripcion)}</p>
                        <small>
                            Responsable: ${escapar(evento.usuario || "Sistema")}
                        </small>
                    </div>
                </article>
            `).join("");
        } catch (error) {
            lista.textContent = "No se pudo consultar el historial.";
            mensaje.textContent = error.message;
        }
    });

    verificarAdmin();
});
