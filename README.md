# AquaSelect · AquaChile

Plataforma full stack para gestión de candidatos, vacantes y evaluaciones psicolaborales. El repositorio separa el frontend React y el backend Spring Boot en carpetas independientes.

## Estructura

```text
AquaSelect/
├── frontend/                 # React 19 + Vite + Bootstrap
├── backend/                  # Java 21 + Spring Boot + JPA + Security
├── supabase/migrations/      # Scripts SQL idempotentes de migración de datos
├── docs/                     # Documentación, evidencia e imágenes
├── .env.example              # Plantilla de configuración (sin secretos)
└── docker-compose.yml
```

## Requisitos

- Node.js 22.22.2 o superior y npm.
- Java JDK 21 (Maven Wrapper incluido en `backend/`).
- Proyecto Supabase con PostgreSQL y Storage.

## Configuración

1. Copia `.env.example` como `.env` en la raíz del repositorio.
2. Completa las credenciales de Supabase, el secreto JWT y las claves opcionales de Groq/Resend. No compartas ni subas `.env`.
3. En Supabase Storage crea el bucket privado `aquaselect-cvs`.
4. La conexión JDBC debe usar el Session Pooler de Supabase, puerto 5432, con `sslmode=require`.
5. El backend usa `DDL_AUTO=update` por defecto para crear/actualizar las tablas JPA existentes.

`SUPABASE_SERVICE_ROLE_KEY` es una credencial privilegiada y solo debe existir en el entorno del backend. Nunca la pongas en variables `VITE_` ni en el código React.

## Ejecutar localmente

Abre dos terminales desde la raíz del repositorio.

**Terminal 1 — Backend**

- Windows PowerShell: `./backend/run-local.ps1`
- Git Bash/Linux/macOS: `./backend/run-local.sh`

El script carga automáticamente el `.env` de la raíz y ejecuta Maven Wrapper desde `backend/`. API: `http://localhost:8080`.

**Terminal 2 — Frontend**

```bash
cd frontend
npm ci
npm run dev
```

Frontend: `http://localhost:5173`. Vite redirige `/api` a `http://localhost:8080`. Para un despliegue frontend/backend en dominios separados, configura `VITE_API_URL` en las variables del frontend (o en `frontend/.env.local` para desarrollo). La plantilla opcional está en `frontend/.env.example`.

## Migraciones de Supabase

Los cambios incrementales de estructura de la base de datos se mantienen en `supabase/migrations/`.

Para incorporar el campo de cupos de las vacantes:

1. Abre Supabase → SQL Editor.
2. Ejecuta `supabase/migrations/202611250001_add_cupos_to_vacancies.sql`.
3. Verifica que `public.vacancies.cupos` exista y tenga valor predeterminado `1`.

La migración utiliza `ADD COLUMN IF NOT EXISTS`, por lo que puede ejecutarse nuevamente sin duplicar la columna. No elimina ni modifica las postulaciones, candidatos, vacantes o usuarios existentes.

Los datos de demostración que ya están en la instancia de Supabase se conservan. Las cuentas iniciales se crean únicamente si faltan y si sus variables `SEED_*_PASSWORD` están configuradas en el entorno del backend.

## Pruebas y cobertura

Frontend, desde `frontend/`:

```bash
npm ci
npm test
npm run test:coverage
npm run lint
npm run build
```

La configuración de Vitest exige al menos 85% de sentencias, líneas y funciones. Las ramas tienen un mínimo de 80% para evitar que una cobertura alta de sentencias oculte caminos sin probar.

Backend, desde `backend/`:

```bash
./mvnw clean verify
```

Las pruebas locales de compilación no sustituyen una prueba conectada al proyecto Supabase. Después de aplicar la migración, comprueba login, permisos por rol, candidatos, solicitudes, publicación de vacantes y postulación con un PDF de prueba.

## Documentación del proyecto

- [Manual de usuario](docs/MANUAL_USUARIO_AQUASELECT.md)
- [Arquitectura técnica e integración](docs/ARQUITECTURA_TECNICA.md)
- [Estrategia y comandos de pruebas](docs/evidencia/pruebas.md)

## Docker Compose

Con `.env` configurado en la raíz:

```bash
docker compose up --build
```

- Frontend: `http://localhost:8081`
- API: `http://localhost:8080`
- Swagger: `http://localhost:8080/swagger-ui/index.html`

## API y seguridad

- `GET /api/health`: estado del backend.
- `POST /api/auth/login` y `GET /api/auth/me`: autenticación JWT.
- `/api/candidates`, `/api/applications`, `/api/vacancies`: gestión protegida por rol.
- `GET /api/vacancies/public`: vacantes publicadas.
- `/api/cvs`: carga/descarga de CV con validación de autorización.
- `/api/public/applications`: postulación pública con CV PDF.

Los CV se guardan en un bucket privado. El navegador nunca recibe la clave `service_role`; la descarga pasa por el backend autenticado.

## Evidencia de cobertura

### Frontend

Desde la carpeta `frontend`:

```bash
npm ci
npm test -- --run
npm run test:coverage
```

El reporte de cobertura del frontend queda en `frontend/coverage/index.html`.

### Backend

Desde la carpeta `backend`:

```bash
./mvnw clean verify
```

JaCoCo genera el reporte en `backend/target/site/jacoco/index.html`. Para ver el porcentaje global, abre ese archivo en el navegador. El reporte se genera durante `verify`; ejecutar solamente `./mvnw test` no garantiza que se actualice el HTML.

El backend tiene configurado JaCoCo con un mínimo de 85% de instrucciones a nivel global durante `verify`. El frontend tiene umbrales de cobertura equivalentes para sentencias, líneas y funciones.

Las pruebas unitarias del backend cubren controladores de autenticación, candidatos, solicitudes, vacantes, postulaciones públicas y CV, además de JWT, inicialización de usuarios, almacenamiento, notificaciones y entidades.
