
document.addEventListener("DOMContentLoaded", () => {
    const codigoInput = document.getElementById("codigoProyecto");
    const botonBuscar = document.getElementById("buscarProyecto");
    const informacion = document.getElementById("informacionProyecto");
    const criteriosContenedor =
        document.getElementById("criteriosEvaluacion");
    const formulario = document.getElementById("formEvaluacion");
    const botonGuardar = document.getElementById("guardarEvaluacion");
    const mensaje = document.getElementById("mensajeEvaluacion");

    let proyectoActual = null;
    let criteriosActuales = [];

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

    if (!sesion.token || sesion.rol !== "evaluador") {
        window.location.href = "acceso.html";
        return;
    }

    const escapar = valor => {
        const elemento = document.createElement("span");
        elemento.textContent = String(valor ?? "");
        return elemento.innerHTML;
    };

    async function buscar() {
        const codigo = codigoInput.value.trim();

        if (!codigo) {
            mensaje.textContent = "Introduce un código de proyecto.";
            return;
        }

        informacion.textContent = "Consultando proyecto...";
        criteriosContenedor.innerHTML = "";
        botonGuardar.disabled = true;
        proyectoActual = null;

        try {
            const resultado =
                await FeriaOperacionesAPI.obtenerEvaluacion(codigo);

            proyectoActual = resultado.proyecto;
            criteriosActuales = resultado.criterios || [];

            if (!proyectoActual) {
                throw new Error("No se encontró el proyecto asignado.");
            }

            informacion.innerHTML = `
                <p><strong>Proyecto:</strong>
                    ${escapar(proyectoActual.titulo)}</p>
                <p><strong>Código:</strong>
                    ${escapar(proyectoActual.codigo)}</p>
                <p><strong>Área:</strong>
                    ${escapar(proyectoActual.area)}</p>
            `;

            if (!criteriosActuales.length) {
                criteriosContenedor.textContent =
                    "No hay criterios oficiales configurados.";
                return;
            }

            criteriosContenedor.innerHTML =
                criteriosActuales.map((criterio, indice) => `
                    <div class="criterio-item">
                        <h3>${escapar(criterio.nombre)}</h3>
                        <p>${escapar(criterio.descripcion)}</p>

                        <label for="criterio-${indice}">
                            Puntuación máxima:
                            ${escapar(criterio.maximo)}
                        </label>

                        <input
                            id="criterio-${indice}"
                            type="number"
                            min="0"
                            max="${Number(criterio.maximo)}"
                            step="any"
                            data-criterio-id="${escapar(criterio.id)}"
                            required
                        >
                    </div>
                `).join("");

            botonGuardar.disabled = false;
        } catch (error) {
            informacion.textContent = error.message;
            criteriosActuales = [];
        }
    }

    botonBuscar.addEventListener("click", buscar);

    formulario.addEventListener("submit", async evento => {
        evento.preventDefault();

        if (!proyectoActual || !criteriosActuales.length) return;

        const puntuaciones = [];
        let valido = true;

        criteriosActuales.forEach((criterio, indice) => {
            const campo =
                document.getElementById(`criterio-${indice}`);

            const valor = Number(campo.value);
            const maximo = Number(criterio.maximo);

            if (
                campo.value.trim() === "" ||
                !Number.isFinite(valor) ||
                valor < 0 ||
                valor > maximo
            ) {
                valido = false;
            }

            puntuaciones.push({
                criterioId: criterio.id,
                puntuacion: valor
            });
        });

        if (!valido) {
            mensaje.textContent =
                "Verifica que todas las puntuaciones estén dentro del rango permitido.";
            return;
        }

        const datos = {
            codigoProyecto: proyectoActual.codigo,
            puntuaciones,
            observaciones:
                document.getElementById("observaciones").value.trim(),
            recomendacion:
                document.getElementById("recomendacion").value
        };

        botonGuardar.disabled = true;
        mensaje.textContent = "Guardando evaluación...";

        try {
            await FeriaOperacionesAPI.guardarEvaluacion(datos);

            mensaje.textContent =
                "Evaluación enviada correctamente.";
            formulario.reset();
            criteriosContenedor.innerHTML =
                "<p>Evaluación registrada.</p>";
            proyectoActual = null;
            botonGuardar.disabled = true;
        } catch (error) {
            mensaje.textContent = error.message;
            botonGuardar.disabled = false;
        }
    });
});
