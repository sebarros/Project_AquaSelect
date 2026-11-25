# Evidencia de pruebas — AquaSelect

## Pruebas frontend

El proyecto contiene pruebas con Vitest, React Testing Library y `user-event`. Se cubren componentes, formularios, validadores, filtros, fechas, asignaciones y flujos de navegación.

Para generar evidencia actualizada desde `frontend/`:

```bash
npm ci
npm run test:coverage
npm run lint
npm run build
```

El reporte HTML de cobertura se genera en `frontend/coverage/`. Se debe conservar el reporte obtenido en el equipo que ejecuta la entrega y verificar que la cobertura de líneas sea igual o superior al 85%.

## Pruebas backend

El proyecto utiliza JUnit 5, Mockito y JaCoCo. Las pruebas están en `backend/src/test/`.

Para generar evidencia desde `backend/`:

```bash
./mvnw clean verify
```

El reporte JaCoCo se genera en `backend/target/site/jacoco/index.html`. La cobertura debe revisarse de forma independiente del frontend y alcanzar al menos el 85% de líneas.

## Escenarios que deben demostrarse

- Login válido e inválido y recuperación de sesión mediante JWT.
- Permisos de analista y evaluador.
- CRUD de candidatos, vacantes y solicitudes.
- Publicación y filtrado de vacantes públicas.
- Validación de formulario y archivo PDF (tipo/contenido y tamaño).
- Postulación pública y persistencia del CV en el bucket privado de Supabase Storage.
- Acceso al CV restringido al analista o al evaluador responsable.
- Actualización de estado, resultado y observaciones de evaluación.
- Integración de IA con CV ficticios y revisión humana obligatoria.

**Importante:** los porcentajes deben corresponder al reporte generado en la versión final entregada. No utilizar cifras de ejecuciones anteriores como evidencia de la versión actual.
