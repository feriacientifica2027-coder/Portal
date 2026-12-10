
# Feria Científica 2027
## Estructura de la base de datos

La base de datos utilizará Google Sheets como almacenamiento inicial.
Cada hoja representa una entidad del sistema.

## 1. Ediciones
- edicion_id
- nombre
- anio
- fecha_inicio
- fecha_cierre
- estado
- creado_en

## 2. Proyectos
- proyecto_id
- codigo
- edicion_id
- titulo
- tipo
- area_id
- turno
- laboratorio
- resumen
- estado
- registrado_en
- actualizado_en

## 3. Inscripciones
- inscripcion_id
- proyecto_id
- lider_id
- asesor_id
- fecha_envio
- declaracion_veracidad
- acepta_condiciones

## 4. Estudiantes
- estudiante_id
- nombre_completo
- correo
- grado
- grupo
- creado_en

## 5. Integrantes
- integrante_id
- proyecto_id
- estudiante_id
- tipo_integrante

## 6. Asesores
- asesor_id
- nombre_completo
- correo
- activo

## 7. Areas
- area_id
- nombre
- descripcion
- activa
- orden

## 8. Usuarios
- usuario_id
- nombre
- correo
- hash_credencial
- activo
- creado_en

## 9. Roles
- rol_id
- usuario_id
- rol
- edicion_id

Roles iniciales:
- administrador
- evaluador

## 10. Evaluaciones
- evaluacion_id
- proyecto_id
- evaluador_id
- edicion_id
- puntuacion_total
- observaciones
- estado
- evaluado_en

## 11. Criterios
- criterio_id
- nombre
- descripcion
- puntuacion_maxima
- orden
- edicion_id

Los criterios y sus puntuaciones deben proceder del instrumento oficial aprobado.

## 12. Asistencia
- asistencia_id
- proyecto_id
- estudiante_id
- validado_por
- fecha_hora
- estado

No almacenar fotografías de documentos de identidad ni códigos QR completos.

## 13. Correos
- correo_id
- destinatario
- asunto
- tipo
- estado_envio
- fecha_envio
- referencia

No guardar contraseñas ni credenciales en esta hoja.

## 14. Auditoria
- auditoria_id
- usuario_id
- accion
- entidad
- entidad_id
- fecha_hora
- resultado

## 15. Configuracion
- configuracion_id
- clave
- valor
- descripcion
- actualizado_en

---

## Relaciones principales

- Una edición puede contener muchos proyectos.
- Un proyecto pertenece a una edición.
- Un proyecto tiene un líder y puede tener varios integrantes.
- Un proyecto tiene un asesor.
- Un proyecto pertenece a un área científica.
- Un proyecto puede tener varias evaluaciones.
- Una evaluación pertenece a un evaluador.
- La asistencia relaciona un estudiante con un proyecto.
- Las acciones administrativas relevantes deben registrarse en auditoría.

## Reglas de integridad

1. El código de proyecto debe ser único.
2. Los identificadores internos no deben depender del número de fila.
3. Las operaciones sensibles deben validarse en el servidor.
4. Los roles deben verificarse en el backend.
5. Los datos personales solo deben mostrarse a usuarios autorizados.
6. No almacenar imágenes de cédulas.
7. No permitir evaluaciones fuera de la edición correspondiente.
8. Los criterios de evaluación deben ser configurables.
