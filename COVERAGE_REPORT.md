# AquaSelect - informe de pruebas

## Estado de la entrega

La versión final incluye pruebas unitarias para frontend y backend, correcciones del flujo de postulación pública y controles de cobertura configurados para evitar entregar una versión por debajo de la meta de la rúbrica.

### Backend

El último reporte JaCoCo incluido en el proyecto marca **96% de instrucciones** a nivel global. El build quedó configurado para exigir al menos **85% de instrucciones** en `./mvnw clean verify`.

También se corrigió el flujo de postulación pública para manejar vacantes cuyo contador de postulaciones sea `null`, tratándolo como cero antes de incrementarlo.

### Frontend

Cobertura medida con `npm run test:coverage` (Vitest + V8) sobre `src/`, con **20 archivos de prueba y 206 pruebas** en verde:

| Métrica | Resultado | Mínimo exigido |
| --- | --- | --- |
| Sentencias | **90,72 %** | 85 % |
| Líneas | **92,09 %** | 85 % |
| Funciones | **89,67 %** | 85 % |
| Ramas | **84,47 %** | 80 % |

Para llegar a esta cifra se corrigieron pruebas existentes (selectores ambiguos por botones duplicados de «Cerrar sesión», esperas asíncronas de filas de tabla, aserciones con conteos invertidos y un error en el mock de `api.apply` de `src/test/setup.js`) y se agregaron pruebas de: endpoints reales de `api.js`, administración de vacantes (`VacanciesPage` y su integración en `App`), `AsistenteIA`, postulación pública (arrastrar y soltar CV, menú móvil, validaciones y errores), restauración de sesión, rutas inexistentes y manejo de errores del backend.

El reporte HTML se regenera con:

```bash
cd frontend
npm ci
npm run test:coverage
```

Queda en `frontend/coverage/index.html`.

## Comandos de verificación

### Backend

```bash
cd backend
./mvnw clean verify
```

Windows PowerShell:

```powershell
cd backend
.\mvnw.cmd clean verify
```

Reporte: `backend/target/site/jacoco/index.html`.

### Frontend

```bash
cd frontend
npm ci
npm test
npm run test:coverage
npm run lint
npm run build
```

## Criterio de entrega

No se agregaron pruebas vacías ni exclusiones arbitrarias para inflar la cobertura. La meta de 85% queda protegida por los umbrales de Vitest y JaCoCo.
