
// =========================================================
// FERIA CIENTÍFICA 2027
// Validaciones reutilizables
// =========================================================

window.FeriaValidaciones = (() => {
    "use strict";

    function requerido(value) {
        return String(value ?? "").trim().length > 0;
    }

    function correoValido(value) {
        const email = String(value ?? "").trim();

        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function correosCoinciden(first, second) {
        return String(first ?? "").trim().toLowerCase() ===
            String(second ?? "").trim().toLowerCase();
    }

    function contarPalabras(value) {
        const text = String(value ?? "").trim();

        if (!text) return 0;

        return text.split(/\s+/).length;
    }

    function longitudMaxima(value, maximum) {
        return String(value ?? "").trim().length <= maximum;
    }

    function extensionPermitida(file, extensions) {
        if (!file) return false;

        const name = file.name.toLowerCase();

        return extensions.some(extension =>
            name.endsWith(extension.toLowerCase())
        );
    }

    function validarArchivo(file, options = {}) {
        if (!file) {
            return {
                valid: true,
                message: ""
            };
        }

        const allowed = options.extensions || [];
        const maxBytes = options.maxBytes || 0;

        if (allowed.length &&
            !extensionPermitida(file, allowed)) {
            return {
                valid: false,
                message: "El formato del archivo no está permitido."
            };
        }

        if (maxBytes > 0 && file.size > maxBytes) {
            return {
                valid: false,
                message: "El archivo supera el tamaño permitido."
            };
        }

        return {
            valid: true,
            message: ""
        };
    }

    function validarResumen(value, maximumWords = 250) {
        const count = contarPalabras(value);

        return {
            valid: count <= maximumWords,
            words: count,
            message: count > maximumWords
                ? `El resumen supera el máximo de ${maximumWords} palabras.`
                : ""
        };
    }

    return Object.freeze({
        requerido,
        correoValido,
        correosCoinciden,
        contarPalabras,
        longitudMaxima,
        extensionPermitida,
        validarArchivo,
        validarResumen
    });
})();
