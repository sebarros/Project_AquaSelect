# Pruebas y cobertura de AquaSelect

Este proyecto incorpora pruebas automatizadas para frontend y backend. La configuración de cobertura incluye umbrales mínimos para impedir que una ejecución por debajo de la meta sea considerada válida.

## Backend (Java 21 + Maven)

Desde `backend/`:

```bash
./mvnw clean test
./mvnw clean verify
```

En Windows PowerShell:

```powershell
.\mvnw.cmd clean test
.\mvnw.cmd clean verify
```

JaCoCo genera el reporte HTML en:

`backend/target/site/jacoco/index.html`

Abrir ese archivo en el navegador. El comando `verify` ejecuta la fase de reporte de JaCoCo.

## Frontend (Node compatible con la versión indicada en package.json)

Desde `frontend/`:

```bash
npm ci
npm test
npm run test:coverage
```

Vitest genera el reporte HTML en:

`frontend/coverage/index.html`

## Importante

- Revisar el porcentaje global y también los paquetes/componentes con cobertura baja.
- Una prueba cuenta como cobertura solo si ejecuta código real y verifica su resultado; no se deben agregar pruebas vacías para inflar el porcentaje.
- La meta de la rúbrica es 85% para frontend y backend. Vitest exige 85% en sentencias, líneas y funciones; JaCoCo exige 85% de instrucciones a nivel global.
- Las pruebas de interfaz usan mocks de API para aislar los componentes; se deben complementar con las pruebas funcionales manuales contra Supabase y el backend real.
