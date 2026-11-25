# Manual de usuario — AquaSelect

**Plataforma:** AquaSelect · AquaChile  
**Versión:** 1.0  
**Propósito:** orientar al equipo de reclutamiento y evaluación en el uso de la plataforma.

> Este manual describe la operación funcional de la aplicación. Para la entrega final, incorporar las capturas reales indicadas en cada sección y utilizar exclusivamente usuarios, postulantes y CV ficticios.

## 1. Acceso al sistema

1. Abrir la dirección web de AquaSelect.
2. Seleccionar **Acceso equipo** o ingresar a `/login`.
3. Escribir el correo institucional y la contraseña asignada.
4. Presionar **Iniciar sesión**.

La plataforma reconoce dos perfiles:

- **Analista de Reclutamiento:** administra candidatos, solicitudes, evaluadores y vacantes.
- **Profesional Evaluador:** consulta sus solicitudes asignadas, registra evaluaciones y revisa los antecedentes autorizados.

**Captura requerida:** pantalla de inicio de sesión y panel principal con un usuario de prueba.

## 2. Panel principal y seguimiento

Después de iniciar sesión se presenta el panel correspondiente al rol. El dashboard resume información y permite revisar las solicitudes visibles para el usuario.

El listado de solicitudes permite:
- Buscar registros.
- Filtrar por estado.
- Acotar por fecha de inicio y fecha de fin.
- Consultar el detalle de una solicitud.
- Al analista, editar o eliminar solicitudes.
- Al evaluador, consultar sus solicitudes asignadas.

Los estados utilizados son **Pendiente**, **En proceso** y **Finalizada**.

**Captura requerida:** dashboard y listado de solicitudes con filtros aplicados.

## 3. Administración de candidatos

Disponible para el Analista de Reclutamiento.

1. Entrar a **Candidatos**.
2. Consultar el listado o utilizar la búsqueda.
3. Seleccionar la acción para crear un candidato o editar uno existente.
4. Completar los datos solicitados y guardar.

El sistema valida los campos obligatorios antes de guardar los cambios.

**Captura requerida:** listado de candidatos y formulario de edición.

## 4. Administración de solicitudes

Disponible para el Analista de Reclutamiento.

1. Entrar a **Solicitudes**.
2. Seleccionar la opción para crear una solicitud.
3. Elegir el candidato, cargo, familia, responsable y antecedentes requeridos.
4. Guardar la solicitud.
5. Consultar el registro en el listado.

El analista puede actualizar los datos de la solicitud, reasignar al responsable o eliminarla cuando corresponda.

**Captura requerida:** formulario de nueva solicitud y solicitud guardada.

## 5. Evaluación psicolaboral

Disponible para el Profesional Evaluador asignado.

1. Entrar a **Mis solicitudes**.
2. Abrir una solicitud asignada al usuario.
3. Revisar los antecedentes del candidato y del cargo.
4. Registrar fecha de evaluación, estado, resultado y observaciones.
5. Guardar la evaluación.

Una solicitud finalizada queda disponible en modo de solo lectura. El evaluador no puede editar solicitudes que no estén asignadas a su usuario.

**Captura requerida:** detalle de solicitud y formulario de evaluación con datos ficticios.

## 6. Asistente de inteligencia artificial

Desde el flujo de evaluación se puede utilizar el asistente para comparar un CV con los requisitos de un cargo.

1. Ingresar el cargo y sus requisitos.
2. Seleccionar un archivo PDF ficticio.
3. Presionar **Analizar con IA**.
4. Revisar el resumen, el puntaje orientativo y las preguntas sugeridas.

La IA es una herramienta de apoyo. No toma decisiones de contratación ni descarta postulantes. La revisión humana es obligatoria.

**Privacidad:** el análisis procesa el texto del PDF mediante un proveedor externo de IA. Para pruebas y demostraciones utilizar solamente CV ficticios, sin información personal real ni datos sensibles.

**Captura requerida:** resultado de análisis de un CV ficticio.

## 7. Administración de vacantes

Disponible para el Analista de Reclutamiento.

1. Entrar a **Vacantes**.
2. Seleccionar **Nueva vacante** o editar una existente.
3. Completar cargo, área/familia, ubicación, modalidad, jornada, contrato, salario, cupos, descripción, responsabilidades, requisitos y beneficios.
4. Guardar como **Borrador** o **Publicada**.
5. Utilizar las acciones del listado para publicar, despublicar, editar o eliminar.

Una vacante publicada queda visible en el portal público. Al cambiar un borrador a publicada, se registra la fecha de publicación.

**Captura requerida:** formulario de administración con cupos y listado de vacantes publicadas.

## 8. Portal público y postulación

El portal de oportunidades no requiere iniciar sesión.

1. Abrir **Oportunidades**.
2. Buscar vacantes por palabras clave.
3. Aplicar filtros por familia, tipo de cargo, ubicación o modalidad.
4. Abrir una vacante para consultar su detalle.
5. Presionar **Postular**.
6. Completar los datos solicitados y adjuntar un CV PDF ficticio de hasta 5 MB.
7. Confirmar la postulación.

El sistema registra la postulación y almacena el documento en el bucket privado `aquaselect-cvs` de Supabase Storage. El registro del CV queda asociado al candidato y a la postulación.

**Captura requerida:** portal público con filtros, detalle de vacante, formulario y confirmación de postulación.

## 9. Consulta segura del CV

- El Analista de Reclutamiento puede consultar los CV desde las solicitudes.
- El Profesional Evaluador puede consultar el CV cuando es responsable de esa solicitud.
- Los documentos se recuperan desde el backend autenticado; el navegador no recibe la clave privilegiada de Supabase.
- Los CV se almacenan en un bucket privado y no se exponen como enlaces públicos.

**Captura requerida:** detalle de solicitud con la acción para abrir o descargar el CV ficticio.

## 10. Cierre de sesión

Seleccionar **Cerrar sesión** en la navegación de la aplicación. El token de sesión se elimina del almacenamiento de sesión del navegador y las rutas internas vuelven a requerir autenticación.

## 11. Recomendaciones para la demostración

- Utilizar cuentas de prueba y datos ficticios.
- Mantener disponibles al menos una vacante publicada, un postulante, una postulación con CV PDF y una solicitud asignada.
- Comprobar que el evaluador asignado puede acceder al CV y que otro evaluador no asignado recibe acceso denegado.
- No mostrar archivos `.env`, contraseñas, tokens JWT ni claves de Supabase.
- Verificar el backend, frontend, conexión a Supabase y Swagger antes de iniciar la presentación.

## 12. Capturas pendientes para la entrega

Completar este manual con capturas reales de las secciones marcadas. Evitar utilizar capturas con claves, tokens, correos personales o documentos reales.
