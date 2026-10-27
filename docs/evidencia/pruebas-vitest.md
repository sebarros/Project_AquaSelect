# Evidencia de pruebas Vitest — AquaSelect (DSY1104, Evaluación Parcial 2)

Ejecución: `npm run test:coverage`

## Resultado

- Archivos de prueba: **7 aprobados**
- Pruebas: **71 aprobadas / 0 fallidas**
- Cobertura global (v8): ~91 % sentencias, ~88 % ramas, ~86 % funciones, ~95 % líneas

## Escenarios y justificación

| Archivo | Qué comprueba | Por qué es relevante para VcM |
| --- | --- | --- |
| `utils/validators.test.js` | Reglas de validación de candidato, solicitud, evaluación y login (campos vacíos, correo/teléfono inválidos, **fechas anteriores a hoy**, conservar fecha original al editar, texto mínimo) | Evita registrar datos inconsistentes en el proceso psicolaboral |
| `utils/filters.test.js` | Búsqueda y filtros de candidatos/solicitudes, **rango de fechas inicio–fin**, combinación de filtros, "solo asignadas", indicadores por estado, ids | La consulta y el seguimiento son el núcleo del problema que resuelve el MVP |
| `utils/dates.test.js` | La fecha de hoy se calcula en hora local (no UTC) | Evita que la restricción de fecha falle de noche en Chile |
| `components/StatusBadge.test.jsx` | Cada estado se muestra con su clase visual | Trazabilidad visual del estado de cada solicitud |
| `pages/CandidateFormPage.test.jsx` | Errores visibles, no guarda si es inválido, guarda con datos válidos, precarga en edición, **selector de evaluador asignado** | Formularios validados (Clase 7) |
| `pages/RequestsPage.test.jsx` | Listado con `.map()`, filtros con título, rango de fechas, búsqueda, "Limpiar", **menú de 3 puntitos (Editar/Eliminar), confirmación de eliminación**, acciones distintas por rol | Estado, eventos y filtros (Clase 6) |
| `App.test.jsx` | Login (contraseña vacía al iniciar, sin perfiles admin/jefatura), rutas protegidas, guard por rol, 404, flujo candidato → solicitud → evaluación, **editar/eliminar solicitud, reasignar evaluador desde el candidato, fecha pasada rechazada**, evaluación finalizada en solo lectura | Recorrido coherente entre vistas (Clase 8) y React Router (Clase 7) |

## Error real detectado por las pruebas

Al guardar una evaluación con estado "Finalizada", el guard de la ruta de evaluación se re-evaluaba y redirigía al detalle en vez de volver a "Mis solicitudes". Se corrigió evaluando el permiso solo al entrar a la ruta. Queda cubierto por el test del flujo del evaluador.
