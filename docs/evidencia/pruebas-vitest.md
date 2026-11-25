# Evidencia de pruebas Vitest — AquaSelect

## Suite

La suite de frontend está separada por utilidades, componentes, páginas y flujo completo de la aplicación.

Actualmente incluye **20 archivos de prueba y 206 pruebas** y cubre, entre otros:

- validaciones de candidatos, solicitudes, evaluación y login;
- filtros y cálculo de indicadores;
- fechas y RUT;
- componentes reutilizables;
- páginas de candidatos, solicitudes, vacantes y evaluación;
- portal público, listado de vacantes y postulación pública;
- rutas protegidas y permisos por rol;
- llamadas simuladas a la API, Google Calendar y servicios externos;
- endpoints reales de `api.js`, administración de vacantes y Asistente IA;
- carga de CV por arrastre, menú móvil y errores de la postulación pública.

## Ejecución

Desde `frontend/`:

```bash
npm ci
npm test
npm run test:coverage
npm run lint
npm run build
```

El reporte HTML se genera en:

`frontend/coverage/index.html`

## Criterio de cobertura

`vite.config.js` configura umbrales mínimos de:

- 85% de sentencias;
- 85% de líneas;
- 85% de funciones;
- 80% de ramas.

Si la cobertura queda por debajo de estos valores, `npm run test:coverage` termina con error. No se utilizan exclusiones arbitrarias para ocultar código de la aplicación ni pruebas vacías para aumentar artificialmente el porcentaje.

## Resultado de la última ejecución

| Métrica | Resultado | Mínimo |
| --- | --- | --- |
| Sentencias | 90,72 % | 85 % |
| Líneas | 92,09 % | 85 % |
| Funciones | 89,67 % | 85 % |
| Ramas | 84,47 % | 80 % |

## Casos corregidos en la versión final

- Las vacantes públicas se esperan de forma asíncrona antes de interactuar con el formulario.
- `PublicApplicationPage` se prueba dentro de una ruta `/postular/:id`, igual que en la aplicación real.
- La simulación de `api.apply` mantiene el estado de candidatos y postulaciones para comprobar también la detección de postulaciones duplicadas.
- La API real se desmarca de forma explícita en `api-google.test.js` para probar su implementación sin interferencia del mock global.
- El mock de `api.apply` en `src/test/setup.js` usaba la propiedad abreviada `vacanteId` sin que existiera esa variable (la correcta es `vacancyId`), lo que hacía fallar toda postulación simulada.
- Los botones duplicados de «Cerrar sesión» del navbar (barra lateral y encabezado) se seleccionan de forma explícita.
