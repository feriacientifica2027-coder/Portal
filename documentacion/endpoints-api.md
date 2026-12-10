
# Feria Científica 2027
## Contrato inicial de comunicación API

El frontend se comunicará con Google Apps Script mediante solicitudes HTTP.

La URL del servicio se configurará en:

`js/config.js`

## Formato general

Solicitud:
- action: nombre de la operación.
- payload: información requerida.

Respuesta satisfactoria:

```json
{
  "success": true,
  "message": "Operación completada",
  "data": {}
}
```

Respuesta de error:

```json
{
  "success": false,
  "message": "No fue posible completar la operación"
}
```

## Operaciones públicas

### obtenerConfiguracion
Devuelve parámetros públicos de la edición.

### obtenerAreas
Devuelve las áreas científicas activas.

### registrarProyecto
Registra una nueva inscripción.

Datos previstos:
- areaId
- titulo
- tipo
- turno
- laboratorio
- resumen
- lider
- integrantes
- asesor
- declaracionVeracidad
- aceptaCondiciones

El backend debe:
1. Validar todos los campos.
2. Comprobar la edición activa.
3. Generar un código único.
4. Registrar el proyecto y sus relaciones.
5. Guardar la fecha y hora.
6. Registrar la acción en auditoría.
7. Enviar el correo de confirmación.

### consultarProyecto
Recibe:
- codigo
- correo

Solo debe devolver información autorizada para el participante.

## Operaciones privadas

Todas deben requerir una sesión válida y comprobar el rol en el servidor.

### iniciarSesion
Autentica un usuario interno.

### cerrarSesion
Invalida la sesión.

### obtenerPanel
Devuelve estadísticas según el rol.

### obtenerProyectos
Devuelve proyectos autorizados para el usuario.

### registrarEvaluacion
Guarda una evaluación y sus puntuaciones.

### registrarAsistencia
Valida la identidad y registra asistencia.

### obtenerUsuarios
Operación exclusiva de administración.

### gestionarAreas
Permite administrar las áreas científicas.

### obtenerReportes
Genera información estadística autorizada.

## Consideraciones importantes

- El frontend nunca debe decidir si un usuario tiene permisos.
- El backend debe validar cada operación sensible.
- No devolver credenciales ni hashes al frontend.
- No exponer datos personales de participantes en consultas públicas.
- No aceptar puntuaciones arbitrarias fuera de los criterios oficiales.
- No almacenar fotografías de documentos de identidad.
- Registrar errores y operaciones importantes en auditoría.

## Estado de implementación

Este documento define el contrato inicial. Los nombres de acciones y estructuras deben mantenerse sincronizados entre `js/api.js` y el backend `Code.gs`.

La implementación del backend se realizará al final del desarrollo de los archivos del proyecto.
