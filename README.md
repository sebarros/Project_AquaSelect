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

## Migrar los datos de demostración a Supabase

El frontend original contenía 12 candidatos, 12 solicitudes y 10 vacantes de demostración. El script `supabase/migrations/202611240001_seed_demo_data.sql` permite incorporarlos a la base de datos conectada sin borrar ni actualizar los registros existentes.

1. Inicia el backend al menos una vez para que JPA cree las tablas.
2. Abre Supabase → SQL Editor.
3. Abre el archivo SQL indicado, copia su contenido y ejecútalo.
4. Verifica los totales con las consultas de comprobación incluidas al final del archivo.

La migración es idempotente: evita insertar candidatos con el mismo correo, solicitudes para candidatos que ya tengan una solicitud y vacantes con el mismo título/área. También conserva los usuarios que ya están en `app_users`. Los datos de ejemplo no incluyen archivos PDF reales; los CV existentes no se pueden reconstruir desde el listado de datos de frontend. Las postulaciones públicas nuevas almacenan el PDF en el bucket privado.

**Importante:** el SQL no asigna contraseñas ni crea cuentas. Si también necesitas iniciar sesión como Patricia Vega o Rodrigo Núñez, define `SEED_EVALUATOR_2_PASSWORD` y/o `SEED_EVALUATOR_3_PASSWORD` en `.env` y reinicia el backend. El inicializador crea únicamente las cuentas que faltan y nunca reemplaza contraseñas de usuarios existentes. Las solicitudes de demostración conservan los responsables definidos en el dataset original.

## Pruebas

Frontend, desde `frontend/`:

```bash
npm ci
npm test
npm run lint
npm run build
```

Backend, desde `backend/`:

```bash
./mvnw test
./mvnw package
```

Las pruebas locales de compilación no sustituyen una prueba conectada al proyecto Supabase. Después de aplicar la migración, comprueba login, permisos por rol, candidatos, solicitudes, publicación de vacantes y postulación con un PDF de prueba.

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
