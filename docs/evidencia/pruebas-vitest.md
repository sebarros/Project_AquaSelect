# Evidencia de pruebas Vitest — AquaSelect (DSY1104, Evaluación Parcial 2)

Ejecución: `npm run test:coverage`

## Resultado

- Archivos de prueba: **6 aprobados**
- Pruebas: **45 aprobadas / 0 fallidas**
- Cobertura global (v8): ~83 % sentencias, ~82 % ramas, ~75 % funciones, ~89 % líneas

## Escenarios y justificación

| Archivo | Qué comprueba | Por qué es relevante para VcM |
| --- | --- | --- |
| `utils/validators.test.js` | Reglas de validación de candidato, solicitud, evaluación y login (campos vacíos, correo/teléfono inválidos, fecha futura, texto mínimo) | Evita registrar datos inconsistentes en el proceso psicolaboral |
| `utils/filters.test.js` | Búsqueda y filtros de candidatos/solicitudes, combinación de filtros, "solo asignadas", indicadores por estado, ids | La consulta y el seguimiento son el núcleo del problema que resuelve el MVP |
| `components/StatusBadge.test.jsx` | Cada estado se muestra con su clase visual | Trazabilidad visual del estado de cada solicitud |
| `pages/CandidateFormPage.test.jsx` | Errores visibles, no guarda si es inválido, guarda con datos válidos, precarga en edición | Formularios validados (Clase 7) |
| `pages/RequestsPage.test.jsx` | Listado con `.map()`, filtro por estado, búsqueda, "Limpiar", estado vacío, renderizado condicional por rol | Estado, eventos y filtros (Clase 6) |
| `App.test.jsx` | Rutas protegidas, login correcto/incorrecto, guard por rol, 404, flujo completo candidato → solicitud → evaluación → estado actualizado, guard de evaluación finalizada | Recorrido coherente entre vistas (Clase 8) y React Router (Clase 7) |

## Error real detectado por las pruebas

Al guardar una evaluación con estado "Finalizada", el guard de la ruta de evaluación se re-evaluaba y redirigía al detalle en vez de volver a "Mis solicitudes". Se corrigió evaluando el permiso solo al entrar a la ruta. Queda cubierto por el test del flujo del evaluador.
