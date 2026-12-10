
// =========================================================
// FERIA CIENTÍFICA 2027
// Configuración general del frontend
// =========================================================

window.FERIA_CONFIG = Object.freeze({
    nombre: "Feria Científica 2027",
    institucion: "Instituto Benigno Jiménez Garay",
    edicion: 2027,

    // Se completará cuando publiquemos el backend.
    // No inventar ni colocar aquí claves privadas.
    backendUrl: "",

    // Límites preliminares de interfaz.
    // Los límites oficiales deberán configurarse en el backend.
    resumenMaxPalabras: 250,

    // Opciones institucionales pendientes de validación.
    opciones: {
        jornadas: ["matutina", "vespertina"],
        grados: ["4", "5", "6"],
        estadosProyecto: [
            "Recibido",
            "En revisión",
            "Corrección solicitada",
            "Aprobado",
            "Rechazado"
        ]
    },

    rutas: {
        inicio: "index.html",
        convocatoria: "convocatoria.html",
        inscripcion: "inscripcion.html",
        areas: "areas.html",
        proceso: "proceso.html",
        contacto: "contacto.html",
        consulta: "consulta.html",
        acceso: "acceso.html",
        administrador: "panel-admin.html",
        evaluador: "panel-evaluador.html"
    }
});
